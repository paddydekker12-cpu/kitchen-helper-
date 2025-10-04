import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { GenerateShoppingListSchema } from '@/lib/validation/shopping';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { convertUnit } from '@/lib/units/normalize';
import { computeNeeded, groupNeedsByCategory, calculateEstimatedCost } from '@/lib/recipes/computeNeeded';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = GenerateShoppingListSchema.parse(body);

    // Verify user has access to the household
    const householdMember = await prisma.householdMember.findFirst({
      where: {
        userId: session.user.id,
        householdId: validatedData.householdId,
      },
    });

    if (!householdMember) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get recipes and their ingredients
    const recipes = await prisma.recipe.findMany({
      where: {
        id: { in: validatedData.recipeIds },
        OR: [
          { isPublic: true },
          { householdId: validatedData.householdId },
        ],
      },
      include: {
        recipeIngredients: {
          include: {
            ingredient: true,
          },
        },
      },
    });

    if (recipes.length === 0) {
      return NextResponse.json({ error: 'No valid recipes found' }, { status: 404 });
    }

    // Get current pantry items
    const pantryItems = await prisma.pantryItem.findMany({
      where: { 
        householdId: validatedData.householdId,
        isDeleted: false 
      },
      include: { ingredient: true },
    });

    // Transform data for computeNeeded function
    const pantrySnapshot = pantryItems.map(item => ({
      product_id: item.ingredientId || item.freeTextName || '',
      quantity: item.quantity,
      unit: item.unit,
      name: item.ingredient?.name || item.freeTextName,
      category: item.ingredient?.category || 'other',
    }));

    const recipeIngredientsData = recipes.flatMap(recipe =>
      recipe.recipeIngredients
        .filter(ingredient => 
          validatedData.options?.includeOptional !== false || !ingredient.isOptional
        )
        .map(ingredient => ({
          recipe_id: recipe.id,
          product_id: ingredient.ingredientId || ingredient.freeTextName || '',
          quantity: ingredient.requiredQuantity,
          unit: ingredient.unit,
          name: ingredient.ingredient?.name || ingredient.freeTextName,
          category: ingredient.ingredient?.category || 'other',
        }))
    );

    // Use the new computeNeeded function
    const computedNeeds = computeNeeded(
      validatedData.recipeIds,
      pantrySnapshot,
      recipeIngredientsData
    );

    // Group needs by category for better organization
    const groupedNeeds = groupNeedsByCategory(computedNeeds);
    const estimatedCost = calculateEstimatedCost(computedNeeds);

    // Create shopping list
    const listName = validatedData.options?.listName || 
      `Shopping List - ${new Date().toLocaleDateString()}`;

    const shoppingList = await prisma.shoppingList.create({
      data: {
        householdId: validatedData.householdId,
        name: listName,
        status: 'DRAFT',
      },
    });

    // Create shopping list items from computed needs
    const createdItems = await Promise.all(
      computedNeeds.map((need, index) =>
        prisma.shoppingListItem.create({
          data: {
            shoppingListId: shoppingList.id,
            ingredientId: need.product_id.startsWith('ing_') ? need.product_id : null,
            freeTextName: need.product_id.startsWith('ing_') ? null : need.name,
            quantity: need.needed_quantity,
            unit: need.unit,
            order: index,
          },
          include: {
            ingredient: true,
          },
        })
      )
    );

    const result = {
      listId: shoppingList.id,
      name: shoppingList.name,
      items: createdItems.map((item, index) => ({
        id: item.id,
        ingredientId: item.ingredientId,
        freeTextName: item.freeTextName,
        quantity: item.quantity,
        unit: item.unit,
        isPurchased: item.isPurchased,
        category: computedNeeds[index].category,
        pantryQuantity: computedNeeds[index].pantry_quantity,
        pantryUnit: computedNeeds[index].pantry_unit,
        recipes: computedNeeds[index].recipes,
        ingredient: item.ingredient,
      })),
      summary: {
        totalItems: createdItems.length,
        estimatedCost,
        recipesIncluded: validatedData.recipeIds,
        categories: Object.keys(groupedNeeds),
      },
    };

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Generate shopping list error:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
