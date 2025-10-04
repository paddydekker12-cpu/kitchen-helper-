import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const photoSchema = z.object({
  imageData: z.string().min(1, 'Image data is required'),
  confidence: z.number().min(0).max(1).optional().default(0.5),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageData, confidence } = photoSchema.parse(body);

    // Forward to backend API
    const response = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001'}/scan/photo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ imageData, confidence }),
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Photo recognition error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to recognize photo' },
      { status: 500 }
    );
  }
}
