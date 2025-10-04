'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

/**
 * Server action to sign out the current user
 * Redirects to login page after successful logout
 */
export async function signOut() {
  try {
    const supabase = await createServerSupabaseClient();
    
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error('Error signing out:', error);
      throw new Error('Failed to sign out');
    }
  } catch (error) {
    console.error('Error in signOut action:', error);
    throw error;
  }
  
  // Redirect to login page
  redirect('/login');
}
