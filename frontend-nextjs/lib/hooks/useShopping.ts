import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getShoppingLists, 
  getShoppingList,
  createShoppingList, 
  updateShoppingList, 
  deleteShoppingList,
  addShoppingListItem,
  updateShoppingListItem,
  deleteShoppingListItem
} from '@/lib/api/shopping';
import { 
  ShoppingList,
  ShoppingListItem,
  CreateShoppingListRequest, 
  UpdateShoppingListRequest,
  CreateShoppingListItemRequest,
  UpdateShoppingListItemRequest,
  shoppingQueryKeys 
} from '@/types/shopping';
import { TEMP_HOUSEHOLD_ID } from '@/lib/supabase/server';

// Main hook to fetch shopping lists
export function useShoppingLists(householdId: string = TEMP_HOUSEHOLD_ID) {
  return useQuery({
    queryKey: shoppingQueryKeys.list(householdId),
    queryFn: () => getShoppingLists(householdId),
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: false,
    select: (data) => data || [],
  });
}

// Hook to fetch a single shopping list
export function useShoppingList(listId: string) {
  return useQuery({
    queryKey: shoppingQueryKeys.detail(listId),
    queryFn: () => getShoppingList(listId),
    enabled: !!listId,
    select: (data) => data.data,
  });
}

// Hook to create a new shopping list with optimistic updates
export function useCreateShoppingList(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (list: CreateShoppingListRequest) => createShoppingList(list),
    onMutate: async (newList) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: shoppingQueryKeys.lists() });

      // Snapshot previous value
      const previousLists = queryClient.getQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId)
      );

      // Optimistically update with temporary ID
      const optimisticList: ShoppingList = {
        id: `temp-${Date.now()}`, // Temporary ID for optimistic update
        household_id: householdId,
        name: newList.name,
        description: newList.description || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        items: []
      };

      // Update cache optimistically
      queryClient.setQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId),
        (old) => old ? [optimisticList, ...old] : [optimisticList]
      );

      return { previousLists, optimisticList };
    },
    onError: (error, newList, context) => {
      // Rollback on error
      if (context?.previousLists) {
        queryClient.setQueryData(
          shoppingQueryKeys.list(householdId),
          context.previousLists
        );
      }
      console.error('Failed to create shopping list:', error);
    },
    onSuccess: (data, variables, context) => {
      if (data.data) {
        // Replace optimistic list with real data
        queryClient.setQueryData<ShoppingList[]>(
          shoppingQueryKeys.list(householdId),
          (old) => old ? 
            old.map(list => 
              list.id === context?.optimisticList.id ? data.data! : list
            ) : [data.data]
        );
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: shoppingQueryKeys.lists() });
    },
  });
}

// Hook to update a shopping list with optimistic updates
export function useUpdateShoppingList(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (list: UpdateShoppingListRequest) => updateShoppingList(list),
    onMutate: async (updatedList) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: shoppingQueryKeys.lists() });

      // Snapshot previous value
      const previousLists = queryClient.getQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId)
      );

      // Optimistically update the list
      queryClient.setQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId),
        (old) => old ? 
          old.map(list => 
            list.id === updatedList.id 
              ? { ...list, ...updatedList, updated_at: new Date().toISOString() }
              : list
          ) : old
      );

      return { previousLists };
    },
    onError: (error, updatedList, context) => {
      // Rollback on error
      if (context?.previousLists) {
        queryClient.setQueryData(
          shoppingQueryKeys.list(householdId),
          context.previousLists
        );
      }
      console.error('Failed to update shopping list:', error);
    },
    onSuccess: (data, variables) => {
      if (data.data) {
        // Update with real data
        queryClient.setQueryData<ShoppingList[]>(
          shoppingQueryKeys.list(householdId),
          (old) => old ? 
            old.map(list => 
              list.id === variables.id ? data.data! : list
            ) : old
        );
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: shoppingQueryKeys.lists() });
    },
  });
}

// Hook to delete a shopping list with optimistic updates
export function useDeleteShoppingList(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (listId: string) => deleteShoppingList(listId),
    onMutate: async (listId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: shoppingQueryKeys.lists() });

      // Snapshot previous value
      const previousLists = queryClient.getQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId)
      );

      // Optimistically remove the list
      queryClient.setQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId),
        (old) => old ? old.filter(list => list.id !== listId) : old
      );

      return { previousLists };
    },
    onError: (error, listId, context) => {
      // Rollback on error
      if (context?.previousLists) {
        queryClient.setQueryData(
          shoppingQueryKeys.list(householdId),
          context.previousLists
        );
      }
      console.error('Failed to delete shopping list:', error);
    },
    onSuccess: () => {
      // Success - the optimistic update was correct
      // No need to do anything additional
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: shoppingQueryKeys.lists() });
    },
  });
}

