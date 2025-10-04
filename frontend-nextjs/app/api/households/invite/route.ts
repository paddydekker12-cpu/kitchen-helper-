import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { resetInviteCode } from '@/lib/households';

/**
 * POST /api/households/invite
 * Generate or reset an invite code for a household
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
    const { householdId } = body;

    if (!householdId) {
      return NextResponse.json(
        { error: 'Household ID is required' },
        { status: 400 }
      );
    }

    // Reset the invite code
    const { inviteCode } = await resetInviteCode(householdId, user.id);

    return NextResponse.json({ 
      success: true, 
      inviteCode,
      message: 'Invite code generated successfully'
    });

  } catch (error) {
    console.error('Error in invite code API:', error);
    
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

/**
 * GET /api/households/invite?code=ABC123
 * Validate an invite code and return household info
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    const { searchParams } = new URL(request.url);
    const inviteCode = searchParams.get('code');

    if (!inviteCode) {
      return NextResponse.json(
        { error: 'Invite code is required' },
        { status: 400 }
      );
    }

    // Find household by invite code
    const { data: household, error } = await supabase
      .from('households')
      .select('id, name, description')
      .eq('invite_code', inviteCode)
      .single();

    if (error || !household) {
      return NextResponse.json(
        { error: 'Invalid invite code' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      household 
    });

  } catch (error) {
    console.error('Error validating invite code:', error);
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}