import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const barcodeSchema = z.object({
  barcode: z.string().min(1, 'Barcode is required'),
  quantity: z.number().optional().default(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { barcode, quantity } = barcodeSchema.parse(body);

    // Forward to backend API
    const response = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001'}/scan/barcode`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ barcode, quantity }),
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Barcode scan error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to scan barcode' },
      { status: 500 }
    );
  }
}
