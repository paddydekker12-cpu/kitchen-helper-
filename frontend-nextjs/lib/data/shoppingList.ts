import { supabase } from '@/lib/supabase/browserClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// =============================================================================
// TYPES
// =============================================================================

export interface ShoppingList {
  id: string;
  household_id: string;
  name: string;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  created_at: string;
  updated_at: string;
  created_by: string | null;
  shopping_list_items?: ShoppingListItem[];
}

export interface ShoppingListItem {
  id: string;
  list_id: string;
  product_id: string | null;
  custom_name: string | null;
  quantity: number;
  unit: string;
  is_purchased: boolean;
  notes: string | null;
  created_at: string;
  product?: {
    id: string;
    name: string;
    category: string | null;
    default_unit: string;
  } | null;
}

export interface ShoppingListInsert {
  household_id: string;
  name: string;
  status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
}

export interface ShoppingListUpdate {
  name?: string;
  status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
}

export interface ShoppingListItemInsert {
  list_id: string;
  product_id?: string | null;
  custom_name?: string | null;
  quantity: number;
  unit: string;
  is_purchased?: boolean;
  notes?: string | null;
}

export interface ShoppingListItemUpdate {
  product_id?: string | null;
  custom_name?: string | null;
  quantity?: number;
  unit?: string;
  is_purchased?: boolean;
  notes?: string | null;
}

// =============================================================================
// DATA FETCHING FUNCTIONS
// =============================================================================

export async function getShoppingLists(householdId: string): Promise<ShoppingList[]> {
  const { data, error } = await supabase
    .from('shopping_lists')
    .select(`
      *,
      shopping_list_items(
        *,
        product:products(id, name, category, default_unit)
      )
    `)
    .eq('household_id', householdId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch shopping lists: ${error.message}`);
  }

  return data || [];
}

export async function getShoppingList(id: string): Promise<ShoppingList | null> {
  const { data, error } = await supabase
    .from('shopping_lists')
    .select(`
      *,
      shopping_list_items(
        *,
        product:products(id, name, category, default_unit)
      )
    `)
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    throw new Error(`Failed to fetch shopping list: ${error.message}`);
  }

  return data;
}

export async function getActiveShoppingList(householdId: string): Promise<ShoppingList | null> {
  const { data, error } = await supabase
    .from('shopping_lists')
    .select(`
      *,
      shopping_list_items(
        *,
        product:products(id, name, category, default_unit)
      )
    `)
    .eq('household_id', householdId)
    .eq('status', 'ACTIVE')
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    throw new Error(`Failed to fetch active shopping list: ${error.message}`);
  }

  return data;
}

export async function createShoppingList(list: ShoppingListInsert): Promise<ShoppingList> {
  const { data, error } = await supabase
    .from('shopping_lists')
    .insert(list)
    .select(`
      *,
      shopping_list_items(
        *,
        product:products(id, name, category, default_unit)
      )
    `)
    .single();

  if (error) {
    throw new Error(`Failed to create shopping list: ${error.message}`);
  }

  return data;
}

export async function updateShoppingList(id: string, updates: ShoppingListUpdate): Promise<ShoppingList> {
  const { data, error } = await supabase
    .from('shopping_lists')
    .update(updates)
    .eq('id', id)
    .select(`
      *,
      shopping_list_items(
        *,
        product:products(id, name, category, default_unit)
      )
    `)
    .single();

  if (error) {
    throw new Error(`Failed to update shopping list: ${error.message}`);
  }

  return data;
}

export async function deleteShoppingList(id: string): Promise<void> {
  const { error } = await supabase
    .from('shopping_lists')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete shopping list: ${error.message}`);
  }
}

// Shopping List Items
export async function createShoppingListItem(item: ShoppingListItemInsert): Promise<ShoppingListItem> {
  const { data, error } = await supabase
    .from('shopping_list_items')
    .insert(item)
    .select(`
      *,
      product:products(id, name, category, default_unit)
    `)
    .single();

  if (error) {
    throw new Error(`Failed to create shopping list item: ${error.message}`);
  }

  return data;
}

export async function updateShoppingListItem(id: string, updates: ShoppingListItemUpdate): Promise<ShoppingListItem> {
  const { data, error } = await supabase
    .from('shopping_list_items')
    .update(updates)
    .eq('id', id)
    .select(`
      *,
      product:products(id, name, category, default_unit)
    `)
    .single();

  if (error) {
    throw new Error(`Failed to update shopping list item: ${error.message}`);
  }

  return data;
}

export async function deleteShoppingListItem(id: string): Promise<void> {
  const { error } = await supabase
    .from('shopping_list_items')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete shopping list item: ${error.message}`);
  }
}

// =============================================================================
// REACT QUERY HOOKS
// =============================================================================

export function useShoppingLists(householdId: string) {
  return useQuery({
    queryKey: ['shopping-lists', householdId],
    queryFn: () => getShoppingLists(householdId),
    enabled: !!householdId,
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useShoppingList(id: string) {
  return useQuery({
    queryKey: ['shopping-list', id],
    queryFn: () => getShoppingList(id),
    enabled: !!id,
  });
}

export function useActiveShoppingList(householdId: string) {
  return useQuery({
    queryKey: ['active-shopping-list', householdId],
    queryFn: () => getActiveShoppingList(householdId),
    enabled: !!householdId,
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useCreateShoppingList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createShoppingList,
    onSuccess: (data) => {
      // Invalidate and refetch shopping lists for this household
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists', data.household_id],
      });
    },
  });
}

export function useUpdateShoppingList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: ShoppingListUpdate }) =>
      updateShoppingList(id, updates),
    onSuccess: (data) => {
      // Update the specific shopping list in cache
      queryClient.setQueryData(['shopping-list', data.id], data);
      
      // Invalidate and refetch shopping lists for this household
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists', data.household_id],
      });
      
      // Update active shopping list if this was the active one
      if (data.status === 'ACTIVE') {
        queryClient.setQueryData(['active-shopping-list', data.household_id], data);
      }
    },
  });
}

export function useDeleteShoppingList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteShoppingList,
    onSuccess: (_, id) => {
      // Remove the shopping list from cache
      queryClient.removeQueries({
        queryKey: ['shopping-list', id],
      });
      // Invalidate all shopping lists queries to refetch
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists'],
      });
    },
  });
}

// Shopping List Items hooks
export function useCreateShoppingListItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createShoppingListItem,
    onSuccess: (data) => {
      // Invalidate and refetch shopping list
      queryClient.invalidateQueries({
        queryKey: ['shopping-list', data.list_id],
      });
      // Invalidate shopping lists for the household
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists'],
      });
    },
  });
}

export function useUpdateShoppingListItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: ShoppingListItemUpdate }) =>
      updateShoppingListItem(id, updates),
    onSuccess: (data) => {
      // Update the specific item in cache
      queryClient.setQueryData(['shopping-list-item', data.id], data);
      
      // Invalidate and refetch shopping list
      queryClient.invalidateQueries({
        queryKey: ['shopping-list', data.list_id],
      });
      // Invalidate shopping lists for the household
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists'],
      });
    },
  });
}

export function useDeleteShoppingListItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteShoppingListItem,
    onSuccess: (_, id) => {
      // Remove the item from cache
      queryClient.removeQueries({
        queryKey: ['shopping-list-item', id],
      });
      // Invalidate all shopping lists queries to refetch
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists'],
      });
    },
  });
}
