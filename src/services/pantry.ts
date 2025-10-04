import { PrismaClient } from '@prisma/client';
import { 
  PantryItemUpsertInput, 
  PantryListFilters, 
  PantryItemUpdateInput,
  PantryConsumeInput 
} from '../lib/validation/pantry';
import { 
  PantryItemDTO, 
  PantrySearchResultDTO, 
  BatchUpsertResultDTO,
  ConsumeResultDTO,
  ShortageDTO
} from '../lib/types/dto';
import { 
  mapPantryItemToDTO, 
  mapPantryItemToSearchResultDTO,
  mapBatchUpsertResult,
  createShortageDTO
} from '../lib/types/mappers';
import { convert, canConvert, ConversionError } from '../lib/units/conversion';

const prisma = new PrismaClient();

export class PantryService {
  /**
   * List pantry items with filters
   */
  async listItems(
    userId: string, 
    filters: PantryListFilters
  ): Promise<PantrySearchResultDTO[]> {
    const where: any = {
      household: {
        members: {
          some: { userId }
        }
      }
    };

    // Apply filters
    if (filters.location) {
      where.location = filters.location;
    }

    if (filters.expiringSoon) {
      const sevenDaysFromNow = new Date();
      sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
      where.expiryDate = {
        lte: sevenDaysFromNow
      };
    }

    if (filters.search) {
      where.OR = [
        { customName: { contains: filters.search, mode: 'insensitive' } },
        { product: { name: { contains: filters.search, mode: 'insensitive' } } }
      ];
    }

    const items = await prisma.pantryItem.findMany({
      where,
      include: { product: true },
      orderBy: { createdAt: 'desc' },
      take: filters.limit,
      ...(filters.cursor && {
        cursor: { id: filters.cursor },
        skip: 1
      })
    });

    return items.map(mapPantryItemToSearchResultDTO);
  }

  /**
   * Get single pantry item by ID
   */
  async getItem(userId: string, itemId: string): Promise<PantryItemDTO | null> {
    const item = await prisma.pantryItem.findFirst({
      where: {
        id: itemId,
        household: {
          members: {
            some: { userId }
          }
        }
      },
      include: { product: true }
    });

    return item ? mapPantryItemToDTO(item) : null;
  }

  /**
   * Batch upsert pantry items
   */
  async batchUpsert(
    userId: string, 
    householdId: string, 
    items: PantryItemUpsertInput[]
  ): Promise<BatchUpsertResultDTO> {
    // Verify user is member of household
    const household = await prisma.household.findFirst({
      where: {
        id: householdId,
        members: {
          some: { userId }
        }
      }
    });

    if (!household) {
      throw new Error('Household not found or access denied');
    }

    const created: any[] = [];
    const updated: any[] = [];
    const errors: Array<{ index: number; error: string }> = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      
      try {
        // Determine upsert key
        const upsertWhere: any = { householdId };
        
        if (item.productId) {
          upsertWhere.productId = item.productId;
        } else if (item.customName) {
          upsertWhere.customName = item.customName.toLowerCase();
        }

        const upsertData = {
          productId: item.productId || null,
          customName: item.customName ? item.customName.toLowerCase() : null,
          quantity: item.quantity,
          unit: item.unit,
          location: item.location,
          expiryDate: item.expiryDate ? new Date(item.expiryDate) : null,
          barcode: item.barcode || null,
          notes: item.notes || null,
          householdId,
        };

        const result = await prisma.pantryItem.upsert({
          where: upsertWhere,
          update: upsertData,
          create: upsertData,
          include: { product: true }
        });

        // Check if this was an update or create
        const existing = await prisma.pantryItem.findFirst({
          where: { id: result.id },
          select: { createdAt: true }
        });

        if (existing && existing.createdAt.getTime() === result.createdAt.getTime()) {
          created.push(result);
        } else {
          updated.push(result);
        }
      } catch (error) {
        errors.push({
          index: i,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return mapBatchUpsertResult(created, updated, errors);
  }

  /**
   * Update single pantry item
   */
  async updateItem(
    userId: string, 
    itemId: string, 
    updates: PantryItemUpdateInput
  ): Promise<PantryItemDTO | null> {
    // First verify access
    const existing = await prisma.pantryItem.findFirst({
      where: {
        id: itemId,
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
    if (updates.quantity !== undefined) updateData.quantity = updates.quantity;
    if (updates.unit) updateData.unit = updates.unit;
    if (updates.location) updateData.location = updates.location;
    if (updates.expiryDate) updateData.expiryDate = new Date(updates.expiryDate);
    if (updates.notes !== undefined) updateData.notes = updates.notes;

    const updated = await prisma.pantryItem.update({
      where: { id: itemId },
      data: updateData,
      include: { product: true }
    });

    return mapPantryItemToDTO(updated);
  }

  /**
   * Delete pantry item
   */
  async deleteItem(userId: string, itemId: string): Promise<boolean> {
    // First verify access
    const existing = await prisma.pantryItem.findFirst({
      where: {
        id: itemId,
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

    await prisma.pantryItem.delete({
      where: { id: itemId }
    });

    return true;
  }

  /**
   * Consume pantry item (decrement quantity)
   */
  async consumeItem(
    userId: string, 
    consumeInput: PantryConsumeInput
  ): Promise<ConsumeResultDTO> {
    return await prisma.$transaction(async (tx) => {
      // Get the pantry item with access check
      const pantryItem = await tx.pantryItem.findFirst({
        where: {
          id: consumeInput.pantryItemId,
          household: {
            members: {
              some: { userId }
            }
          }
        },
        include: { product: true }
      });

      if (!pantryItem) {
        throw new Error('Pantry item not found or access denied');
      }

      // Convert consume quantity to pantry item unit if needed
      let consumeQty = consumeInput.deltaQty;
      if (consumeInput.unit !== pantryItem.unit) {
        if (!canConvert(consumeInput.unit, pantryItem.unit)) {
          throw new ConversionError(
            `Cannot convert from ${consumeInput.unit} to ${pantryItem.unit}`
          );
        }
        consumeQty = convert(consumeInput.deltaQty, consumeInput.unit, pantryItem.unit);
      }

      // Check if we have enough quantity
      const newQuantity = pantryItem.quantity - consumeQty;
      
      if (newQuantity < 0) {
        // Return shortage information without committing
        const shortage = createShortageDTO(
          pantryItem.id,
          pantryItem.productId || undefined,
          pantryItem.customName || undefined,
          pantryItem.product?.name || undefined,
          Math.abs(newQuantity),
          pantryItem.unit as any,
          pantryItem.quantity
        );

        return {
          success: false,
          shortages: [shortage],
          consumedItems: []
        };
      }

      // Update the pantry item
      const updated = await tx.pantryItem.update({
        where: { id: pantryItem.id },
        data: { quantity: newQuantity },
        include: { product: true }
      });

      // Log the consumption
      await tx.consumptionLog.create({
        data: {
          pantryItemId: pantryItem.id,
          quantity: consumeQty,
          unit: pantryItem.unit,
          consumedAt: new Date(),
        }
      });

      return {
        success: true,
        shortages: [],
        consumedItems: [{
          pantryItemId: pantryItem.id,
          consumedQty: consumeQty,
          remainingQty: newQuantity,
          unit: pantryItem.unit as any
        }]
      };
    });
  }
}
