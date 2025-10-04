import { supabase } from '@/lib/supabase/client';
import { 
  ShoppingList, 
  CreateShoppingListRequest, 
  UpdateShoppingListRequest,
  ShoppingListResponse,
  ShoppingListItem,
  CreateShoppingListItemRequest,
  UpdateShoppingListItemRequest,
  ShoppingListItemResponse
} from '@/types/shopping';

// Fetch all shopping lists for a household
export async function getShoppingLists(householdId: string): Promise<ShoppingListResponse[]> {
  try {
    const { data, error } = await supabase
      .from('shopping_lists')
      .select(`
        *,
        shopping_list_items (
          id,
          item_name,
          quantity,
          unit,
          category,
          purchased,
          notes,
          created_at,
          updated_at
        )
      `)
      .eq('household_id', householdId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching shopping lists:', error);
      return [];
    }

    // Transform the data to match our ShoppingList interface
    const transformedData: ShoppingList[] = (data || []).map(list => ({
      id: list.id,
      household_id: list.household_id,
      name: list.name,
      description: list.description,
      created_at: list.created_at,
      updated_at: list.updated_at,
      items: list.shopping_list_items?.map(item => ({
        id: item.id,
        shopping_list_id: item.shopping_list_id,
        item_name: item.item_name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        purchased: item.purchased,
        notes: item.notes,
        created_at: item.created_at,
        updated_at: item.updated_at,
      })) || []
    }));

    return transformedData;
  } catch (error) {
    console.error('Unexpected error fetching shopping lists:', error);
    return [];
  }
}

// Fetch a single shopping list
export async function getShoppingList(listId: string): Promise<ShoppingListResponse> {
  try {
    const { data, error } = await supabase
      .from('shopping_lists')
      .select(`
        *,
        shopping_list_items (
          id,
          item_name,
          quantity,
          unit,
          category,
          purchased,
          notes,
          created_at,
          updated_at
        )
      `)
      .eq('id', listId)
      .single();

    if (error) {
      console.error('Error fetching shopping list:', error);
      return { data: null, error: error.message };
    }

    const transformedData: ShoppingList = {
      id: data.id,
      household_id: data.household_id,
      name: data.name,
      description: data.description,
      created_at: data.created_at,
      updated_at: data.updated_at,
      items: data.shopping_list_items?.map(item => ({
        id: item.id,
        shopping_list_id: item.shopping_list_id,
        item_name: item.item_name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        purchased: item.purchased,
        notes: item.notes,
        created_at: item.created_at,
        updated_at: item.updated_at,
      })) || []
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error fetching shopping list:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Create a new shopping list
export async function createShoppingList(list: CreateShoppingListRequest): Promise<ShoppingListResponse> {
  try {
    const { data, error } = await supabase
      .from('shopping_lists')
      .insert({
        household_id: list.household_id,
        name: list.name,
        description: list.description,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating shopping list:', error);
      return { data: null, error: error.message };
    }

    const transformedData: ShoppingList = {
      id: data.id,
      household_id: data.household_id,
      name: data.name,
      description: data.description,
      created_at: data.created_at,
      updated_at: data.updated_at,
      items: []
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error creating shopping list:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Update an existing shopping list
export async function updateShoppingList(list: UpdateShoppingListRequest): Promise<ShoppingListResponse> {
  try {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    // Only include fields that are provided
    if (list.name !== undefined) updateData.name = list.name;
    if (list.description !== undefined) updateData.description = list.description;

    const { data, error } = await supabase
      .from('shopping_lists')
      .update(updateData)
      .eq('id', list.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating shopping list:', error);
      return { data: null, error: error.message };
    }

    // Fetch the complete list with items
    const completeList = await getShoppingList(list.id);
    return completeList;
  } catch (error) {
    console.error('Unexpected error updating shopping list:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Delete a shopping list
export async function deleteShoppingList(listId: string): Promise<ShoppingListResponse> {
  try {
    // First, get the list to return it in the response
    const existingList = await getShoppingList(listId);
    
    if (existingList.error) {
      return existingList;
    }

    // Delete the list (items will be deleted due to CASCADE)
    const { error } = await supabase
      .from('shopping_lists')
      .delete()
      .eq('id', listId);

    if (error) {
      console.error('Error deleting shopping list:', error);
      return { data: null, error: error.message };
    }

    return existingList;
  } catch (error) {
    console.error('Unexpected error deleting shopping list:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Add item to shopping list
export async function addShoppingListItem(item: CreateShoppingListItemRequest): Promise<ShoppingListItemResponse> {
  try {
    const { data, error } = await supabase
      .from('shopping_list_items')
      .insert({
        shopping_list_id: item.shopping_list_id,
        item_name: item.item_name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        purchased: item.purchased || false,
        notes: item.notes,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating shopping list item:', error);
      return { data: null, error: error.message };
    }

    const transformedData: ShoppingListItem = {
      id: data.id,
      shopping_list_id: data.shopping_list_id,
      item_name: data.item_name,
      quantity: data.quantity,
      unit: data.unit,
      category: data.category,
      purchased: data.purchased,
      notes: data.notes,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error creating shopping list item:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Update shopping list item
export async function updateShoppingListItem(item: UpdateShoppingListItemRequest): Promise<ShoppingListItemResponse> {
  try {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    // Only include fields that are provided
    if (item.item_name !== undefined) updateData.item_name = item.item_name;
    if (item.quantity !== undefined) updateData.quantity = item.quantity;
    if (item.unit !== undefined) updateData.unit = item.unit;
    if (item.category !== undefined) updateData.category = item.category;
    if (item.purchased !== undefined) updateData.purchased = item.purchased;
    if (item.notes !== undefined) updateData.notes = item.notes;

    const { data, error } = await supabase
      .from('shopping_list_items')
      .update(updateData)
      .eq('id', item.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating shopping list item:', error);
      return { data: null, error: error.message };
    }

    const transformedData: ShoppingListItem = {
      id: data.id,
      shopping_list_id: data.shopping_list_id,
      item_name: data.item_name,
      quantity: data.quantity,
      unit: data.unit,
      category: data.category,
      purchased: data.purchased,
      notes: data.notes,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error updating shopping list item:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Delete shopping list item
export async function deleteShoppingListItem(itemId: string): Promise<ShoppingListItemResponse> {
  try {
    // First, get the item to return it in the response
    const { data: existingItem, error: fetchError } = await supabase
      .from('shopping_list_items')
      .select('*')
      .eq('id', itemId)
      .single();

    if (fetchError) {
      console.error('Error fetching shopping list item for deletion:', fetchError);
      return { data: null, error: fetchError.message };
    }

    // Delete the item
    const { error } = await supabase
      .from('shopping_list_items')
      .delete()
      .eq('id', itemId);

    if (error) {
      console.error('Error deleting shopping list item:', error);
      return { data: null, error: error.message };
    }

    const transformedData: ShoppingListItem = {
      id: existingItem.id,
      shopping_list_id: existingItem.shopping_list_id,
      item_name: existingItem.item_name,
      quantity: existingItem.quantity,
      unit: existingItem.unit,
      category: existingItem.category,
      purchased: existingItem.purchased,
      notes: existingItem.notes,
      created_at: existingItem.created_at,
      updated_at: existingItem.updated_at,
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error deleting shopping list item:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}
