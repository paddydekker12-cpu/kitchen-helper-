import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { CookRecipeSchema } from '@/lib/validation/pantry';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { convertUnit } from '@/lib/units/conversion';

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = CookRecipeSchema.parse(body);

    // Get recipe with ingredients
    const recipe = await prisma.recipe.findFirst({
      where: {
        id: params.id,
        OR: [
          { isPublic: true },
          { householdId: { in: await getUserHouseholdIds(session.user.id) } },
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

    if (!recipe) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }

    // Get user's pantry items
    const householdIds = await getUserHouseholdIds(session.user.id);
    const pantryItems = await prisma.pantryItem.findMany({
      where: { householdId: { in: householdIds } },
      include: { ingredient: true },
    });

    // Calculate required quantities (adjust for servings if specified)
    const servingMultiplier = validatedData.servings ? validatedData.servings / recipe.servings : 1;
    const requiredIngredients = recipe.recipeIngredients.map(ingredient => ({
      ...ingredient,
      requiredQuantity: ingredient.requiredQuantity * servingMultiplier,
    }));

    // Check for shortages and prepare consumption logs
    const consumptionLogs = [];
    const shortages = [];

    for (const ingredient of requiredIngredients) {
      if (ingredient.optional) continue;

      // Find matching pantry items
      const matchingPantryItems = pantryItems.filter(pantryItem => {
        if (ingredient.ingredientId && pantryItem.ingredientId) {
          return ingredient.ingredientId === pantryItem.ingredientId;
        }
        if (ingredient.freeText && pantryItem.customName) {
          return ingredient.freeText.toLowerCase() === pantryItem.customName.toLowerCase();
        }
        return false;
      });

      if (matchingPantryItems.length === 0) {
        shortages.push({
          ingredient: ingredient.freeText || ingredient.ingredient?.name,
          requiredQuantity: ingredient.requiredQuantity,
          unit: ingredient.unit,
          availableQuantity: 0,
          shortage: ingredient.requiredQuantity,
        });
        continue;
      }

      // Calculate total available quantity in the same unit
      let totalAvailable = 0;
      for (const pantryItem of matchingPantryItems) {
        try {
          const conversion = await convertUnit(
            Number(pantryItem.quantity),
            pantryItem.unit,
            ingredient.unit
          );
          if (conversion.success) {
            totalAvailable += conversion.convertedQuantity;
          } else {
            totalAvailable += Number(pantryItem.quantity);
          }
        } catch {
          totalAvailable += Number(pantryItem.quantity);
        }
      }

      if (totalAvailable < ingredient.requiredQuantity) {
        shortages.push({
          ingredient: ingredient.freeText || ingredient.ingredient?.name,
          requiredQuantity: ingredient.requiredQuantity,
          unit: ingredient.unit,
          availableQuantity: totalAvailable,
          shortage: ingredient.requiredQuantity - totalAvailable,
        });

        if (!validatedData.skipShortage) {
          return NextResponse.json({
            error: 'Insufficient ingredients',
            shortages,
          }, { status: 400 });
        }
      }

      // Prepare consumption logs for available pantry items
      let remainingRequired = ingredient.requiredQuantity;
      for (const pantryItem of matchingPantryItems) {
        if (remainingRequired <= 0) break;

        let availableInItem = Number(pantryItem.quantity);
        try {
          const conversion = await convertUnit(
            Number(pantryItem.quantity),
            pantryItem.unit,
            ingredient.unit
          );
          if (conversion.success) {
            availableInItem = conversion.convertedQuantity;
          }
        } catch {
          // Use original quantity if conversion fails
        }

        const consumeFromItem = Math.min(remainingRequired, availableInItem);
        
        // Convert back to pantry item's unit for consumption log
        let consumeQuantity = consumeFromItem;
        try {
          const reverseConversion = await convertUnit(
            consumeFromItem,
            ingredient.unit,
            pantryItem.unit
          );
          if (reverseConversion.success) {
            consumeQuantity = reverseConversion.convertedQuantity;
          }
        } catch {
          // Use original quantity if conversion fails
        }

        consumptionLogs.push({
          pantryItemId: pantryItem.id,
          deltaQuantity: -consumeQuantity,
          unit: pantryItem.unit,
          reason: 'COOK' as const,
          metadata: {
            recipeId: recipe.id,
            recipeTitle: recipe.title,
            servings: validatedData.servings || recipe.servings,
            ingredient: ingredient.freeText || ingredient.ingredient?.name,
          },
        });

        remainingRequired -= consumeFromItem;
      }
    }

    // Execute transaction: update pantry items and create consumption logs
    const result = await prisma.$transaction(async (tx) => {
      // Update pantry item quantities
      for (const log of consumptionLogs) {
        await tx.pantryItem.update({
          where: { id: log.pantryItemId },
          data: {
            quantity: {
              decrement: Math.abs(log.deltaQuantity),
            },
          },
        });
      }

      // Create consumption logs
      const createdLogs = await Promise.all(
        consumptionLogs.map(log =>
          tx.consumptionLog.create({
            data: {
              householdId: pantryItems.find(p => p.id === log.pantryItemId)?.householdId || '',
              pantryItemId: log.pantryItemId,
              deltaQuantity: log.deltaQuantity,
              unit: log.unit,
              reason: log.reason,
              metadata: log.metadata,
            },
          })
        )
      );

      return {
        recipe: {
          id: recipe.id,
          title: recipe.title,
          servings: validatedData.servings || recipe.servings,
        },
        consumptionLogs: createdLogs,
        shortages,
        totalIngredientsConsumed: consumptionLogs.length,
      };
    });

    return NextResponse.json({
      success: true,
      message: `Successfully cooked ${recipe.title}`,
      ...result,
    });
  } catch (error) {
    console.error('Cook recipe error:', error);
    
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

async function getUserHouseholdIds(userId: string): Promise<string[]> {
  const userHouseholds = await prisma.householdMember.findMany({
    where: { userId },
    select: { householdId: true },
  });
  return userHouseholds.map(h => h.householdId);
}
