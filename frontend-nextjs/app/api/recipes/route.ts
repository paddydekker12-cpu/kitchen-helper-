import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, getCurrentHouseholdId } from '@/lib/supabase/server';
import { z } from 'zod';

// Validation schemas
const RecipeQuerySchema = z.object({
  householdId: z.string().uuid().optional(),
  search: z.string().optional(),
  tags: z.string().optional().transform(val => val ? val.split(',') : undefined),
  is_public: z.boolean().optional(),
  cookable: z.boolean().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

const RecipeCreateSchema = z.object({
  household_id: z.string().uuid().optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  instructions: z.string().optional(),
  prep_time_minutes: z.number().positive().optional(),
  cook_time_minutes: z.number().positive().optional(),
  servings: z.number().positive().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
  is_public: z.boolean().default(false),
  image_url: z.string().url().optional(),
  ingredients: z.array(z.object({
    product_id: z.string().uuid().optional(),
    custom_name: z.string().min(1).optional(),
    quantity: z.number().positive(),
    unit: z.string().min(1),
    notes: z.string().optional(),
  })).min(1),
});

// GET /api/recipes?householdId=&filter=...
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get user session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const query = Object.fromEntries(searchParams.entries());
    const validatedQuery = RecipeQuerySchema.parse(query);

    // Get household ID (from query or user's current household)
    const householdId = validatedQuery.householdId || await getCurrentHouseholdId();

    // Get user's household IDs for access control
    const { data: userHouseholds } = await supabase
      .from('household_members')
      .select('household_id')
      .eq('user_id', user.id);

    const userHouseholdIds = userHouseholds?.map(h => h.household_id) || [];

    // Build query
    let query_builder = supabase
      .from('recipes')
      .select(`
        *,
        recipe_ingredients(
          *,
          product:products(*)
        )
      `);

    // Apply access control and filters
    const whereConditions = [];
    
    if (validatedQuery.householdId) {
      // Specific household requested - verify access
      if (!userHouseholdIds.includes(validatedQuery.householdId)) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }
      whereConditions.push(`household_id.eq.${validatedQuery.householdId}`);
    } else {
      // Show public recipes + user's household recipes
      whereConditions.push(`or(is_public.eq.true,household_id.in.(${userHouseholdIds.join(',')}))`);
    }

    if (validatedQuery.search) {
      whereConditions.push(`or(name.ilike.%${validatedQuery.search}%,description.ilike.%${validatedQuery.search}%)`);
    }

    if (validatedQuery.is_public !== undefined) {
      whereConditions.push(`is_public.eq.${validatedQuery.is_public}`);
    }

    if (whereConditions.length > 0) {
      query_builder = query_builder.or(whereConditions.join(','));
    }

    // Get total count
    const { count } = await query_builder.select('*', { count: 'exact', head: true });

    // Apply pagination
    const from = (validatedQuery.page - 1) * validatedQuery.limit;
    const to = from + validatedQuery.limit - 1;
    
    const { data: recipes, error } = await query_builder
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching recipes:', error);
      return NextResponse.json({ error: 'Failed to fetch recipes' }, { status: 500 });
    }

    // Calculate cookability scores if requested
    let recipesWithScores = recipes || [];
    if (validatedQuery.cookable && recipes) {
      recipesWithScores = await Promise.all(
        recipes.map(async (recipe) => {
          const score = await calculateCookabilityScore(recipe.id, householdId, supabase);
          return { ...recipe, cookability_score: score };
        })
      );
    }

    return NextResponse.json({
      recipes: recipesWithScores,
      total: count || 0,
      page: validatedQuery.page,
      limit: validatedQuery.limit,
    });

  } catch (error) {
    console.error('GET /api/recipes error:', error);
    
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

// POST /api/recipes (create recipe)
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get user session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = RecipeCreateSchema.parse(body);

    // Get household ID
    const householdId = validatedData.household_id || await getCurrentHouseholdId();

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

    // Create recipe with ingredients in a transaction
    const { data: recipe, error: recipeError } = await supabase
      .from('recipes')
      .insert({
        household_id: householdId,
        name: validatedData.name,
        description: validatedData.description,
        instructions: validatedData.instructions,
        prep_time_minutes: validatedData.prep_time_minutes,
        cook_time_minutes: validatedData.cook_time_minutes,
        servings: validatedData.servings,
        difficulty: validatedData.difficulty,
        is_public: validatedData.is_public,
        image_url: validatedData.image_url,
        created_by: user.id,
      })
      .select()
      .single();

    if (recipeError) {
      console.error('Error creating recipe:', recipeError);
      return NextResponse.json({ error: 'Failed to create recipe' }, { status: 500 });
    }

    // Create recipe ingredients
    const ingredientsData = validatedData.ingredients.map(ingredient => ({
      recipe_id: recipe.id,
      product_id: ingredient.product_id,
      custom_name: ingredient.custom_name,
      quantity: ingredient.quantity,
      unit: ingredient.unit,
      notes: ingredient.notes,
    }));

    const { data: ingredients, error: ingredientsError } = await supabase
      .from('recipe_ingredients')
      .insert(ingredientsData)
      .select(`
        *,
        product:products(*)
      `);

    if (ingredientsError) {
      console.error('Error creating recipe ingredients:', ingredientsError);
      // Clean up the recipe if ingredients failed
      await supabase.from('recipes').delete().eq('id', recipe.id);
      return NextResponse.json({ error: 'Failed to create recipe ingredients' }, { status: 500 });
    }

    const result = {
      ...recipe,
      recipe_ingredients: ingredients,
    };

    return NextResponse.json(result, { status: 201 });

  } catch (error) {
    console.error('POST /api/recipes error:', error);
    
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

// Helper function to calculate cookability score
async function calculateCookabilityScore(recipeId: string, householdId: string, supabase: any): Promise<number> {
  try {
    // Get recipe ingredients
    const { data: recipeIngredients } = await supabase
      .from('recipe_ingredients')
      .select(`
        *,
        product:products(*)
      `)
      .eq('recipe_id', recipeId);

    if (!recipeIngredients || recipeIngredients.length === 0) return 0;

    // Get household pantry items
    const { data: pantryItems } = await supabase
      .from('pantry_items')
      .select(`
        *,
        product:products(*)
      `)
      .eq('household_id', householdId);

    let availableCount = 0;
    let totalCount = recipeIngredients.length;

    for (const recipeIngredient of recipeIngredients) {
      // Check if ingredient is available in pantry
      const available = pantryItems?.some((pantryItem: any) => {
        if (recipeIngredient.product_id && pantryItem.product_id) {
          return recipeIngredient.product_id === pantryItem.product_id;
        }
        if (recipeIngredient.custom_name && pantryItem.custom_name) {
          return recipeIngredient.custom_name.toLowerCase() === pantryItem.custom_name.toLowerCase();
        }
        return false;
      });

      if (available) availableCount++;
    }

    return totalCount > 0 ? Math.round((availableCount / totalCount) * 100) : 0;
  } catch (error) {
    console.error('Calculate cookability score error:', error);
    return 0;
  }
}