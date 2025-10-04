// =============================================================================
// Shopping List Mutations for Next.js API Routes
// =============================================================================
// React Query mutations for shopping list operations using Next.js API routes

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// =============================================================================
// TYPES
// =============================================================================

export interface GenerateShoppingListRequest {
  householdId: string;
  recipeIds: string[];
  options?: {
    includeOptional?: boolean;
    adjustForPantry?: boolean;
    listName?: string;
  };
}

export interface GenerateShoppingListResponse {
  listId: string;
  name: string;
  items: ShoppingListItem[];
  summary: {
    totalItems: number;
    estimatedCost: number;
    recipesIncluded: string[];
    categories: string[];
  };
}

export interface ShoppingListItem {
  id: string;
  ingredientId?: string;
  freeTextName?: string;
  quantity: number;
  unit: string;
  isPurchased: boolean;
  category: string;
  pantryQuantity: number;
  pantryUnit: string;
  recipes: string[];
  ingredient?: {
    id: string;
    name: string;
    defaultUnit: string;
    category: string;
  };
}

export interface UpdateShoppingListItemRequest {
  quantity?: number;
  unit?: string;
  isPurchased?: boolean;
  notes?: string;
}

export interface PurchaseItemRequest {
  quantity?: number;
  unit?: string;
  addToPantry?: boolean;
}

export interface PurchaseItemResponse {
  success: boolean;
  shoppingListItem: ShoppingListItem;
  pantryItem?: {
    id: string;
    ingredientId?: string;
    freeTextName?: string;
    quantity: number;
    unit: string;
    location: string;
    ingredient?: {
      id: string;
      name: string;
      defaultUnit: string;
      category: string;
    };
  };
}

// =============================================================================
// API FUNCTIONS
// =============================================================================

async function generateShoppingList(request: GenerateShoppingListRequest): Promise<GenerateShoppingListResponse> {
  const response = await fetch('/api/shopping-lists/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate shopping list');
  }

  return response.json();
}

async function updateShoppingListItem(
  itemId: string,
  updates: UpdateShoppingListItemRequest
): Promise<ShoppingListItem> {
  const response = await fetch(`/api/shopping-lists/items/${itemId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update shopping list item');
  }

  return response.json();
}

async function deleteShoppingListItem(itemId: string): Promise<void> {
  const response = await fetch(`/api/shopping-lists/items/${itemId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to delete shopping list item');
  }
}

async function purchaseShoppingListItem(
  itemId: string,
  request: PurchaseItemRequest
): Promise<PurchaseItemResponse> {
  const response = await fetch(`/api/shopping-lists/items/${itemId}/purchase`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to purchase item');
  }

  return response.json();
}

// =============================================================================
// REACT QUERY MUTATIONS
// =============================================================================

export function useGenerateShoppingList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateShoppingList,
    onSuccess: (data, variables) => {
      // Invalidate shopping lists for this household
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists', variables.householdId],
      });
      
      // Invalidate active shopping list
      queryClient.invalidateQueries({
        queryKey: ['active-shopping-list', variables.householdId],
      });

      // Invalidate pantry items since we might have adjusted for pantry stock
      queryClient.invalidateQueries({
        queryKey: ['pantry-items', variables.householdId],
      });

      toast.success(`Shopping list "${data.name}" created with ${data.summary.totalItems} items`);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to generate shopping list');
    },
  });
}

export function useUpdateShoppingListItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, updates }: { itemId: string; updates: UpdateShoppingListItemRequest }) =>
      updateShoppingListItem(itemId, updates),
    onSuccess: (data) => {
      // Update the specific item in cache
      queryClient.setQueryData(['shopping-list-item', data.id], data);
      
      // Invalidate shopping list queries to refetch
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists'],
      });
      queryClient.invalidateQueries({
        queryKey: ['active-shopping-list'],
      });

      toast.success('Item updated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update item');
    },
  });
}

export function useDeleteShoppingListItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteShoppingListItem,
    onSuccess: (_, itemId) => {
      // Remove the item from cache
      queryClient.removeQueries({
        queryKey: ['shopping-list-item', itemId],
      });
      
      // Invalidate shopping list queries to refetch
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists'],
      });
      queryClient.invalidateQueries({
        queryKey: ['active-shopping-list'],
      });

      toast.success('Item removed from list');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to remove item');
    },
  });
}

