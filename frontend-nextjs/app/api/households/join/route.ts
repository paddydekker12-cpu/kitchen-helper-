import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { joinHousehold } from '@/lib/households';

/**
 * POST /api/households/join
 * Join a household using invite code
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { inviteCode } = body;

    if (!inviteCode || !inviteCode.trim()) {
      return NextResponse.json(
        { error: 'Invite code is required' },
        { status: 400 }
      );
    }

    // Check if user already has a household
    const { data: existingMembership } = await supabase
      .from('household_members')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (existingMembership) {
      return NextResponse.json(
        { error: 'User is already a member of a household' },
        { status: 400 }
      );
    }

    // Join household
    const { household } = await joinHousehold(inviteCode.trim().toUpperCase(), user.id);

    return NextResponse.json({ 
      success: true, 
      household,
      message: 'Successfully joined household'
    });

  } catch (error) {
    console.error('Error joining household:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}