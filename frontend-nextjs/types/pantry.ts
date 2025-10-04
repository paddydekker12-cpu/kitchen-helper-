// Pantry-related types for the application

export interface PantryItem {
  id: string;
  household_id: string;
  product_name: string; // derived from custom_name or ingredient.name
  quantity: number;
  unit: string | null;
  location: 'FRIDGE' | 'FREEZER' | 'PANTRY' | 'COUNTER';
  expires_at: string | null; // ISO string
  created_at: string;
  updated_at: string;
  // Optional fields
  ingredient_id?: string | null;
  custom_name?: string | null;
  barcode?: string | null;
  notes?: string | null;
}

export interface CreatePantryItemRequest {
  household_id: string;
  custom_name?: string;
  ingredient_id?: string;
  quantity: number;
  unit: string;
  location?: 'FRIDGE' | 'FREEZER' | 'PANTRY' | 'COUNTER';
  expiry_date?: string; // ISO string
  barcode?: string;
  notes?: string;
}

export interface UpdatePantryItemRequest {
  id: string;
  custom_name?: string;
  ingredient_id?: string;
  quantity?: number;
  unit?: string;
  location?: 'FRIDGE' | 'FREEZER' | 'PANTRY' | 'COUNTER';
  expiry_date?: string; // ISO string
  barcode?: string;
  notes?: string;
}

// Utility types for UI
export interface PantryItemWithMetadata extends PantryItem {
  daysUntilExpiry: number;
  expiryStatus: 'expired' | 'urgent' | 'warning' | 'good';
  category: string; // derived from ingredient or custom categorization
}

// API Response types
export interface PantryApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface PantryListResponse extends PantryApiResponse<PantryItem[]> {}

export interface PantryItemResponse extends PantryApiResponse<PantryItem> {}

// Query keys for React Query
export const pantryQueryKeys = {
  all: ['pantry'] as const,
  lists: () => [...pantryQueryKeys.all, 'list'] as const,
  list: (householdId: string) => [...pantryQueryKeys.lists(), householdId] as const,
  details: () => [...pantryQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...pantryQueryKeys.details(), id] as const,
} as const;