// Hook to add item to shopping list with optimistic updates
export function useAddShoppingListItem(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: CreateShoppingListItemRequest) => addShoppingListItem(item),
    onMutate: async (newItem) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: shoppingQueryKeys.lists() });

      // Snapshot previous value
      const previousLists = queryClient.getQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId)
      );

      // Optimistically update the list with new item
      const optimisticItem: ShoppingListItem = {
        id: `temp-${Date.now()}`, // Temporary ID for optimistic update
        shopping_list_id: newItem.shopping_list_id,
        item_name: newItem.item_name,
        quantity: newItem.quantity,
        unit: newItem.unit,
        category: newItem.category,
        purchased: newItem.purchased || false,
        notes: newItem.notes || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      queryClient.setQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId),
        (old) => old ? 
          old.map(list => 
            list.id === newItem.shopping_list_id
              ? { ...list, items: [...list.items, optimisticItem] }
              : list
          ) : old
      );

      return { previousLists, optimisticItem };
    },
    onError: (error, newItem, context) => {
      // Rollback on error
      if (context?.previousLists) {
        queryClient.setQueryData(
          shoppingQueryKeys.list(householdId),
          context.previousLists
        );
      }
      console.error('Failed to add shopping list item:', error);
    },
    onSuccess: (data, variables, context) => {
      if (data.data) {
        // Replace optimistic item with real data
        queryClient.setQueryData<ShoppingList[]>(
          shoppingQueryKeys.list(householdId),
          (old) => old ? 
            old.map(list => 
              list.id === variables.shopping_list_id
                ? {
                    ...list,
                    items: list.items.map(item => 
                      item.id === context?.optimisticItem.id ? data.data! : item
                    )
                  }
                : list
            ) : old
        );
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: shoppingQueryKeys.lists() });
    },
  });
}

// Hook to update shopping list item with optimistic updates
export function useUpdateShoppingListItem(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: UpdateShoppingListItemRequest) => updateShoppingListItem(item),
    onMutate: async (updatedItem) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: shoppingQueryKeys.lists() });

      // Snapshot previous value
      const previousLists = queryClient.getQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId)
      );

      // Optimistically update the item
      queryClient.setQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId),
        (old) => old ? 
          old.map(list => ({
            ...list,
            items: list.items.map(item => 
              item.id === updatedItem.id 
                ? { ...item, ...updatedItem, updated_at: new Date().toISOString() }
                : item
            )
          })) : old
      );

      return { previousLists };
    },
    onError: (error, updatedItem, context) => {
      // Rollback on error
      if (context?.previousLists) {
        queryClient.setQueryData(
          shoppingQueryKeys.list(householdId),
          context.previousLists
        );
      }
      console.error('Failed to update shopping list item:', error);
    },
    onSuccess: (data, variables) => {
      if (data.data) {
        // Update with real data
        queryClient.setQueryData<ShoppingList[]>(
          shoppingQueryKeys.list(householdId),
          (old) => old ? 
            old.map(list => ({
              ...list,
              items: list.items.map(item => 
                item.id === variables.id ? data.data! : item
              )
            })) : old
        );
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: shoppingQueryKeys.lists() });
    },
  });
}

// Hook to delete shopping list item with optimistic updates
export function useDeleteShoppingListItem(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => deleteShoppingListItem(itemId),
    onMutate: async (itemId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: shoppingQueryKeys.lists() });

      // Snapshot previous value
      const previousLists = queryClient.getQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId)
      );

      // Optimistically remove the item
      queryClient.setQueryData<ShoppingList[]>(
        shoppingQueryKeys.list(householdId),
        (old) => old ? 
          old.map(list => ({
            ...list,
            items: list.items.filter(item => item.id !== itemId)
          })) : old
      );

      return { previousLists };
    },
    onError: (error, itemId, context) => {
      // Rollback on error
      if (context?.previousLists) {
        queryClient.setQueryData(
          shoppingQueryKeys.list(householdId),
          context.previousLists
        );
      }
      console.error('Failed to delete shopping list item:', error);
    },
    onSuccess: () => {
      // Success - the optimistic update was correct
      // No need to do anything additional
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: shoppingQueryKeys.lists() });
    },
  });
}

// Utility hook to toggle item purchased status
export function useToggleItemPurchased(householdId: string = TEMP_HOUSEHOLD_ID) {
  const updateMutation = useUpdateShoppingListItem(householdId);

  return {
    ...updateMutation,
    toggle: (itemId: string, isPurchased: boolean) => {
      return updateMutation.mutate({
        id: itemId,
        purchased: !isPurchased,
      });
    },
  };
}
