import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Types
export interface PantryItem {
  id: string;
  householdId: string;
  ingredientId?: string;
  freeTextName?: string;
  quantity: number;
  unit: string;
  location: 'PANTRY' | 'FRIDGE' | 'FREEZER';
  expiryDate?: string;
  barcode?: string;
  notes?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  ingredient?: {
    id: string;
    name: string;
    defaultUnit: string;
    category?: string;
    aliases: string[];
  };
}

export interface PantryItemCreate {
  householdId: string;
  ingredientId?: string;
  freeTextName?: string;
  quantity: number;
  unit: string;
  location: 'PANTRY' | 'FRIDGE' | 'FREEZER';
  expiryDate?: string;
  barcode?: string;
  notes?: string;
}

export interface PantryItemUpdate extends Partial<PantryItemCreate> {
  id: string;
}

export interface PantryQuery {
  householdId: string;
  location?: 'PANTRY' | 'FRIDGE' | 'FREEZER';
  category?: string;
  expiringSoon?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface PantryListResponse {
  items: PantryItem[];
  total: number;
  hasMore: boolean;
}

export interface ConsumeItemRequest {
  pantryItemId: string;
  quantity: number;
  unit: string;
  reason: 'cook' | 'manual';
}

// API Functions
const fetchPantryItems = async (query: PantryQuery): Promise<PantryListResponse> => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, value.toString());
    }
  });

  const response = await fetch(`/api/pantry?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch pantry items');
  }
  return response.json();
};

const createPantryItem = async (data: PantryItemCreate): Promise<PantryItem> => {
  const response = await fetch('/api/pantry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create pantry item');
  }
  return response.json();
};

const updatePantryItem = async (data: PantryItemUpdate): Promise<PantryItem> => {
  const response = await fetch(`/api/pantry/${data.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update pantry item');
  }
  return response.json();
};

const deletePantryItem = async (id: string): Promise<void> => {
  const response = await fetch(`/api/pantry/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete pantry item');
  }
};

const batchUpsertPantryItems = async (data: { householdId: string; items: Omit<PantryItemCreate, 'householdId'>[] }): Promise<{ created: number; failed: number; items: PantryItem[]; errors: any[] }> => {
  const response = await fetch('/api/pantry/batch-upsert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to batch upsert pantry items');
  }
  return response.json();
};

const consumePantryItem = async (data: ConsumeItemRequest): Promise<PantryItem> => {
  const response = await fetch('/api/pantry/consume', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to consume pantry item');
  }
  return response.json();
};

// Query Keys
export const pantryKeys = {
  all: ['pantry'] as const,
  lists: () => [...pantryKeys.all, 'list'] as const,
  list: (query: PantryQuery) => [...pantryKeys.lists(), query] as const,
  details: () => [...pantryKeys.all, 'detail'] as const,
  detail: (id: string) => [...pantryKeys.details(), id] as const,
};

// Hooks
export const usePantryItems = (query: PantryQuery) => {
  return useQuery({
    queryKey: pantryKeys.list(query),
    queryFn: () => fetchPantryItems(query),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCreatePantryItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPantryItem,
    onSuccess: (data) => {
      // Invalidate and refetch pantry lists
      queryClient.invalidateQueries({ queryKey: pantryKeys.lists() });
      toast.success('Pantry item added successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdatePantryItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePantryItem,
    onSuccess: (data) => {
      // Update the specific item in cache
      queryClient.setQueryData(pantryKeys.detail(data.id), data);
      // Invalidate lists to refetch
      queryClient.invalidateQueries({ queryKey: pantryKeys.lists() });
      toast.success('Pantry item updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useDeletePantryItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePantryItem,
    onSuccess: (_, id) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: pantryKeys.detail(id) });
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: pantryKeys.lists() });
      toast.success('Pantry item deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useBatchUpsertPantryItems = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: batchUpsertPantryItems,
    onSuccess: (data) => {
      // Invalidate all pantry lists
      queryClient.invalidateQueries({ queryKey: pantryKeys.lists() });
      toast.success(`Successfully processed ${data.created} items`);
      if (data.failed > 0) {
        toast.warning(`${data.failed} items failed to process`);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useConsumePantryItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: consumePantryItem,
    onSuccess: (data) => {
      // Update the specific item in cache
      queryClient.setQueryData(pantryKeys.detail(data.id), data);
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: pantryKeys.lists() });
      toast.success('Item consumed successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};
