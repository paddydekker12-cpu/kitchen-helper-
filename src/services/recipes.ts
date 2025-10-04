import { PrismaClient } from '@prisma/client';
import { 
  RecipeCreateInput, 
  RecipeUpdateInput, 
  RecipeSearchFilters 
} from '../lib/validation/recipes';
import { 
  RecipeDTO, 
  RecipeSearchResultDTO, 
  CookabilityBadge,
  ShortageDTO
} from '../lib/types/dto';
import { 
  mapRecipeToDTO, 
  mapRecipeToSearchResultDTO,
  createCookabilityBadge,
  createShortageDTO
} from '../lib/types/mappers';
import { convert, canConvert, ConversionError } from '../lib/units/conversion';

const prisma = new PrismaClient();

export class RecipeService {
  /**
   * Create a new recipe with ingredients
   */
  async createRecipe(
    userId: string, 
    input: RecipeCreateInput
  ): Promise<RecipeDTO> {
    return await prisma.$transaction(async (tx) => {
      // Verify household access if provided
      if (input.householdId) {
        const household = await tx.household.findFirst({
          where: {
            id: input.householdId,
            members: {
              some: { userId }
            }
          }
        });

        if (!household) {
          throw new Error('Household not found or access denied');
        }
      }

      // Create the recipe
      const recipe = await tx.recipe.create({
        data: {
          title: input.title,
          description: input.description,
          instructions: input.instructions,
          servings: input.servings,
          tags: input.tags,
          isPublic: input.isPublic,
          householdId: input.householdId,
          createdBy: userId,
        }
      });

      // Create ingredients
      const ingredients = await Promise.all(
        input.ingredients.map(ingredient => 
          tx.recipeIngredient.create({
            data: {
              recipeId: recipe.id,
              productId: ingredient.productId,
              freeText: ingredient.freeText,
              requiredQty: ingredient.requiredQty,
              unit: ingredient.unit,
              optional: ingredient.optional,
            },
            include: { product: true }
          })
        )
      );

      const recipeWithIngredients = {
        ...recipe,
        ingredients
      };

      return mapRecipeToDTO(recipeWithIngredients);
    });
  }

  /**
   * Get recipe by ID
   */
  async getRecipe(userId: string, recipeId: string): Promise<RecipeDTO | null> {
    const recipe = await prisma.recipe.findFirst({
      where: {
        id: recipeId,
        OR: [
          { isPublic: true },
          { household: { members: { some: { userId } } } },
          { createdBy: userId }
        ]
      },
      include: {
        ingredients: {
          include: { product: true }
        }
      }
    });

    if (!recipe) {
      return null;
    }

    // Calculate cookability
    const cookability = await this.calculateCookability(userId, recipeId);

    return mapRecipeToDTO(recipe, cookability);
  }

  /**
   * Update recipe
   */
  async updateRecipe(
    userId: string, 
    recipeId: string, 
    updates: RecipeUpdateInput
  ): Promise<RecipeDTO | null> {
    // First verify access
    const existing = await prisma.recipe.findFirst({
      where: {
        id: recipeId,
        OR: [
          { createdBy: userId },
          { household: { members: { some: { userId } } } }
        ]
      }
    });

    if (!existing) {
      return null;
    }

    const updateData: any = {};
    if (updates.title) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.instructions) updateData.instructions = updates.instructions;
    if (updates.servings) updateData.servings = updates.servings;
    if (updates.tags) updateData.tags = updates.tags;
    if (updates.isPublic !== undefined) updateData.isPublic = updates.isPublic;

    const updated = await prisma.recipe.update({
      where: { id: recipeId },
      data: updateData,
      include: {
        ingredients: {
          include: { product: true }
        }
      }
    });

