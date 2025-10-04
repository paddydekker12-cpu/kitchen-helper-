import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

// Validation schema
const getUnreadCountSchema = z.object({
  householdId: z.string().min(1),
});

// GET /api/notifications/unread-count - Get count of unread notifications
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const { householdId } = getUnreadCountSchema.parse({
      householdId: searchParams.get('householdId'),
    });

    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('household_id', householdId)
      .eq('user_id', user.id)
      .eq('is_read', false);

    if (error) {
      console.error('Error counting unread notifications:', error);
      return NextResponse.json({ error: 'Failed to count unread notifications' }, { status: 500 });
    }

    return NextResponse.json({ unreadCount: count || 0 });
  } catch (error) {
    console.error('Error in GET /api/notifications/unread-count:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
