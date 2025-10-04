import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { convertUnit } from '@/lib/units/normalize';
import { z } from 'zod';

const prisma = new PrismaClient();

// Validation schema for purchasing items
const PurchaseItemSchema = z.object({
  quantity: z.number().positive().optional(), // Override quantity if different from list
  unit: z.string().min(1).optional(), // Override unit if different from list
  addToPantry: z.boolean().default(true), // Whether to add to pantry or just mark purchased
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const itemId = params.id;
    const body = await request.json();
    const validatedData = PurchaseItemSchema.parse(body);

    // Get the shopping list item and verify access
    const shoppingListItem = await prisma.shoppingListItem.findUnique({
      where: { id: itemId },
      include: {
        ingredient: true,
        shoppingList: {
          include: {
            household: {
              include: {
                members: true,
              },
            },
          },
        },
      },
    });

    if (!shoppingListItem) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    // Verify user has access to the household
    const hasAccess = shoppingListItem.shoppingList.household.members.some(
      member => member.userId === session.user.id
    );

    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Use provided quantity/unit or fall back to list item values
    const purchaseQuantity = validatedData.quantity || shoppingListItem.quantity;
    const purchaseUnit = validatedData.unit || shoppingListItem.unit;

    let pantryItem = null;

    if (validatedData.addToPantry) {
      // Find existing pantry item to update or create new one
      const existingPantryItem = await prisma.pantryItem.findFirst({
        where: {
          householdId: shoppingListItem.shoppingList.householdId,
          OR: [
            shoppingListItem.ingredientId 
              ? { ingredientId: shoppingListItem.ingredientId }
              : { freeTextName: shoppingListItem.freeTextName },
          ],
          isDeleted: false,
        },
      });

      if (existingPantryItem) {
        // Convert purchase quantity to pantry item unit for addition
        let quantityToAdd = purchaseQuantity;
        
        if (existingPantryItem.unit !== purchaseUnit) {
          try {
            const conversion = convertUnit(purchaseQuantity, purchaseUnit, existingPantryItem.unit);
            quantityToAdd = conversion.value;
          } catch {
            // If conversion fails, assume same unit
            console.warn(`Could not convert ${purchaseQuantity} ${purchaseUnit} to ${existingPantryItem.unit}`);
          }
        }

        // Update existing pantry item
        pantryItem = await prisma.pantryItem.update({
          where: { id: existingPantryItem.id },
          data: {
            quantity: existingPantryItem.quantity + quantityToAdd,
            updatedAt: new Date(),
          },
          include: {
            ingredient: true,
          },
        });
      } else {
        // Create new pantry item
        pantryItem = await prisma.pantryItem.create({
          data: {
            householdId: shoppingListItem.shoppingList.householdId,
            ingredientId: shoppingListItem.ingredientId,
            freeTextName: shoppingListItem.freeTextName,
            quantity: purchaseQuantity,
            unit: purchaseUnit,
            location: 'PANTRY',
          },
          include: {
            ingredient: true,
          },
        });
      }
    }

    // Mark the shopping list item as purchased
    const updatedListItem = await prisma.shoppingListItem.update({
      where: { id: itemId },
      data: {
        isPurchased: true,
        updatedAt: new Date(),
      },
      include: {
        ingredient: true,
      },
    });

    return NextResponse.json({
      success: true,
      shoppingListItem: {
        id: updatedListItem.id,
        ingredientId: updatedListItem.ingredientId,
        freeTextName: updatedListItem.freeTextName,
        quantity: updatedListItem.quantity,
        unit: updatedListItem.unit,
        isPurchased: updatedListItem.isPurchased,
        ingredient: updatedListItem.ingredient,
      },
      pantryItem: pantryItem ? {
        id: pantryItem.id,
        ingredientId: pantryItem.ingredientId,
        freeTextName: pantryItem.freeTextName,
        quantity: pantryItem.quantity,
        unit: pantryItem.unit,
        location: pantryItem.location,
        ingredient: pantryItem.ingredient,
      } : null,
    });
  } catch (error) {
    console.error('Purchase shopping list item error:', error);
    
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
