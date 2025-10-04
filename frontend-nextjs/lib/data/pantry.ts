import { supabase } from '@/lib/supabase/browserClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// =============================================================================
// TYPES
// =============================================================================

export interface PantryItem {
  id: string;
  household_id: string;
  product_id: string | null;
  custom_name: string | null;
  quantity: number;
  unit: string;
  location: 'FRIDGE' | 'FREEZER' | 'PANTRY' | 'COUNTER';
  expiry_date: string | null;
  barcode: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  product?: {
    id: string;
    name: string;
    category: string | null;
    default_unit: string;
  } | null;
}

export interface PantryItemInsert {
  household_id: string;
  product_id?: string | null;
  custom_name?: string | null;
  quantity: number;
  unit: string;
  location?: 'FRIDGE' | 'FREEZER' | 'PANTRY' | 'COUNTER';
  expiry_date?: string | null;
  barcode?: string | null;
  notes?: string | null;
}

export interface PantryItemUpdate {
  product_id?: string | null;
  custom_name?: string | null;
  quantity?: number;
  unit?: string;
  location?: 'FRIDGE' | 'FREEZER' | 'PANTRY' | 'COUNTER';
  expiry_date?: string | null;
  barcode?: string | null;
  notes?: string | null;
}

// =============================================================================
// DATA FETCHING FUNCTIONS
// =============================================================================

export async function getPantryItems(householdId: string): Promise<PantryItem[]> {
  const { data, error } = await supabase
    .from('pantry_items')
    .select(`
      *,
      product:products(id, name, category, default_unit)
    `)
    .eq('household_id', householdId)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch pantry items: ${error.message}`);
  }

  return data || [];
}

export async function getPantryItem(id: string): Promise<PantryItem | null> {
  const { data, error } = await supabase
    .from('pantry_items')
    .select(`
      *,
      product:products(id, name, category, default_unit)
    `)
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    throw new Error(`Failed to fetch pantry item: ${error.message}`);
  }

  return data;
}

export async function createPantryItem(item: PantryItemInsert): Promise<PantryItem> {
  const { data, error } = await supabase
    .from('pantry_items')
    .insert(item)
    .select(`
      *,
      product:products(id, name, category, default_unit)
    `)
    .single();

  if (error) {
    throw new Error(`Failed to create pantry item: ${error.message}`);
  }

  return data;
}

export async function updatePantryItem(id: string, updates: PantryItemUpdate): Promise<PantryItem> {
  const { data, error } = await supabase
    .from('pantry_items')
    .update(updates)
    .eq('id', id)
    .select(`
      *,
      product:products(id, name, category, default_unit)
    `)
    .single();

  if (error) {
    throw new Error(`Failed to update pantry item: ${error.message}`);
  }

  return data;
}

export async function deletePantryItem(id: string): Promise<void> {
  const { error } = await supabase
    .from('pantry_items')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete pantry item: ${error.message}`);
  }
}

// =============================================================================
// REACT QUERY HOOKS
// =============================================================================

export function usePantryItems(householdId: string) {
  return useQuery({
    queryKey: ['pantry-items', householdId],
    queryFn: () => getPantryItems(householdId),
    enabled: !!householdId,
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function usePantryItem(id: string) {
  return useQuery({
    queryKey: ['pantry-item', id],
    queryFn: () => getPantryItem(id),
    enabled: !!id,
  });
}

export function useCreatePantryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPantryItem,
    onSuccess: (data) => {
      // Invalidate and refetch pantry items for this household
      queryClient.invalidateQueries({
        queryKey: ['pantry-items', data.household_id],
      });
    },
  });
}

export function useUpdatePantryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: PantryItemUpdate }) =>
      updatePantryItem(id, updates),
    onSuccess: (data) => {
      // Invalidate and refetch pantry items for this household
      queryClient.invalidateQueries({
        queryKey: ['pantry-items', data.household_id],
      });
      // Update the specific item in cache
      queryClient.setQueryData(['pantry-item', data.id], data);
    },
  });
}

export function useDeletePantryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePantryItem,
    onSuccess: (_, id) => {
      // Remove the item from cache
      queryClient.removeQueries({
        queryKey: ['pantry-item', id],
      });
      // Invalidate all pantry items queries to refetch
      queryClient.invalidateQueries({
        queryKey: ['pantry-items'],
      });
    },
  });
}
