import { supabase } from '@/lib/supabase/client';
import { 
  PantryItem, 
  CreatePantryItemRequest, 
  UpdatePantryItemRequest,
  PantryListResponse,
  PantryItemResponse 
} from '@/types/pantry';

// Fetch all pantry items for a household
export async function getPantryItems(householdId: string): Promise<PantryListResponse> {
  try {
    const { data, error } = await supabase
      .from('pantry_items')
      .select(`
        *,
        ingredient:ingredient_master(name, category)
      `)
      .eq('household_id', householdId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching pantry items:', error);
      return { data: null, error: error.message };
    }

    // Transform the data to match our PantryItem interface
    const transformedData: PantryItem[] = (data || []).map(item => ({
      id: item.id,
      household_id: item.household_id,
      product_name: item.custom_name || item.ingredient?.name || 'Unknown Item',
      quantity: Number(item.quantity),
      unit: item.unit,
      location: item.location,
      expires_at: item.expiry_date,
      created_at: item.created_at,
      updated_at: item.updated_at,
      ingredient_id: item.ingredient_id,
      custom_name: item.custom_name,
      barcode: item.barcode,
      notes: item.notes,
    }));

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error fetching pantry:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Create a new pantry item
export async function createPantryItem(item: CreatePantryItemRequest): Promise<PantryItemResponse> {
  try {
    const { data, error } = await supabase
      .from('pantry_items')
      .insert({
        household_id: item.household_id,
        custom_name: item.custom_name,
        ingredient_id: item.ingredient_id,
        quantity: item.quantity,
        unit: item.unit,
        location: item.location || 'PANTRY',
        expiry_date: item.expiry_date,
        barcode: item.barcode,
        notes: item.notes,
      })
      .select(`
        *,
        ingredient:ingredient_master(name, category)
      `)
      .single();

    if (error) {
      console.error('Error creating pantry item:', error);
      return { data: null, error: error.message };
    }

    const transformedData: PantryItem = {
      id: data.id,
      household_id: data.household_id,
      product_name: data.custom_name || data.ingredient?.name || 'Unknown Item',
      quantity: Number(data.quantity),
      unit: data.unit,
      location: data.location,
      expires_at: data.expiry_date,
      created_at: data.created_at,
      updated_at: data.updated_at,
      ingredient_id: data.ingredient_id,
      custom_name: data.custom_name,
      barcode: data.barcode,
      notes: data.notes,
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error creating pantry item:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Update an existing pantry item
export async function updatePantryItem(item: UpdatePantryItemRequest): Promise<PantryItemResponse> {
  try {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    // Only include fields that are provided
    if (item.custom_name !== undefined) updateData.custom_name = item.custom_name;
    if (item.ingredient_id !== undefined) updateData.ingredient_id = item.ingredient_id;
    if (item.quantity !== undefined) updateData.quantity = item.quantity;
    if (item.unit !== undefined) updateData.unit = item.unit;
    if (item.location !== undefined) updateData.location = item.location;
    if (item.expiry_date !== undefined) updateData.expiry_date = item.expiry_date;
    if (item.barcode !== undefined) updateData.barcode = item.barcode;
    if (item.notes !== undefined) updateData.notes = item.notes;

    const { data, error } = await supabase
      .from('pantry_items')
      .update(updateData)
      .eq('id', item.id)
      .select(`
        *,
        ingredient:ingredient_master(name, category)
      `)
      .single();

    if (error) {
      console.error('Error updating pantry item:', error);
      return { data: null, error: error.message };
    }

    const transformedData: PantryItem = {
      id: data.id,
      household_id: data.household_id,
      product_name: data.custom_name || data.ingredient?.name || 'Unknown Item',
      quantity: Number(data.quantity),
      unit: data.unit,
      location: data.location,
      expires_at: data.expiry_date,
      created_at: data.created_at,
      updated_at: data.updated_at,
      ingredient_id: data.ingredient_id,
      custom_name: data.custom_name,
      barcode: data.barcode,
      notes: data.notes,
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error updating pantry item:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Delete a pantry item
export async function deletePantryItem(itemId: string): Promise<PantryItemResponse> {
  try {
    // First, get the item to return it in the response
    const { data: existingItem, error: fetchError } = await supabase
      .from('pantry_items')
      .select(`
        *,
        ingredient:ingredient_master(name, category)
      `)
      .eq('id', itemId)
      .single();

    if (fetchError) {
      console.error('Error fetching pantry item for deletion:', fetchError);
      return { data: null, error: fetchError.message };
    }

    // Then delete the item
    const { error } = await supabase
      .from('pantry_items')
      .delete()
      .eq('id', itemId);

    if (error) {
      console.error('Error deleting pantry item:', error);
      return { data: null, error: error.message };
    }

    const transformedData: PantryItem = {
      id: existingItem.id,
      household_id: existingItem.household_id,
      product_name: existingItem.custom_name || existingItem.ingredient?.name || 'Unknown Item',
      quantity: Number(existingItem.quantity),
      unit: existingItem.unit,
      location: existingItem.location,
      expires_at: existingItem.expiry_date,
      created_at: existingItem.created_at,
      updated_at: existingItem.updated_at,
      ingredient_id: existingItem.ingredient_id,
      custom_name: existingItem.custom_name,
      barcode: existingItem.barcode,
      notes: existingItem.notes,
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error deleting pantry item:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Utility function to get a single pantry item
export async function fetchPantryItem(itemId: string): Promise<PantryItemResponse> {
  try {
    const { data, error } = await supabase
      .from('pantry_items')
      .select(`
        *,
        ingredient:ingredient_master(name, category)
      `)
      .eq('id', itemId)
      .single();

    if (error) {
      console.error('Error fetching pantry item:', error);
      return { data: null, error: error.message };
    }

    const transformedData: PantryItem = {
      id: data.id,
      household_id: data.household_id,
      product_name: data.custom_name || data.ingredient?.name || 'Unknown Item',
      quantity: Number(data.quantity),
      unit: data.unit,
      location: data.location,
      expires_at: data.expiry_date,
      created_at: data.created_at,
      updated_at: data.updated_at,
      ingredient_id: data.ingredient_id,
      custom_name: data.custom_name,
      barcode: data.barcode,
      notes: data.notes,
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error fetching pantry item:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

