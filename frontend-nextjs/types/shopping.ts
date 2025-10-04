// Shopping list-related types for the application

export interface ShoppingList {
  id: string;
  household_id: string;
  name: string;
  description?: string | null;
  created_at: string;
  updated_at: string;
  items: ShoppingListItem[];
}

export interface ShoppingListItem {
  id: string;
  shopping_list_id: string;
  item_name: string;
  quantity: number;
  unit: string;
  category: string;
  purchased: boolean;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateShoppingListRequest {
  household_id: string;
  name: string;
  description?: string;
}

export interface UpdateShoppingListRequest {
  id: string;
  name?: string;
  description?: string;
}

export interface CreateShoppingListItemRequest {
  shopping_list_id: string;
  item_name: string;
  quantity: number;
  unit: string;
  category: string;
  purchased?: boolean;
  notes?: string;
}

export interface UpdateShoppingListItemRequest {
  id: string;
  item_name?: string;
  quantity?: number;
  unit?: string;
  category?: string;
  purchased?: boolean;
  notes?: string;
}

// Utility types for UI
export interface ShoppingListWithMetadata extends ShoppingList {
  totalItems: number;
  purchasedItems: number;
  remainingItems: number;
  completionPercentage: number;
}

// API Response types
export interface ShoppingApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface ShoppingListResponse extends ShoppingApiResponse<ShoppingList> {}

export interface ShoppingListItemResponse extends ShoppingApiResponse<ShoppingListItem> {}

// Query keys for React Query
export const shoppingQueryKeys = {
  all: ['shopping'] as const,
  lists: () => [...shoppingQueryKeys.all, 'list'] as const,
  list: (householdId: string) => [...shoppingQueryKeys.lists(), householdId] as const,
  details: () => [...shoppingQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...shoppingQueryKeys.details(), id] as const,
  items: () => [...shoppingQueryKeys.all, 'items'] as const,
  item: (id: string) => [...shoppingQueryKeys.items(), id] as const,
} as const;
