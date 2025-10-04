import { NextRequest, NextResponse } from 'next/server';
import * as Sentry from '@sentry/nextjs';

export async function POST(request: NextRequest) {
  try {
    // This will throw a server-side error that should be captured by Sentry
    throw new Error('Test server-side error from Sentry test API endpoint');
  } catch (error) {
    // Capture the error with Sentry
    Sentry.captureException(error);
    
    // Return a 500 error response
    return NextResponse.json(
      { 
        error: 'Server error intentionally thrown for Sentry testing',
        message: 'This error should appear in your Sentry dashboard'
      },
      { status: 500 }
    );
  }
}
