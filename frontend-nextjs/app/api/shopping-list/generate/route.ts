import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, getCurrentHouseholdId } from '@/lib/supabase/server';
import { z } from 'zod';

// Validation schemas
const GenerateShoppingListSchema = z.object({
  householdId: z.string().uuid().optional(),
  recipeIds: z.array(z.string().uuid()).min(1),
  options: z.object({
    listName: z.string().optional(),
    includeOptional: z.boolean().default(false),
  }).optional(),
});

// POST /api/shopping-list/generate { householdId, recipeIds[] }
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get user session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = GenerateShoppingListSchema.parse(body);

    // Get household ID
    const householdId = validatedData.householdId || await getCurrentHouseholdId();

    // Verify user has access to the household
    const { data: member } = await supabase
      .from('household_members')
      .select('household_id')
      .eq('household_id', householdId)
      .eq('user_id', user.id)
      .single();

    if (!member) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get recipes and their ingredients
    const { data: recipes, error: recipesError } = await supabase
      .from('recipes')
      .select(`
        *,
        recipe_ingredients(
          *,
          product:products(*)
        )
      `)
      .in('id', validatedData.recipeIds)
      .or(`is_public.eq.true,household_id.eq.${householdId}`);

    if (recipesError) {
      console.error('Error fetching recipes:', recipesError);
      return NextResponse.json({ error: 'Failed to fetch recipes' }, { status: 500 });
    }

    if (!recipes || recipes.length === 0) {
      return NextResponse.json({ error: 'No valid recipes found' }, { status: 404 });
    }

    // Get current pantry items
    const { data: pantryItems, error: pantryError } = await supabase
      .from('pantry_items')
      .select(`
        *,
        product:products(*)
      `)
      .eq('household_id', householdId);

    if (pantryError) {
      console.error('Error fetching pantry items:', pantryError);
      return NextResponse.json({ error: 'Failed to fetch pantry items' }, { status: 500 });
    }

    // Calculate needed ingredients
    const neededIngredients = calculateNeededIngredients(
      recipes,
      pantryItems || [],
      validatedData.options?.includeOptional || false
    );

    // Create shopping list
    const listName = validatedData.options?.listName || 
      `Shopping List - ${new Date().toLocaleDateString()}`;

    const { data: shoppingList, error: listError } = await supabase
      .from('shopping_lists')
      .insert({
        household_id: householdId,
        name: listName,
        status: 'DRAFT',
        created_by: user.id,
      })
      .select()
      .single();

    if (listError) {
      console.error('Error creating shopping list:', listError);
      return NextResponse.json({ error: 'Failed to create shopping list' }, { status: 500 });
    }

    // Create shopping list items
    const itemsData = neededIngredients.map((ingredient, index) => ({
      list_id: shoppingList.id,
      product_id: ingredient.product_id,
      custom_name: ingredient.custom_name,
      quantity: ingredient.needed_quantity,
      unit: ingredient.unit,
      notes: ingredient.notes,
      order: index,
    }));

    const { data: createdItems, error: itemsError } = await supabase
      .from('shopping_list_items')
      .insert(itemsData)
      .select(`
        *,
        product:products(*)
      `);

    if (itemsError) {
      console.error('Error creating shopping list items:', itemsError);
      // Clean up the shopping list if items failed
      await supabase.from('shopping_lists').delete().eq('id', shoppingList.id);
      return NextResponse.json({ error: 'Failed to create shopping list items' }, { status: 500 });
    }

    const result = {
      listId: shoppingList.id,
      name: shoppingList.name,
      items: createdItems?.map((item, index) => ({
        id: item.id,
        product_id: item.product_id,
        custom_name: item.custom_name,
        quantity: item.quantity,
        unit: item.unit,
        is_purchased: item.is_purchased,
        notes: item.notes,
        product: item.product,
        pantry_quantity: neededIngredients[index]?.pantry_quantity || 0,
        pantry_unit: neededIngredients[index]?.pantry_unit || '',
        recipes: neededIngredients[index]?.recipes || [],
      })) || [],
      summary: {
        totalItems: createdItems?.length || 0,
        recipesIncluded: validatedData.recipeIds,
        estimatedCost: calculateEstimatedCost(neededIngredients),
      },
    };

    return NextResponse.json(result, { status: 201 });

  } catch (error) {
    console.error('POST /api/shopping-list/generate error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Helper function to calculate needed ingredients
function calculateNeededIngredients(recipes: any[], pantryItems: any[], includeOptional: boolean) {
  const ingredientMap = new Map();

  // Process each recipe
  recipes.forEach(recipe => {
    recipe.recipe_ingredients?.forEach((ingredient: any) => {
      if (!includeOptional && ingredient.optional) return;

      const key = ingredient.product_id || ingredient.custom_name;
      if (!key) return;

      if (!ingredientMap.has(key)) {
        ingredientMap.set(key, {
          product_id: ingredient.product_id,
          custom_name: ingredient.custom_name,
          unit: ingredient.unit,
          needed_quantity: 0,
          pantry_quantity: 0,
          pantry_unit: '',
          recipes: [],
          notes: ingredient.notes,
        });
      }

      const existing = ingredientMap.get(key);
      existing.needed_quantity += ingredient.quantity;
      existing.recipes.push(recipe.id);
    });
  });

  // Check pantry availability and calculate what's needed
  const neededIngredients = [];
  
  for (const [key, ingredient] of ingredientMap) {
    // Find matching pantry item
    const pantryItem = pantryItems.find((item: any) => {
      if (ingredient.product_id && item.product_id) {
        return ingredient.product_id === item.product_id;
      }
      if (ingredient.custom_name && item.custom_name) {
        return ingredient.custom_name.toLowerCase() === item.custom_name.toLowerCase();
      }
      return false;
    });

    if (pantryItem) {
      ingredient.pantry_quantity = pantryItem.quantity;
      ingredient.pantry_unit = pantryItem.unit;
      
      // Calculate what's actually needed (considering unit conversion)
      const needed = Math.max(0, ingredient.needed_quantity - pantryItem.quantity);
      if (needed > 0) {
        ingredient.needed_quantity = needed;
        neededIngredients.push(ingredient);
      }
    } else {
      // No pantry item found, need everything
      neededIngredients.push(ingredient);
    }
  }

  return neededIngredients;
}

// Helper function to calculate estimated cost
function calculateEstimatedCost(ingredients: any[]): number {
  // This is a placeholder - in a real app, you'd integrate with price APIs
  return ingredients.length * 2.5; // $2.50 per ingredient average
}
