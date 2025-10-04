import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';

const prisma = new PrismaClient();

// Validation schema for updating shopping list items
const UpdateShoppingListItemSchema = z.object({
  quantity: z.number().positive().optional(),
  unit: z.string().min(1).optional(),
  isPurchased: z.boolean().optional(),
  notes: z.string().optional(),
});

export async function PATCH(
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
    const validatedData = UpdateShoppingListItemSchema.parse(body);

    // Get the shopping list item and verify access
    const shoppingListItem = await prisma.shoppingListItem.findUnique({
      where: { id: itemId },
      include: {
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

    // Update the item
    const updatedItem = await prisma.shoppingListItem.update({
      where: { id: itemId },
      data: {
        ...validatedData,
        updatedAt: new Date(),
      },
      include: {
        ingredient: true,
        shoppingList: true,
      },
    });

    return NextResponse.json({
      id: updatedItem.id,
      ingredientId: updatedItem.ingredientId,
      freeTextName: updatedItem.freeTextName,
      quantity: updatedItem.quantity,
      unit: updatedItem.unit,
      isPurchased: updatedItem.isPurchased,
      notes: updatedItem.notes,
      order: updatedItem.order,
      createdAt: updatedItem.createdAt,
      updatedAt: updatedItem.updatedAt,
      ingredient: updatedItem.ingredient,
    });
  } catch (error) {
    console.error('Update shopping list item error:', error);
    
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const itemId = params.id;

    // Get the shopping list item and verify access
    const shoppingListItem = await prisma.shoppingListItem.findUnique({
      where: { id: itemId },
      include: {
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

    // Delete the item
    await prisma.shoppingListItem.delete({
      where: { id: itemId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete shopping list item error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
