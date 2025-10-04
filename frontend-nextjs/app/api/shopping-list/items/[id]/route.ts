import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { z } from 'zod';

// Validation schemas
const ShoppingListItemUpdateSchema = z.object({
  quantity: z.number().positive().optional(),
  is_purchased: z.boolean().optional(),
  notes: z.string().optional(),
});

// PATCH /api/shopping-list/items/:id { quantity?, is_purchased?, notes? }
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get user session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = ShoppingListItemUpdateSchema.parse(body);

    // Get the shopping list item and verify access
    const { data: item, error: itemError } = await supabase
      .from('shopping_list_items')
      .select(`
        *,
        list:shopping_lists!inner(
          *,
          household:households!inner(*)
        )
      `)
      .eq('id', params.id)
      .single();

    if (itemError || !item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    // Verify user has access to the household
    const { data: member } = await supabase
      .from('household_members')
      .select('household_id')
      .eq('household_id', item.list.household_id)
      .eq('user_id', user.id)
      .single();

    if (!member) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Update the item
    const { data: updatedItem, error: updateError } = await supabase
      .from('shopping_list_items')
      .update({
        quantity: validatedData.quantity,
        is_purchased: validatedData.is_purchased,
        notes: validatedData.notes,
      })
      .eq('id', params.id)
      .select(`
        *,
        product:products(*)
      `)
      .single();

    if (updateError) {
      console.error('Error updating shopping list item:', updateError);
      return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
    }

    return NextResponse.json(updatedItem);

  } catch (error) {
    console.error('PATCH /api/shopping-list/items/[id] error:', error);
    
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

// DELETE /api/shopping-list/items/:id
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get user session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the shopping list item and verify access
    const { data: item, error: itemError } = await supabase
      .from('shopping_list_items')
      .select(`
        *,
        list:shopping_lists!inner(
          *,
          household:households!inner(*)
        )
      `)
      .eq('id', params.id)
      .single();

    if (itemError || !item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    // Verify user has access to the household
    const { data: member } = await supabase
      .from('household_members')
      .select('household_id')
      .eq('household_id', item.list.household_id)
      .eq('user_id', user.id)
      .single();

    if (!member) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Delete the item
    const { error: deleteError } = await supabase
      .from('shopping_list_items')
      .delete()
      .eq('id', params.id);

    if (deleteError) {
      console.error('Error deleting shopping list item:', deleteError);
      return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('DELETE /api/shopping-list/items/[id] error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