export function usePurchaseItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, request }: { itemId: string; request: PurchaseItemRequest }) =>
      purchaseShoppingListItem(itemId, request),
    onSuccess: (data, variables) => {
      // Update the shopping list item in cache
      queryClient.setQueryData(['shopping-list-item', variables.itemId], data.shoppingListItem);
      
      // Invalidate shopping list queries
      queryClient.invalidateQueries({
        queryKey: ['shopping-lists'],
      });
      queryClient.invalidateQueries({
        queryKey: ['active-shopping-list'],
      });

      // If item was added to pantry, invalidate pantry queries
      if (data.pantryItem) {
        queryClient.invalidateQueries({
          queryKey: ['pantry-items'],
        });
        toast.success('Item purchased and added to pantry');
      } else {
        toast.success('Item marked as purchased');
      }
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to purchase item');
    },
  });
}

// =============================================================================
// OPTIMISTIC UPDATE HELPERS
// =============================================================================

export function useOptimisticUpdateShoppingListItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, updates }: { itemId: string; updates: UpdateShoppingListItemRequest }) =>
      updateShoppingListItem(itemId, updates),
    onMutate: async ({ itemId, updates }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['shopping-lists'] });
      await queryClient.cancelQueries({ queryKey: ['active-shopping-list'] });

      // Snapshot the previous value
      const previousShoppingLists = queryClient.getQueriesData({ queryKey: ['shopping-lists'] });
      const previousActiveLists = queryClient.getQueriesData({ queryKey: ['active-shopping-list'] });

      // Optimistically update the item in all relevant queries
      queryClient.setQueriesData({ queryKey: ['shopping-lists'] }, (old: any) => {
        if (!old) return old;
        
        return {
          ...old,
          shopping_list_items: old.shopping_list_items?.map((item: any) =>
            item.id === itemId ? { ...item, ...updates } : item
          ),
        };
      });

      queryClient.setQueriesData({ queryKey: ['active-shopping-list'] }, (old: any) => {
        if (!old) return old;
        
        return {
          ...old,
          shopping_list_items: old.shopping_list_items?.map((item: any) =>
            item.id === itemId ? { ...item, ...updates } : item
          ),
        };
      });

      // Return a context object with the snapshotted value
      return { previousShoppingLists, previousActiveLists };
    },
    onError: (error, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousShoppingLists) {
        context.previousShoppingLists.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      if (context?.previousActiveLists) {
        context.previousActiveLists.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      
      toast.error(error.message || 'Failed to update item');
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['shopping-lists'] });
      queryClient.invalidateQueries({ queryKey: ['active-shopping-list'] });
    },
  });
}

export function useOptimisticPurchaseItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, request }: { itemId: string; request: PurchaseItemRequest }) =>
      purchaseShoppingListItem(itemId, request),
    onMutate: async ({ itemId, request }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['shopping-lists'] });
      await queryClient.cancelQueries({ queryKey: ['active-shopping-list'] });

      // Snapshot the previous value
      const previousShoppingLists = queryClient.getQueriesData({ queryKey: ['shopping-lists'] });
      const previousActiveLists = queryClient.getQueriesData({ queryKey: ['active-shopping-list'] });

      // Optimistically mark item as purchased
      queryClient.setQueriesData({ queryKey: ['shopping-lists'] }, (old: any) => {
        if (!old) return old;
        
        return {
          ...old,
          shopping_list_items: old.shopping_list_items?.map((item: any) =>
            item.id === itemId ? { ...item, isPurchased: true } : item
          ),
        };
      });

      queryClient.setQueriesData({ queryKey: ['active-shopping-list'] }, (old: any) => {
        if (!old) return old;
        
        return {
          ...old,
          shopping_list_items: old.shopping_list_items?.map((item: any) =>
            item.id === itemId ? { ...item, isPurchased: true } : item
          ),
        };
      });

      // Return a context object with the snapshotted value
      return { previousShoppingLists, previousActiveLists };
    },
    onError: (error, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousShoppingLists) {
        context.previousShoppingLists.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      if (context?.previousActiveLists) {
        context.previousActiveLists.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      
      toast.error(error.message || 'Failed to purchase item');
    },
    onSuccess: (data) => {
      if (data.pantryItem) {
        // Invalidate pantry queries since we added to pantry
        queryClient.invalidateQueries({ queryKey: ['pantry-items'] });
        toast.success('Item purchased and added to pantry');
      } else {
        toast.success('Item marked as purchased');
      }
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['shopping-lists'] });
      queryClient.invalidateQueries({ queryKey: ['active-shopping-list'] });
    },
  });
}
