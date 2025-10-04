import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { z } from 'zod';

// Validation schemas
const PurchaseItemSchema = z.object({
  quantity_purchased: z.number().positive().optional(),
  add_to_pantry: z.boolean().default(true),
  pantry_location: z.enum(['FRIDGE', 'FREEZER', 'PANTRY', 'COUNTER']).default('PANTRY'),
  expiry_date: z.string().datetime().optional(),
  notes: z.string().optional(),
});

// POST /api/shopping-list/items/:id/purchase (adjust pantry stock; remove/mark item)
export async function POST(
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
    const validatedData = PurchaseItemSchema.parse(body);

    // Get the shopping list item and verify access
    const { data: item, error: itemError } = await supabase
      .from('shopping_list_items')
      .select(`
        *,
        product:products(*),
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

    const quantityPurchased = validatedData.quantity_purchased || item.quantity;

    // Start a transaction-like operation
    const results: any = {};

    // 1. Mark item as purchased
    const { data: updatedItem, error: updateError } = await supabase
      .from('shopping_list_items')
      .update({
        is_purchased: true,
        quantity: quantityPurchased,
        notes: validatedData.notes || item.notes,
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

    results.updated_item = updatedItem;

    // 2. Add to pantry if requested
    if (validatedData.add_to_pantry) {
      // Check if item already exists in pantry
      const { data: existingPantryItem } = await supabase
        .from('pantry_items')
        .select('*')
        .eq('household_id', item.list.household_id)
        .or(
          item.product_id 
            ? `product_id.eq.${item.product_id}`
            : `custom_name.eq.${item.custom_name}`
        )
        .single();

      if (existingPantryItem) {
        // Update existing pantry item
        const { data: updatedPantryItem, error: pantryUpdateError } = await supabase
          .from('pantry_items')
          .update({
            quantity: existingPantryItem.quantity + quantityPurchased,
            expiry_date: validatedData.expiry_date || existingPantryItem.expiry_date,
            notes: validatedData.notes || existingPantryItem.notes,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingPantryItem.id)
          .select(`
            *,
            product:products(*)
          `)
          .single();

        if (pantryUpdateError) {
          console.error('Error updating pantry item:', pantryUpdateError);
          return NextResponse.json({ error: 'Failed to update pantry item' }, { status: 500 });
        }

        results.pantry_item = updatedPantryItem;
        results.action = 'updated_existing';
      } else {
        // Create new pantry item
        const { data: newPantryItem, error: pantryCreateError } = await supabase
          .from('pantry_items')
          .insert({
            household_id: item.list.household_id,
            product_id: item.product_id,
            custom_name: item.custom_name,
            quantity: quantityPurchased,
            unit: item.unit,
            location: validatedData.pantry_location,
            expiry_date: validatedData.expiry_date,
            notes: validatedData.notes,
          })
          .select(`
            *,
            product:products(*)
          `)
          .single();

        if (pantryCreateError) {
          console.error('Error creating pantry item:', pantryCreateError);
          return NextResponse.json({ error: 'Failed to create pantry item' }, { status: 500 });
        }

        results.pantry_item = newPantryItem;
        results.action = 'created_new';
      }
    }

    return NextResponse.json({
      success: true,
      ...results,
    });

  } catch (error) {
    console.error('POST /api/shopping-list/items/[id]/purchase error:', error);
    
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
