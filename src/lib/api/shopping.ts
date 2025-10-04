import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Types
export interface ShoppingList {
  id: string;
  householdId: string;
  name: string;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
  createdAt: string;
  updatedAt: string;
  items?: ShoppingListItem[];
  itemCount?: number;
  purchasedCount?: number;
  completionPercentage?: number;
}

export interface ShoppingListItem {
  id: string;
  shoppingListId: string;
  name: string;
  quantity: number;
  unit: string;
  isPurchased: boolean;
  store?: string;
  aisle?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShoppingListCreate {
  householdId: string;
  name: string;
  status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
}

export interface ShoppingListUpdate extends Partial<ShoppingListCreate> {
  id: string;
}

export interface ShoppingListItemCreate {
  shoppingListId: string;
  name: string;
  quantity: number;
  unit: string;
  isPurchased?: boolean;
  store?: string;
  aisle?: string;
  notes?: string;
}

export interface ShoppingListItemUpdate extends Partial<ShoppingListItemCreate> {
  id: string;
}

export interface ShoppingListQuery {
  householdId: string;
  status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
  includeItems?: boolean;
  limit?: number;
  offset?: number;
}

export interface ShoppingListListResponse {
  lists: ShoppingList[];
  total: number;
  hasMore: boolean;
}

export interface GenerateListRequest {
  householdId: string;
  recipeIds: string[];
  servings?: Record<string, number>;
  listName?: string;
  mergeDuplicates?: boolean;
  normalizeUnits?: boolean;
}

export interface GenerateListResponse {
  shoppingListId: string;
  items: Array<{
    name: string;
    quantity: number;
    unit: string;
    sourceRecipes: string[];
    isOptional: boolean;
    notes?: string;
  }>;
  totalItems: number;
  estimatedCost?: number;
  cookabilityScores: Record<string, number>;
}

export interface BulkUpdateItemsRequest {
  shoppingListId: string;
  updates: Array<{
    id: string;
    isPurchased?: boolean;
    quantity?: number;
    store?: string;
    aisle?: string;
    notes?: string;
  }>;
}

export interface BulkUpdateItemsResponse {
  updated: number;
  failed: Array<{
    id: string;
    error: string;
  }>;
}

// API Functions
const fetchShoppingLists = async (query: ShoppingListQuery): Promise<ShoppingListListResponse> => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, value.toString());
    }
  });

  const response = await fetch(`/api/shopping-lists?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch shopping lists');
  }
  return response.json();
};

const fetchShoppingList = async (id: string): Promise<ShoppingList> => {
  const response = await fetch(`/api/shopping-lists/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch shopping list');
  }
  return response.json();
};

const createShoppingList = async (data: ShoppingListCreate): Promise<ShoppingList> => {
  const response = await fetch('/api/shopping-lists', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create shopping list');
  }
  return response.json();
};

const updateShoppingList = async (data: ShoppingListUpdate): Promise<ShoppingList> => {
  const response = await fetch(`/api/shopping-lists/${data.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update shopping list');
  }
  return response.json();
};

const deleteShoppingList = async (id: string): Promise<void> => {
  const response = await fetch(`/api/shopping-lists/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete shopping list');
  }
};

const updateShoppingListItem = async (data: ShoppingListItemUpdate): Promise<ShoppingListItem> => {
  const response = await fetch(`/api/shopping-lists/${data.shoppingListId}/items/${data.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update shopping list item');
  }
  return response.json();
};

const deleteShoppingListItem = async (shoppingListId: string, itemId: string): Promise<void> => {
  const response = await fetch(`/api/shopping-lists/${shoppingListId}/items/${itemId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete shopping list item');
  }
};

const generateShoppingList = async (data: GenerateListRequest): Promise<GenerateListResponse> => {
  const response = await fetch('/api/shopping-lists/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to generate shopping list');
  }
  return response.json();
};

const bulkUpdateShoppingListItems = async (data: BulkUpdateItemsRequest): Promise<BulkUpdateItemsResponse> => {
  const response = await fetch(`/api/shopping-lists/${data.shoppingListId}/items/bulk`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to bulk update shopping list items');
  }
  return response.json();
};

