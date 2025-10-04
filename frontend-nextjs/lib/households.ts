import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';

/**
 * Generate a random invite code
 * Format: 6 uppercase letters/numbers
 */
export function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Server-side: Create a new household and add the creator as owner
 */
export async function createHousehold(name: string, description?: string, userId?: string) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get current user if not provided
    if (!userId) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');
      userId = user.id;
    }

    // Generate unique invite code
    let inviteCode: string;
    let isUnique = false;
    let attempts = 0;
    
    do {
      inviteCode = generateInviteCode();
      const { data: existing } = await supabase
        .from('households')
        .select('id')
        .eq('invite_code', inviteCode)
        .single();
      
      isUnique = !existing;
      attempts++;
      
      if (attempts > 10) {
        throw new Error('Failed to generate unique invite code');
      }
    } while (!isUnique);

    // Create household
    const { data: household, error: householdError } = await supabase
      .from('households')
      .insert({
        name,
        description,
        created_by: userId,
        invite_code: inviteCode,
      })
      .select()
      .single();

    if (householdError) {
      throw new Error(`Failed to create household: ${householdError.message}`);
    }

    // Add creator as owner
    const { error: memberError } = await supabase
      .from('household_members')
      .insert({
        household_id: household.id,
        user_id: userId,
        role: 'OWNER',
      });

    if (memberError) {
      // Clean up household if member creation fails
      await supabase.from('households').delete().eq('id', household.id);
      throw new Error(`Failed to add household member: ${memberError.message}`);
    }

    return { household, inviteCode };
  } catch (error) {
    console.error('Error creating household:', error);
    throw error;
  }
}

/**
 * Server-side: Join a household using invite code
 */
export async function joinHousehold(inviteCode: string, userId?: string) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get current user if not provided
    if (!userId) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');
      userId = user.id;
    }

    // Find household by invite code
    const { data: household, error: householdError } = await supabase
      .from('households')
      .select('id, name')
      .eq('invite_code', inviteCode)
      .single();

    if (householdError || !household) {
      throw new Error('Invalid invite code');
    }

    // Check if user is already a member
    const { data: existingMember } = await supabase
      .from('household_members')
      .select('id')
      .eq('household_id', household.id)
      .eq('user_id', userId)
      .single();

    if (existingMember) {
      throw new Error('You are already a member of this household');
    }

    // Add user as member
    const { error: memberError } = await supabase
      .from('household_members')
      .insert({
        household_id: household.id,
        user_id: userId,
        role: 'MEMBER',
      });

    if (memberError) {
      throw new Error(`Failed to join household: ${memberError.message}`);
    }

    return { household };
  } catch (error) {
    console.error('Error joining household:', error);
    throw error;
  }
}

/**
 * Server-side: Generate or reset invite code for a household
 */
export async function resetInviteCode(householdId: string, userId?: string) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get current user if not provided
    if (!userId) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');
      userId = user.id;
    }

    // Verify user is owner or admin of the household
    const { data: membership } = await supabase
      .from('household_members')
      .select('role')
      .eq('household_id', householdId)
      .eq('user_id', userId)
      .single();

    if (!membership || !['OWNER', 'ADMIN'].includes(membership.role)) {
      throw new Error('Only household owners and admins can reset invite codes');
    }

    // Generate new unique invite code
    let inviteCode: string;
    let isUnique = false;
    let attempts = 0;
    
    do {
      inviteCode = generateInviteCode();
      const { data: existing } = await supabase
        .from('households')
        .select('id')
        .eq('invite_code', inviteCode)
        .neq('id', householdId)
        .single();
      
      isUnique = !existing;
      attempts++;
      
      if (attempts > 10) {
        throw new Error('Failed to generate unique invite code');
      }
    } while (!isUnique);

    // Update household with new invite code
    const { error } = await supabase
      .from('households')
      .update({ invite_code: inviteCode })
      .eq('id', householdId);

    if (error) {
      throw new Error(`Failed to update invite code: ${error.message}`);
    }

    return { inviteCode };
  } catch (error) {
    console.error('Error resetting invite code:', error);
    throw error;
  }
}

/**
 * Client-side: Get household info for current user
 */
export async function getCurrentHousehold() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: membership } = await supabase
      .from('household_members')
      .select(`
        *,
        household:households(*)
      `)
      .eq('user_id', user.id)
      .single();

    return membership?.household || null;
  } catch (error) {
    console.error('Error getting current household:', error);
    return null;
  }
}