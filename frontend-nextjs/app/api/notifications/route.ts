import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

// Validation schemas
const getNotificationsSchema = z.object({
  householdId: z.string().min(1),
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0),
  unreadOnly: z.coerce.boolean().default(false),
});

const markAsReadSchema = z.object({
  notificationId: z.string().min(1),
});

const markAllAsReadSchema = z.object({
  householdId: z.string().min(1),
});

// GET /api/notifications - Get notifications for a user in a household
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const { householdId, limit, offset, unreadOnly } = getNotificationsSchema.parse({
      householdId: searchParams.get('householdId'),
      limit: searchParams.get('limit'),
      offset: searchParams.get('offset'),
      unreadOnly: searchParams.get('unreadOnly'),
    });

    // Build the query
    let query = supabase
      .from('notifications')
      .select('*')
      .eq('household_id', householdId)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (unreadOnly) {
      query = query.eq('is_read', false);
    }

    const { data: notifications, error: notificationsError } = await query;

    if (notificationsError) {
      console.error('Error fetching notifications:', notificationsError);
      return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
    }

    // Get total count
    let countQuery = supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('household_id', householdId)
      .eq('user_id', user.id);

    if (unreadOnly) {
      countQuery = countQuery.eq('is_read', false);
    }

    const { count, error: countError } = await countQuery;

    if (countError) {
      console.error('Error counting notifications:', countError);
      return NextResponse.json({ error: 'Failed to count notifications' }, { status: 500 });
    }

    return NextResponse.json({
      notifications,
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: (offset + limit) < (count || 0),
      },
    });
  } catch (error) {
    console.error('Error in GET /api/notifications:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH /api/notifications - Mark all notifications as read
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { householdId } = markAllAsReadSchema.parse(body);

    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('household_id', householdId)
      .eq('user_id', user.id)
      .eq('is_read', false)
      .select();

    if (error) {
      console.error('Error marking notifications as read:', error);
      return NextResponse.json({ error: 'Failed to mark notifications as read' }, { status: 500 });
    }

    return NextResponse.json({ updatedCount: data?.length || 0 });
  } catch (error) {
    console.error('Error in PATCH /api/notifications:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}