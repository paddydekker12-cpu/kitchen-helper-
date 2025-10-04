import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { ShoppingListItemUpdateSchema } from '@/lib/validation/shopping';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const prisma = new PrismaClient();

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = ShoppingListItemUpdateSchema.parse(body);

    // Verify user has access to the shopping list
    const shoppingList = await prisma.shoppingList.findFirst({
      where: {
        id: params.id,
        household: {
          members: {
            some: {
              userId: session.user.id,
            },
          },
        },
      },
    });

    if (!shoppingList) {
      return NextResponse.json({ error: 'Shopping list not found' }, { status: 404 });
    }

    // Update the shopping list item
    const updatedItem = await prisma.shoppingListItem.update({
      where: {
        id: params.itemId,
        listId: params.id,
      },
      data: {
        ingredientId: validatedData.ingredientId,
        freeText: validatedData.freeText,
        requiredQuantity: validatedData.requiredQuantity,
        unit: validatedData.unit,
        isPurchased: validatedData.isPurchased,
      },
      include: {
        ingredient: true,
      },
    });

    return NextResponse.json(updatedItem);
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
  { params }: { params: { id: string; itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user has access to the shopping list
    const shoppingList = await prisma.shoppingList.findFirst({
      where: {
        id: params.id,
        household: {
          members: {
            some: {
              userId: session.user.id,
            },
          },
        },
      },
    });

    if (!shoppingList) {
      return NextResponse.json({ error: 'Shopping list not found' }, { status: 404 });
    }

    // Delete the shopping list item
    await prisma.shoppingListItem.delete({
      where: {
        id: params.itemId,
        listId: params.id,
      },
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
