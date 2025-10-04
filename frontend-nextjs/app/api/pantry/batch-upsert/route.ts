import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { PantryItemBatchUpsertSchema } from '@/lib/validation/pantry';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = PantryItemBatchUpsertSchema.parse(body);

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

    const results = [];

    for (const item of validatedData.items) {
      if (item.id) {
        // Update existing item
        const updatedItem = await prisma.pantryItem.update({
          where: { id: item.id },
          data: {
            ingredientId: item.ingredientId,
            customName: item.customName,
            quantity: item.quantity,
            unit: item.unit,
            location: item.location,
            expiryDate: item.expiryDate,
            barcode: item.barcode,
            notes: item.notes,
          },
          include: {
            ingredient: true,
          },
        });
        results.push({ action: 'updated', item: updatedItem });
      } else {
        // Create new item
        const newItem = await prisma.pantryItem.create({
          data: {
            householdId: validatedData.householdId,
            ingredientId: item.ingredientId,
            customName: item.customName,
            quantity: item.quantity,
            unit: item.unit,
            location: item.location,
            expiryDate: item.expiryDate,
            barcode: item.barcode,
            notes: item.notes,
          },
          include: {
            ingredient: true,
          },
        });
        results.push({ action: 'created', item: newItem });
      }
    }

    return NextResponse.json({
      success: true,
      results,
      total: results.length,
    });
  } catch (error) {
    console.error('Batch upsert error:', error);
    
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