const markItemPurchased = async (
  shoppingListId: string, 
  itemId: string, 
  options: {
    quantity?: number;
    expiryDate?: string;
    location?: string;
  } = {}
): Promise<{ success: boolean; pantryItemId?: string }> => {
  const response = await fetch(`/api/shopping-lists/${shoppingListId}/items/${itemId}/purchase`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to mark item as purchased');
  }
  return response.json();
};

// Query Keys
export const shoppingKeys = {
  all: ['shopping-lists'] as const,
  lists: () => [...shoppingKeys.all, 'list'] as const,
  list: (query: ShoppingListQuery) => [...shoppingKeys.lists(), query] as const,
  details: () => [...shoppingKeys.all, 'detail'] as const,
  detail: (id: string) => [...shoppingKeys.details(), id] as const,
};

// Hooks
export const useShoppingLists = (query: ShoppingListQuery) => {
  return useQuery({
    queryKey: shoppingKeys.list(query),
    queryFn: () => fetchShoppingLists(query),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useShoppingList = (id: string) => {
  return useQuery({
    queryKey: shoppingKeys.detail(id),
    queryFn: () => fetchShoppingList(id),
    enabled: !!id,
  });
};

export const useCreateShoppingList = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createShoppingList,
    onSuccess: (data) => {
      // Invalidate and refetch shopping list lists
      queryClient.invalidateQueries({ queryKey: shoppingKeys.lists() });
      toast.success('Shopping list created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateShoppingList = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateShoppingList,
    onSuccess: (data) => {
      // Update the specific shopping list in cache
      queryClient.setQueryData(shoppingKeys.detail(data.id), data);
      // Invalidate lists to refetch
      queryClient.invalidateQueries({ queryKey: shoppingKeys.lists() });
      toast.success('Shopping list updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteShoppingList = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteShoppingList,
    onSuccess: (_, id) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: shoppingKeys.detail(id) });
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: shoppingKeys.lists() });
      toast.success('Shopping list deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateShoppingListItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateShoppingListItem,
    onSuccess: (data) => {
      // Update the specific shopping list in cache
      queryClient.invalidateQueries({ queryKey: shoppingKeys.detail(data.shoppingListId) });
      // Invalidate lists to refetch
      queryClient.invalidateQueries({ queryKey: shoppingKeys.lists() });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteShoppingListItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ shoppingListId, itemId }: { shoppingListId: string; itemId: string }) => 
      deleteShoppingListItem(shoppingListId, itemId),
    onSuccess: (_, { shoppingListId }) => {
      // Invalidate the specific shopping list
      queryClient.invalidateQueries({ queryKey: shoppingKeys.detail(shoppingListId) });
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: shoppingKeys.lists() });
      toast.success('Item removed from shopping list');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useGenerateShoppingList = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateShoppingList,
    onSuccess: (data) => {
      // Invalidate all shopping list queries
      queryClient.invalidateQueries({ queryKey: shoppingKeys.lists() });
      toast.success(`Shopping list generated with ${data.totalItems} items`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useBulkUpdateShoppingListItems = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bulkUpdateShoppingListItems,
    onSuccess: (data, variables) => {
      // Invalidate the specific shopping list
      queryClient.invalidateQueries({ queryKey: shoppingKeys.detail(variables.shoppingListId) });
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: shoppingKeys.lists() });
      toast.success(`Updated ${data.updated} items`);
      if (data.failed.length > 0) {
        toast.warning(`${data.failed.length} items failed to update`);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useMarkItemPurchased = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ shoppingListId, itemId, options }: { 
      shoppingListId: string; 
      itemId: string; 
      options?: {
        quantity?: number;
        expiryDate?: string;
        location?: string;
      }
    }) => markItemPurchased(shoppingListId, itemId, options),
    onSuccess: (data, variables) => {
      // Invalidate the specific shopping list
      queryClient.invalidateQueries({ queryKey: shoppingKeys.detail(variables.shoppingListId) });
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: shoppingKeys.lists() });
      // Invalidate pantry items since we added a new one
      queryClient.invalidateQueries({ queryKey: ['pantry-items'] });
      toast.success('Item marked as purchased and added to pantry');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};
