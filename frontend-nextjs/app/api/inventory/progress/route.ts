import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Forward to backend API
    const response = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001'}/inventory/progress`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Progress fetch error:', error);

    // Return default progress if backend is unavailable
    return NextResponse.json({ progress: 25 });
  }
}