    const cookability = await this.calculateCookability(userId, recipeId);
    return mapRecipeToDTO(updated, cookability);
  }

  /**
   * Delete recipe
   */
  async deleteRecipe(userId: string, recipeId: string): Promise<boolean> {
    // First verify access
    const existing = await prisma.recipe.findFirst({
      where: {
        id: recipeId,
        OR: [
          { createdBy: userId },
          { household: { members: { some: { userId } } } }
        ]
      }
    });

    if (!existing) {
      return false;
    }

    await prisma.recipe.delete({
      where: { id: recipeId }
    });

    return true;
  }

  /**
   * Search recipes
   */
  async searchRecipes(
    userId: string, 
    filters: RecipeSearchFilters
  ): Promise<RecipeSearchResultDTO[]> {
    const where: any = {
      OR: [
        { isPublic: true },
        { household: { members: { some: { userId } } } },
        { createdBy: userId }
      ]
    };

    // Apply filters
    if (filters.q) {
      where.OR = [
        { title: { contains: filters.q, mode: 'insensitive' } },
        { description: { contains: filters.q, mode: 'insensitive' } },
        { tags: { has: filters.q } }
      ];
    }

    if (filters.tags && filters.tags.length > 0) {
      where.tags = {
        hasSome: filters.tags
      };
    }

    if (filters.isPublic !== undefined) {
      where.isPublic = filters.isPublic;
    }

    if (filters.householdId) {
      where.householdId = filters.householdId;
    }

    const recipes = await prisma.recipe.findMany({
      where,
      include: {
        ingredients: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: filters.limit,
      ...(filters.cursor && {
        cursor: { id: filters.cursor },
        skip: 1
      })
    });

    // Calculate cookability for each recipe
    const recipesWithCookability = await Promise.all(
      recipes.map(async (recipe) => {
        const cookability = await this.calculateCookability(userId, recipe.id);
        return mapRecipeToSearchResultDTO(recipe, cookability);
      })
    );

    return recipesWithCookability;
  }

  /**
   * Calculate cookability percentage for a recipe
   */
  async calculateCookability(userId: string, recipeId: string): Promise<CookabilityBadge> {
    const recipe = await prisma.recipe.findUnique({
      where: { id: recipeId },
      include: {
        ingredients: {
          include: { product: true }
        }
      }
    });

    if (!recipe) {
      return createCookabilityBadge(0, 0, 0);
    }

    const totalIngredients = recipe.ingredients.length;
    let availableIngredients = 0;
    let missingIngredients = 0;

    for (const ingredient of recipe.ingredients) {
      if (ingredient.optional) {
        availableIngredients++; // Optional ingredients are always "available"
        continue;
      }

      // Check if we have this ingredient in pantry
      const pantryItems = await prisma.pantryItem.findMany({
        where: {
          household: {
            members: {
              some: { userId }
            }
          },
          OR: [
            { productId: ingredient.productId },
            { 
              customName: ingredient.freeText?.toLowerCase(),
              productId: null 
            }
          ]
        },
        include: { product: true }
      });

      // Calculate total available quantity
      let totalAvailable = 0;
      for (const pantryItem of pantryItems) {
        if (canConvert(pantryItem.unit, ingredient.unit)) {
          const convertedQty = convert(pantryItem.quantity, pantryItem.unit, ingredient.unit);
          totalAvailable += convertedQty;
        }
      }

      if (totalAvailable >= ingredient.requiredQty) {
        availableIngredients++;
      } else {
        missingIngredients++;
      }
    }

    return createCookabilityBadge(availableIngredients, totalIngredients, missingIngredients);
  }

  /**
   * Cook a recipe (consume pantry items)
   */
  async cookRecipe(
    userId: string, 
    recipeId: string
  ): Promise<{ success: boolean; shortages: ShortageDTO[] }> {
    return await prisma.$transaction(async (tx) => {
      // Get recipe with ingredients
      const recipe = await tx.recipe.findFirst({
        where: {
          id: recipeId,
          OR: [
            { isPublic: true },
            { household: { members: { some: { userId } } } },
            { createdBy: userId }
          ]
        },
        include: {
          ingredients: {
            include: { product: true }
          }
        }
      });

      if (!recipe) {
        throw new Error('Recipe not found or access denied');
      }

      const shortages: ShortageDTO[] = [];
      const consumptionLogs: any[] = [];

      // Process each ingredient
      for (const ingredient of recipe.ingredients) {
        if (ingredient.optional) {
          continue; // Skip optional ingredients
        }

        // Find pantry items for this ingredient
        const pantryItems = await tx.pantryItem.findMany({
          where: {
            household: {
              members: {
                some: { userId }
              }
            },
            OR: [
              { productId: ingredient.productId },
              { 
                customName: ingredient.freeText?.toLowerCase(),
                productId: null 
              }
            ]
          },
          include: { product: true },
          orderBy: { expiryDate: 'asc' } // Use items expiring soonest first
        });

        let remainingNeeded = ingredient.requiredQty;

        // Try to consume from pantry items
        for (const pantryItem of pantryItems) {
          if (remainingNeeded <= 0) break;

          if (!canConvert(pantryItem.unit, ingredient.unit)) {
            continue; // Skip incompatible units
          }

          const availableInIngredientUnit = convert(
            pantryItem.quantity, 
            pantryItem.unit, 
            ingredient.unit
          );

          const consumeFromThisItem = Math.min(remainingNeeded, availableInIngredientUnit);
          const consumeInPantryUnit = convert(
            consumeFromThisItem, 
            ingredient.unit, 
            pantryItem.unit
          );

          // Update pantry item
          const newQuantity = pantryItem.quantity - consumeInPantryUnit;
          await tx.pantryItem.update({
            where: { id: pantryItem.id },
            data: { quantity: newQuantity }
          });

          // Log consumption
          consumptionLogs.push({
            pantryItemId: pantryItem.id,
            recipeId: recipe.id,
            quantity: consumeInPantryUnit,
            unit: pantryItem.unit,
            consumedAt: new Date(),
          });

          remainingNeeded -= consumeFromThisItem;
        }

        // If we still need more, record shortage
        if (remainingNeeded > 0) {
          const shortage = createShortageDTO(
            undefined,
            ingredient.productId || undefined,
            ingredient.freeText || undefined,
            ingredient.product?.name || undefined,
            remainingNeeded,
            ingredient.unit as any
          );
          shortages.push(shortage);
        }
      }

      // If there are shortages, rollback the transaction
      if (shortages.length > 0) {
        throw new Error('INSUFFICIENT_INGREDIENTS');
      }

      // Create consumption logs
      if (consumptionLogs.length > 0) {
        await tx.consumptionLog.createMany({
          data: consumptionLogs
        });
      }

      return { success: true, shortages: [] };
    });
  }
}
