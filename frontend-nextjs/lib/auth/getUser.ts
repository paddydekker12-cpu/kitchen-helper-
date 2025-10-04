import { createServerSupabaseClient } from '@/lib/supabase/server';
import { User } from '@supabase/supabase-js';

/**
 * Server-side utility to get the current authenticated user
 * Safe for use in Server Components and API routes
 */
export async function getUser(): Promise<User | null> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      console.error('Error getting user:', error);
      return null;
    }
    
    return user;
  } catch (error) {
    console.error('Error in getUser:', error);
    return null;
  }
}

/**
 * Server-side utility to check if user is authenticated
 * Returns true if user exists and is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const user = await getUser();
  return user !== null;
}

/**
 * Server-side utility to get user with household membership info
 * Returns user and their household membership if they have one
 */
export async function getUserWithHousehold() {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return { user: null, household: null, membership: null };
    }

    // Get household membership
    const { data: membership, error: membershipError } = await supabase
      .from('household_members')
      .select(`
        *,
        household:households(*)
      `)
      .eq('user_id', user.id)
      .single();

    if (membershipError && membershipError.code !== 'PGRST116') {
      // PGRST116 is "not found" - that's okay, user just doesn't have a household
      console.error('Error getting household membership:', membershipError);
    }

    return {
      user,
      household: membership?.household || null,
      membership: membership || null
    };
  } catch (error) {
    console.error('Error in getUserWithHousehold:', error);
    return { user: null, household: null, membership: null };
  }
}