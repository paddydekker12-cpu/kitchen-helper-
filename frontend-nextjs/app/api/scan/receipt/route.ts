import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const receiptSchema = z.object({
  ocrText: z.string().min(1, 'OCR text is required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ocrText } = receiptSchema.parse(body);

    // Forward to backend API
    const response = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001'}/scan/receipt`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ocrText }),
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Receipt scan error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to parse receipt' },
      { status: 500 }
    );
  }
}
