import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getPantryItems, 
  createPantryItem, 
  updatePantryItem, 
  deletePantryItem,
  fetchPantryItem 
} from '@/lib/api/pantry';
import { 
  PantryItem, 
  CreatePantryItemRequest, 
  UpdatePantryItemRequest,
  pantryQueryKeys 
} from '@/types/pantry';
import { TEMP_HOUSEHOLD_ID } from '@/lib/supabase/server';

// Main hook to fetch pantry items
export function usePantry(householdId: string = TEMP_HOUSEHOLD_ID) {
  return useQuery({
    queryKey: pantryQueryKeys.list(householdId),
    queryFn: () => getPantryItems(householdId),
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: false,
    select: (data) => data.data || [],
  });
}

// Hook to fetch a single pantry item
export function usePantryItem(itemId: string) {
  return useQuery({
    queryKey: pantryQueryKeys.detail(itemId),
    queryFn: () => fetchPantryItem(itemId),
    enabled: !!itemId,
    select: (data) => data.data,
  });
}

// Hook to create a new pantry item with optimistic updates
export function useCreatePantryItem(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: CreatePantryItemRequest) => createPantryItem(item),
    onMutate: async (newItem) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: pantryQueryKeys.list(householdId) });

      // Snapshot previous value
      const previousItems = queryClient.getQueryData<PantryItem[]>(
        pantryQueryKeys.list(householdId)
      );

      // Optimistically update with temporary ID
      const optimisticItem: PantryItem = {
        id: `temp-${Date.now()}`, // Temporary ID for optimistic update
        household_id: householdId,
        product_name: newItem.custom_name || 'New Item',
        quantity: newItem.quantity,
        unit: newItem.unit,
        location: newItem.location || 'PANTRY',
        expires_at: newItem.expiry_date || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ingredient_id: newItem.ingredient_id,
        custom_name: newItem.custom_name,
        barcode: newItem.barcode,
        notes: newItem.notes,
      };

      // Update cache optimistically
      queryClient.setQueryData<PantryItem[]>(
        pantryQueryKeys.list(householdId),
        (old) => old ? [optimisticItem, ...old] : [optimisticItem]
      );

      return { previousItems, optimisticItem };
    },
    onError: (error, newItem, context) => {
      // Rollback on error
      if (context?.previousItems) {
        queryClient.setQueryData(
          pantryQueryKeys.list(householdId),
          context.previousItems
        );
      }
      console.error('Failed to create pantry item:', error);
    },
    onSuccess: (data, variables, context) => {
      if (data.data) {
        // Replace optimistic item with real data
        queryClient.setQueryData<PantryItem[]>(
          pantryQueryKeys.list(householdId),
          (old) => old ? 
            old.map(item => 
              item.id === context?.optimisticItem.id ? data.data! : item
            ) : [data.data]
        );
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: pantryQueryKeys.list(householdId) });
    },
  });
}

// Hook to update a pantry item with optimistic updates
export function useUpdatePantryItem(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: UpdatePantryItemRequest) => updatePantryItem(item),
    onMutate: async (updatedItem) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: pantryQueryKeys.list(householdId) });

      // Snapshot previous value
      const previousItems = queryClient.getQueryData<PantryItem[]>(
        pantryQueryKeys.list(householdId)
      );

      // Optimistically update the item
      queryClient.setQueryData<PantryItem[]>(
        pantryQueryKeys.list(householdId),
        (old) => old ? 
          old.map(item => 
            item.id === updatedItem.id 
              ? { ...item, ...updatedItem, updated_at: new Date().toISOString() }
              : item
          ) : old
      );

      return { previousItems };
    },
    onError: (error, updatedItem, context) => {
      // Rollback on error
      if (context?.previousItems) {
        queryClient.setQueryData(
          pantryQueryKeys.list(householdId),
          context.previousItems
        );
      }
      console.error('Failed to update pantry item:', error);
    },
    onSuccess: (data, variables) => {
      if (data.data) {
        // Update with real data
        queryClient.setQueryData<PantryItem[]>(
          pantryQueryKeys.list(householdId),
          (old) => old ? 
            old.map(item => 
              item.id === variables.id ? data.data! : item
            ).filter((item): item is PantryItem => item !== null) : old
        );
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: pantryQueryKeys.list(householdId) });
    },
  });
}

// Hook to delete a pantry item with optimistic updates
export function useDeletePantryItem(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => deletePantryItem(itemId),
    onMutate: async (itemId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: pantryQueryKeys.list(householdId) });

      // Snapshot previous value
      const previousItems = queryClient.getQueryData<PantryItem[]>(
        pantryQueryKeys.list(householdId)
      );

      // Optimistically remove the item
      queryClient.setQueryData<PantryItem[]>(
        pantryQueryKeys.list(householdId),
        (old) => old ? old.filter(item => item.id !== itemId) : old
      );

      return { previousItems };
    },
    onError: (error, itemId, context) => {
      // Rollback on error
      if (context?.previousItems) {
        queryClient.setQueryData(
          pantryQueryKeys.list(householdId),
          context.previousItems
        );
      }
      console.error('Failed to delete pantry item:', error);
    },
    onSuccess: () => {
      // Success - the optimistic update was correct
      // No need to do anything additional
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: pantryQueryKeys.list(householdId) });
    },
  });
}

// Utility hook to increment quantity (common operation)
export function useIncrementQuantity(householdId: string = TEMP_HOUSEHOLD_ID) {
  const updateMutation = useUpdatePantryItem(householdId);

  return {
    ...updateMutation,
    increment: (itemId: string, currentQuantity: number) => {
      return updateMutation.mutate({
        id: itemId,
        quantity: currentQuantity + 1,
      });
    },
  };
}

// Utility hook to decrement quantity (common operation)
export function useDecrementQuantity(householdId: string = TEMP_HOUSEHOLD_ID) {
  const updateMutation = useUpdatePantryItem(householdId);

  return {
    ...updateMutation,
    decrement: (itemId: string, currentQuantity: number) => {
      const newQuantity = Math.max(0, currentQuantity - 1);
      return updateMutation.mutate({
        id: itemId,
        quantity: newQuantity,
      });
    },
  };
}
