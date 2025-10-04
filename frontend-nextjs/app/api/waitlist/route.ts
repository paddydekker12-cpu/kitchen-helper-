import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase/client';

// Validation schema for waitlist signup
const waitlistSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  source: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = waitlistSchema.parse(body);

    // Insert email into waitlist_signups table
    const { data, error } = await supabase
      .from('waitlist_signups')
      .insert({
        email: validatedData.email,
        source: validatedData.source || 'landing-page',
        metadata: validatedData.metadata || null,
      })
      .select()
      .single();

    if (error) {
      // Handle unique constraint violation (email already exists)
      if (error.code === '23505') {
        return NextResponse.json(
          { 
            success: false, 
            error: 'This email is already on our waitlist!' 
          },
          { status: 409 }
        );
      }
      
      console.error('Supabase error:', error);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Failed to join waitlist. Please try again.' 
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        message: 'Successfully joined the waitlist!',
        data 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Waitlist signup error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false, 
          error: error.errors[0]?.message || 'Invalid input' 
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
