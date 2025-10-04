import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createHousehold } from '@/lib/households';

/**
 * POST /api/households
 * Create a new household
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
    const { name, description } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Household name is required' },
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

    // Create household
    const { household, inviteCode } = await createHousehold(
      name.trim(),
      description?.trim(),
      user.id
    );

    return NextResponse.json({ 
      success: true, 
      household: {
        ...household,
        invite_code: inviteCode
      },
      message: 'Household created successfully'
    });

  } catch (error) {
    console.error('Error creating household:', error);
    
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
 * GET /api/households
 * Get current user's household info
 */
export async function GET(request: NextRequest) {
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

    // Get household membership
    const { data: membership } = await supabase
      .from('household_members')
      .select(`
        *,
        household:households(*)
      `)
      .eq('user_id', user.id)
      .single();

    if (!membership) {
      return NextResponse.json(
        { error: 'No household found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      household: membership.household,
      membership: {
        role: membership.role,
        joined_at: membership.joined_at
      }
    });

  } catch (error) {
    console.error('Error getting household:', error);
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}