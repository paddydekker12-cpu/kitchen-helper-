import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Types
export interface Recipe {
  id: string;
  title: string;
  description?: string;
  instructions: string;
  servings: number;
  prepTime?: number;
  cookTime?: number;
  tags: string[];
  isPublic: boolean;
  householdId?: string;
  createdAt: string;
  updatedAt: string;
  ingredients?: RecipeIngredient[];
}

export interface RecipeIngredient {
  id: string;
  recipeId: string;
  ingredientId?: string;
  freeTextName?: string;
  requiredQuantity: number;
  unit: string;
  isOptional: boolean;
  notes?: string;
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

export interface RecipeCreate {
  title: string;
  description?: string;
  instructions: string;
  servings: number;
  prepTime?: number;
  cookTime?: number;
  tags: string[];
  isPublic: boolean;
  householdId?: string;
  ingredients: Omit<RecipeIngredient, 'id' | 'recipeId' | 'createdAt' | 'updatedAt'>[];
}

export interface RecipeUpdate extends Partial<RecipeCreate> {
  id: string;
}

export interface RecipeQuery {
  householdId?: string;
  search?: string;
  tags?: string[];
  isPublic?: boolean;
  includeIngredients?: boolean;
  limit?: number;
  offset?: number;
}

export interface RecipeListResponse {
  recipes: Recipe[];
  total: number;
  hasMore: boolean;
}

export interface CookRecipeRequest {
  recipeId: string;
  householdId: string;
  servings?: number;
  skipShortages?: boolean;
}

export interface CookRecipeResponse {
  success: boolean;
  servingsCooked: number;
  consumedItems: Array<{
    pantryItemId: string;
    ingredientName: string;
    quantityUsed: number;
    unit: string;
  }>;
  shortages: Array<{
    ingredientName: string;
    requiredQuantity: number;
    unit: string;
    availableQuantity: number;
    shortage: number;
  }>;
  consumptionLogId: string;
}

export interface CookabilityScore {
  recipeId: string;
  householdId: string;
  score: number;
  canCook: boolean;
  missingIngredients: Array<{
    ingredientName: string;
    requiredQuantity: number;
    unit: string;
    availableQuantity: number;
    shortage: number;
    isOptional: boolean;
  }>;
  availableIngredients: Array<{
    ingredientName: string;
    requiredQuantity: number;
    unit: string;
    availableQuantity: number;
    isOptional: boolean;
  }>;
}

// API Functions
const fetchRecipes = async (query: RecipeQuery): Promise<RecipeListResponse> => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined) {
      if (Array.isArray(value)) {
        value.forEach(v => params.append(key, v));
      } else {
        params.append(key, value.toString());
      }
    }
  });

  const response = await fetch(`/api/recipes?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch recipes');
  }
  return response.json();
};

const fetchRecipe = async (id: string): Promise<Recipe> => {
  const response = await fetch(`/api/recipes/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch recipe');
  }
  return response.json();
};

const createRecipe = async (data: RecipeCreate): Promise<Recipe> => {
  const response = await fetch('/api/recipes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create recipe');
  }
  return response.json();
};

const updateRecipe = async (data: RecipeUpdate): Promise<Recipe> => {
  const response = await fetch(`/api/recipes/${data.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update recipe');
  }
  return response.json();
};

const deleteRecipe = async (id: string): Promise<void> => {
  const response = await fetch(`/api/recipes/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete recipe');
  }
};

const cookRecipe = async (data: CookRecipeRequest): Promise<CookRecipeResponse> => {
  const response = await fetch(`/api/recipes/${data.recipeId}/cook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to cook recipe');
  }
  return response.json();
};

const getCookabilityScore = async (recipeId: string, householdId: string): Promise<CookabilityScore> => {
  const response = await fetch(`/api/recipes/${recipeId}/cookability?householdId=${householdId}`);
  if (!response.ok) {
    throw new Error('Failed to get cookability score');
  }
  return response.json();
};

// Query Keys
export const recipeKeys = {
  all: ['recipes'] as const,
  lists: () => [...recipeKeys.all, 'list'] as const,
  list: (query: RecipeQuery) => [...recipeKeys.lists(), query] as const,
  details: () => [...recipeKeys.all, 'detail'] as const,
  detail: (id: string) => [...recipeKeys.details(), id] as const,
  cookability: (recipeId: string, householdId: string) => [...recipeKeys.all, 'cookability', recipeId, householdId] as const,
};

// Hooks
export const useRecipes = (query: RecipeQuery) => {
  return useQuery({
    queryKey: recipeKeys.list(query),
    queryFn: () => fetchRecipes(query),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useRecipe = (id: string) => {
  return useQuery({
    queryKey: recipeKeys.detail(id),
    queryFn: () => fetchRecipe(id),
    enabled: !!id,
  });
};

export const useCreateRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRecipe,
    onSuccess: (data) => {
      // Invalidate and refetch recipe lists
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() });
      toast.success('Recipe created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRecipe,
    onSuccess: (data) => {
      // Update the specific recipe in cache
      queryClient.setQueryData(recipeKeys.detail(data.id), data);
      // Invalidate lists to refetch
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() });
      toast.success('Recipe updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRecipe,
    onSuccess: (_, id) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: recipeKeys.detail(id) });
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() });
      toast.success('Recipe deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useCookRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cookRecipe,
    onSuccess: (data) => {
      // Invalidate pantry items since they were consumed
      queryClient.invalidateQueries({ queryKey: ['pantry'] });
      // Invalidate cookability scores
      queryClient.invalidateQueries({ queryKey: recipeKeys.all });
      
      if (data.success) {
        toast.success(`Successfully cooked ${data.servingsCooked} servings!`);
        if (data.shortages.length > 0) {
          toast.warning(`Note: ${data.shortages.length} ingredients were in short supply`);
        }
      } else {
        toast.error('Could not cook recipe - insufficient ingredients');
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useCookabilityScore = (recipeId: string, householdId: string) => {
  return useQuery({
    queryKey: recipeKeys.cookability(recipeId, householdId),
    queryFn: () => getCookabilityScore(recipeId, householdId),
    enabled: !!recipeId && !!householdId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};
