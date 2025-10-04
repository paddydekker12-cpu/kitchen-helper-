import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, getCurrentHouseholdId } from '@/lib/supabase/server';
import { z } from 'zod';

// Validation schemas
const PantryItemCreateSchema = z.object({
  product_id: z.string().uuid().optional(),
  custom_name: z.string().min(1).optional(),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  location: z.enum(['FRIDGE', 'FREEZER', 'PANTRY', 'COUNTER']).default('PANTRY'),
  expiry_date: z.string().datetime().optional(),
  barcode: z.string().optional(),
  notes: z.string().optional(),
});

const PantryItemUpdateSchema = PantryItemCreateSchema.partial().extend({
  id: z.string().uuid(),
});

const PantryQuerySchema = z.object({
  householdId: z.string().uuid().optional(),
  location: z.enum(['FRIDGE', 'FREEZER', 'PANTRY', 'COUNTER']).optional(),
  search: z.string().optional(),
  expiring_soon: z.boolean().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

// GET /api/pantry?householdId=...
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get user session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const query = Object.fromEntries(searchParams.entries());
    const validatedQuery = PantryQuerySchema.parse(query);

    // Get household ID (from query or user's current household)
    const householdId = validatedQuery.householdId || await getCurrentHouseholdId();

    // Verify user has access to the household
    const { data: member } = await supabase
      .from('household_members')
      .select('household_id')
      .eq('household_id', householdId)
      .eq('user_id', user.id)
      .single();

    if (!member) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Build query
    let query_builder = supabase
      .from('pantry_items')
      .select(`
        *,
        product:products(*)
      `)
      .eq('household_id', householdId);

    // Apply filters
    if (validatedQuery.location) {
      query_builder = query_builder.eq('location', validatedQuery.location);
    }

    if (validatedQuery.search) {
      query_builder = query_builder.or(`custom_name.ilike.%${validatedQuery.search}%,product.name.ilike.%${validatedQuery.search}%`);
    }

    if (validatedQuery.expiring_soon) {
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
      query_builder = query_builder
        .not('expiry_date', 'is', null)
        .lte('expiry_date', threeDaysFromNow.toISOString().split('T')[0]);
    }

    // Get total count
    const { count } = await query_builder.select('*', { count: 'exact', head: true });

    // Apply pagination
    const from = (validatedQuery.page - 1) * validatedQuery.limit;
    const to = from + validatedQuery.limit - 1;
    
    const { data: items, error } = await query_builder
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching pantry items:', error);
      return NextResponse.json({ error: 'Failed to fetch pantry items' }, { status: 500 });
    }

    return NextResponse.json({
      items: items || [],
      total: count || 0,
      page: validatedQuery.page,
      limit: validatedQuery.limit,
    });

  } catch (error) {
    console.error('GET /api/pantry error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/pantry (add/update item)
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get user session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Check if this is an update (has id) or create
    if (body.id) {
      const validatedData = PantryItemUpdateSchema.parse(body);
      
      // Verify user has access to the household
      const { data: existingItem } = await supabase
        .from('pantry_items')
        .select('household_id')
        .eq('id', validatedData.id)
        .single();

      if (!existingItem) {
        return NextResponse.json({ error: 'Item not found' }, { status: 404 });
      }

      const { data: member } = await supabase
        .from('household_members')
        .select('household_id')
        .eq('household_id', existingItem.household_id)
        .eq('user_id', user.id)
        .single();

      if (!member) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }

      // Update item
      const { data: updatedItem, error } = await supabase
        .from('pantry_items')
        .update({
          product_id: validatedData.product_id,
          custom_name: validatedData.custom_name,
          quantity: validatedData.quantity,
          unit: validatedData.unit,
          location: validatedData.location,
          expiry_date: validatedData.expiry_date,
          barcode: validatedData.barcode,
          notes: validatedData.notes,
          updated_at: new Date().toISOString(),
        })
        .eq('id', validatedData.id)
        .select(`
          *,
          product:products(*)
        `)
        .single();

      if (error) {
        console.error('Error updating pantry item:', error);
        return NextResponse.json({ error: 'Failed to update pantry item' }, { status: 500 });
      }

      return NextResponse.json(updatedItem);
    } else {
      // Create new item
      const validatedData = PantryItemCreateSchema.parse(body);
      
      // Get household ID
      const householdId = await getCurrentHouseholdId();

      // Verify user has access to the household
      const { data: member } = await supabase
        .from('household_members')
        .select('household_id')
        .eq('household_id', householdId)
        .eq('user_id', user.id)
        .single();

      if (!member) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }

      // Create item
      const { data: newItem, error } = await supabase
        .from('pantry_items')
        .insert({
          household_id: householdId,
          product_id: validatedData.product_id,
          custom_name: validatedData.custom_name,
          quantity: validatedData.quantity,
          unit: validatedData.unit,
          location: validatedData.location,
          expiry_date: validatedData.expiry_date,
          barcode: validatedData.barcode,
          notes: validatedData.notes,
        })
        .select(`
          *,
          product:products(*)
        `)
        .single();

      if (error) {
        console.error('Error creating pantry item:', error);
        return NextResponse.json({ error: 'Failed to create pantry item' }, { status: 500 });
      }

      return NextResponse.json(newItem, { status: 201 });
    }

  } catch (error) {
    console.error('POST /api/pantry error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
