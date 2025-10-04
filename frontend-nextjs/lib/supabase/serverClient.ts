import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

// Server client with service role key (server-side only)
// This client bypasses RLS and should only be used in server contexts
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Helper function to get current household ID from user session
// This should be used in server actions and API routes
export async function getCurrentHouseholdId(userId: string): Promise<string | null> {
  const { data: member } = await supabaseAdmin
    .from('household_members')
    .select('household_id')
    .eq('user_id', userId)
    .single();

  return member?.household_id || null;
}

// Helper function to check if user is member of household
export async function isUserHouseholdMember(userId: string, householdId: string): Promise<boolean> {
  const { data: member } = await supabaseAdmin
    .from('household_members')
    .select('id')
    .eq('user_id', userId)
    .eq('household_id', householdId)
    .single();

  return !!member;
}
