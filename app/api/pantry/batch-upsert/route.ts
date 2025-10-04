import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { PantryItemBatchUpsertSchema } from '@/lib/validation/pantry';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedData = PantryItemBatchUpsertSchema.parse(body);

    // Get user from Supabase auth
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Verify user is member of the household
    const membership = await prisma.householdMember.findFirst({
      where: {
        householdId: validatedData.householdId,
        userId: user.id,
      },
    });

    if (!membership) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Process batch upsert
    const results = await Promise.allSettled(
      validatedData.items.map(async (item) => {
        // Check if item already exists (by barcode or ingredient + location)
        const existingItem = await prisma.pantryItem.findFirst({
          where: {
            householdId: validatedData.householdId,
            OR: [
              item.barcode ? { barcode: item.barcode } : {},
              {
                AND: [
                  item.ingredientId ? { ingredientId: item.ingredientId } : { freeTextName: item.freeTextName },
                  { location: item.location },
                  { isDeleted: false },
                ],
              },
            ],
          },
        });

        if (existingItem) {
          // Update existing item
          return await prisma.pantryItem.update({
            where: { id: existingItem.id },
            data: {
              quantity: existingItem.quantity + item.quantity, // Add to existing quantity
              unit: item.unit,
              expiryDate: item.expiryDate || existingItem.expiryDate,
              barcode: item.barcode || existingItem.barcode,
              notes: item.notes || existingItem.notes,
              updatedAt: new Date(),
            },
            include: {
              ingredient: true,
            },
          });
        } else {
          // Create new item
          return await prisma.pantryItem.create({
            data: {
              ...item,
              householdId: validatedData.householdId,
            },
            include: {
              ingredient: true,
            },
          });
        }
      })
    );

    // Process results
    const successful = results
      .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
      .map(result => result.value);

    const failed = results
      .filter((result): result is PromiseRejectedResult => result.status === 'rejected')
      .map((result, index) => ({
        index,
        error: result.reason.message,
      }));

    return NextResponse.json({
      success: true,
      created: successful.length,
      failed: failed.length,
      items: successful,
      errors: failed,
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
  } finally {
    await prisma.$disconnect();
  }
}
