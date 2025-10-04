import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const itemDraftSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  quantity: z.number().positive('Quantity must be positive'),
  unit: z.string().optional(),
  category: z.string().optional(),
  expiryDate: z.string().nullable().optional(),
  barcode: z.string().optional(),
  imageUrl: z.string().optional(),
});

const bulkUpsertSchema = z.object({
  items: z.array(itemDraftSchema).min(1, 'At least one item is required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items } = bulkUpsertSchema.parse(body);

    // Forward to backend API
    const response = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001'}/inventory/bulk-upsert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ items }),
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Bulk upsert error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to import items' },
      { status: 500 }
    );
  }
}
