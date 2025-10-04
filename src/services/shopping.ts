import { PrismaClient } from '@prisma/client';
import { 
  GenerateListInput, 
  ShoppingListCreateInput, 
  ShoppingListUpdateInput,
  ShoppingListFilters,
  UpdateListItemInput
} from '../lib/validation/shopping';
import { 
  ShoppingListDTO, 
  ShoppingListItemDTO,
  GeneratedShoppingListDTO
} from '../lib/types/dto';
import { 
  mapShoppingListToDTO, 
  mapShoppingListItemToDTO
} from '../lib/types/mappers';
import { convert, canConvert, normalizeUnit, ConversionError } from '../lib/units/conversion';

const prisma = new PrismaClient();

export class ShoppingService {
  /**
   * Generate shopping list from recipes
   */
  async generateList(
    userId: string, 
    input: GenerateListInput
  ): Promise<GeneratedShoppingListDTO> {
    return await prisma.$transaction(async (tx) => {
      // Verify household access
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

      // Get recipes with ingredients
      const recipes = await tx.recipe.findMany({
        where: {
          id: { in: input.recipeIds },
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

      if (recipes.length === 0) {
        throw new Error('No accessible recipes found');
      }

      // Merge and deduplicate ingredients
      const ingredientMap = new Map<string, {
        productId?: string;
        freeText?: string;
        productName?: string;
        totalQty: number;
        unit: string;
        optional: boolean;
      }>();

      for (const recipe of recipes) {
        for (const ingredient of recipe.ingredients) {
          const key = ingredient.productId || ingredient.freeText?.toLowerCase() || '';
          
          if (ingredientMap.has(key)) {
            const existing = ingredientMap.get(key)!;
            // Convert and add quantities
            if (canConvert(existing.unit as any, ingredient.unit as any)) {
              const convertedQty = convert(existing.totalQty, existing.unit as any, ingredient.unit as any);
              existing.totalQty = convertedQty + ingredient.requiredQty;
              existing.unit = ingredient.unit;
            } else {
              // Keep separate if units are incompatible
              const newKey = `${key}_${ingredient.unit}`;
              ingredientMap.set(newKey, {
                productId: ingredient.productId || undefined,
                freeText: ingredient.freeText || undefined,
                productName: ingredient.product?.name || undefined,
                totalQty: ingredient.requiredQty,
                unit: ingredient.unit,
                optional: ingredient.optional
              });
            }
          } else {
            ingredientMap.set(key, {
              productId: ingredient.productId || undefined,
              freeText: ingredient.freeText || undefined,
              productName: ingredient.product?.name || undefined,
              totalQty: ingredient.requiredQty,
              unit: ingredient.unit,
              optional: ingredient.optional
            });
          }
        }
      }

      // Subtract pantry stock and create shopping list items
      const shoppingListItems: any[] = [];
      
      for (const [key, ingredient] of ingredientMap) {
        if (ingredient.optional) {
          continue; // Skip optional ingredients
        }

        // Get pantry stock for this ingredient
        const pantryItems = await tx.pantryItem.findMany({
          where: {
            householdId: input.householdId,
            OR: [
              { productId: ingredient.productId },
              { 
                customName: ingredient.freeText?.toLowerCase(),
                productId: null 
              }
            ]
          }
        });

        // Calculate total available stock
        let totalAvailable = 0;
        for (const pantryItem of pantryItems) {
          if (canConvert(pantryItem.unit as any, ingredient.unit as any)) {
            const convertedQty = convert(pantryItem.quantity, pantryItem.unit as any, ingredient.unit as any);
            totalAvailable += convertedQty;
          }
        }

        // Calculate needed quantity
        const neededQty = Math.max(0, ingredient.totalQty - totalAvailable);
        
        if (neededQty > 0) {
          shoppingListItems.push({
            productId: ingredient.productId,
            freeText: ingredient.freeText,
            quantity: neededQty,
            unit: ingredient.unit,
            isPurchased: false,
          });
        }
      }

      // Create shopping list
      const listName = input.name || `Shopping List - ${recipes.map(r => r.title).join(', ')}`;
      
      const shoppingList = await tx.shoppingList.create({
        data: {
          name: listName,
          description: `Generated from ${recipes.length} recipe(s)`,
          status: 'draft',
          householdId: input.householdId,
          createdBy: userId,
          items: {
            create: shoppingListItems
          }
        },
        include: {
          items: {
            include: { product: true }
          }
        }
      });

      return {
        ...mapShoppingListToDTO(shoppingList),
        generatedFrom: {
          recipeIds: input.recipeIds,
          recipeNames: recipes.map(r => r.title)
        },
        totalItems: shoppingListItems.length
      };
    });
  }

  /**
   * Create empty shopping list
   */
  async createList(
    userId: string, 
    input: ShoppingListCreateInput
  ): Promise<ShoppingListDTO> {
    // Verify household access
    const household = await prisma.household.findFirst({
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

    const shoppingList = await prisma.shoppingList.create({
      data: {
        name: input.name,
        description: input.description,
        status: 'draft',
        householdId: input.householdId,
        createdBy: userId,
      },
      include: {
        items: {
          include: { product: true }
        }
      }
    });

    return mapShoppingListToDTO(shoppingList);
  }

  /**
   * Get shopping list by ID
   */
  async getList(userId: string, listId: string): Promise<ShoppingListDTO | null> {
    const list = await prisma.shoppingList.findFirst({
      where: {
        id: listId,
        household: {
          members: {
            some: { userId }
          }
        }
      },
      include: {
        items: {
          include: { product: true }
        }
      }
    });

    return list ? mapShoppingListToDTO(list) : null;
  }

  /**
   * List shopping lists with filters
   */
  async listLists(
    userId: string, 
    filters: ShoppingListFilters
  ): Promise<ShoppingListDTO[]> {
    const where: any = {
      household: {
        members: {
          some: { userId }
        }
      }
    };

    if (filters.householdId) {
      where.householdId = filters.householdId;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    const lists = await prisma.shoppingList.findMany({
      where,
      include: {
        items: {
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

    return lists.map(mapShoppingListToDTO);
  }

  /**
   * Update shopping list
   */
  async updateList(
    userId: string, 
    listId: string, 
    updates: ShoppingListUpdateInput
  ): Promise<ShoppingListDTO | null> {
    // First verify access
    const existing = await prisma.shoppingList.findFirst({
      where: {
        id: listId,
        household: {
          members: {
            some: { userId }
          }
        }
      }
    });

    if (!existing) {
      return null;
    }

    const updateData: any = {};
    if (updates.name) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.status) updateData.status = updates.status;

    const updated = await prisma.shoppingList.update({
      where: { id: listId },
      data: updateData,
      include: {
        items: {
          include: { product: true }
        }
      }
    });

    return mapShoppingListToDTO(updated);
  }

  /**
   * Delete shopping list
   */
  async deleteList(userId: string, listId: string): Promise<boolean> {
    // First verify access
    const existing = await prisma.shoppingList.findFirst({
      where: {
        id: listId,
        household: {
          members: {
            some: { userId }
          }
        }
      }
    });

    if (!existing) {
      return false;
    }

    await prisma.shoppingList.delete({
      where: { id: listId }
    });

    return true;
  }

  /**
   * Update shopping list item
   */
  async updateListItem(
    userId: string, 
    listId: string, 
    itemId: string, 
    updates: UpdateListItemInput
  ): Promise<ShoppingListItemDTO | null> {
    // First verify access to the list
    const list = await prisma.shoppingList.findFirst({
      where: {
        id: listId,
        household: {
          members: {
            some: { userId }
          }
        }
      }
    });

    if (!list) {
      return null;
    }

    // Verify item belongs to this list
    const existingItem = await prisma.shoppingListItem.findFirst({
      where: {
        id: itemId,
        shoppingListId: listId
      }
    });

    if (!existingItem) {
      return null;
    }

    const updateData: any = {};
    if (updates.quantity !== undefined) updateData.quantity = updates.quantity;
    if (updates.unit) updateData.unit = updates.unit;
    if (updates.isPurchased !== undefined) updateData.isPurchased = updates.isPurchased;

    const updated = await prisma.shoppingListItem.update({
      where: { id: itemId },
      data: updateData,
      include: { product: true }
    });

    return mapShoppingListItemToDTO(updated);
  }

  /**
   * Delete shopping list item
   */
  async deleteListItem(userId: string, listId: string, itemId: string): Promise<boolean> {
    // First verify access to the list
    const list = await prisma.shoppingList.findFirst({
      where: {
        id: listId,
        household: {
          members: {
            some: { userId }
          }
        }
      }
    });

    if (!list) {
      return false;
    }

    // Verify item belongs to this list
    const existingItem = await prisma.shoppingListItem.findFirst({
      where: {
        id: itemId,
        shoppingListId: listId
      }
    });

    if (!existingItem) {
      return false;
    }

    await prisma.shoppingListItem.delete({
      where: { id: itemId }
    });

    return true;
  }

  /**
   * Mark shopping list item as purchased and move to pantry
   */
  async markItemPurchased(
    userId: string, 
    listId: string, 
    itemId: string,
    options: {
      quantity?: number;
      expiryDate?: string;
      location?: string;
    } = {}
  ): Promise<{ success: boolean; pantryItemId?: string }> {
    return await prisma.$transaction(async (tx) => {
      // First verify access to the list
      const list = await tx.shoppingList.findFirst({
        where: {
          id: listId,
          household: {
            members: {
              some: { userId }
            }
          }
        }
      });

      if (!list) {
        throw new Error('Shopping list not found or access denied');
      }

      // Get the shopping list item
      const shoppingItem = await tx.shoppingListItem.findFirst({
        where: {
          id: itemId,
          shoppingListId: listId
        },
        include: {
          ingredient: true
        }
      });

      if (!shoppingItem) {
        throw new Error('Shopping list item not found');
      }

      // Create pantry item
      const pantryItem = await tx.pantryItem.create({
        data: {
          householdId: list.householdId,
          ingredientId: shoppingItem.ingredientId,
          freeTextName: shoppingItem.freeTextName,
          quantity: options.quantity ?? shoppingItem.quantity,
          unit: shoppingItem.unit,
          location: options.location ?? 'PANTRY',
          expiryDate: options.expiryDate ? new Date(options.expiryDate) : null,
          notes: `Purchased from shopping list: ${list.name}`,
        }
      });

      // Mark shopping list item as purchased
      await tx.shoppingListItem.update({
        where: { id: itemId },
        data: { isPurchased: true }
      });

      return {
        success: true,
        pantryItemId: pantryItem.id
      };
    });
  }
}
