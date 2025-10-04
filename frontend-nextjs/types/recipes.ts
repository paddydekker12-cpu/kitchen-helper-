// Recipe-related types for the application

export interface Recipe {
  id: string;
  household_id: string;
  title: string;
  description: string;
  category: string;
  prep_time_minutes: number;
  cook_time_minutes: number;
  servings: number;
  image_url?: string | null;
  created_at: string;
  updated_at: string;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
}

export interface RecipeIngredient {
  id: string;
  ingredient_id: string;
  amount: string;
  unit: string;
  ingredient_name: string;
  category: string;
}

export interface RecipeStep {
  id: string;
  step_number: number;
  instruction: string;
}

export interface CreateRecipeRequest {
  household_id: string;
  title: string;
  description: string;
  category: string;
  prep_time_minutes: number;
  cook_time_minutes: number;
  servings: number;
  image_url?: string;
  ingredients: Omit<RecipeIngredient, 'id' | 'ingredient_name' | 'category'>[];
  steps: string[]; // Array of instruction strings
}

export interface UpdateRecipeRequest {
  id: string;
  title?: string;
  description?: string;
  category?: string;
  prep_time_minutes?: number;
  cook_time_minutes?: number;
  servings?: number;
  image_url?: string;
  ingredients?: Omit<RecipeIngredient, 'id' | 'ingredient_name' | 'category'>[];
  steps?: string[]; // Array of instruction strings
}

export interface RecipeFilters {
  category?: string;
  search?: string;
  maxPrepTime?: number;
  maxCookTime?: number;
  servings?: number;
  availableIngredients?: string[]; // Array of available ingredient IDs
}

// Utility types for UI
export interface RecipeWithMetadata extends Recipe {
  totalTime: number; // prep + cook time
  canMake: boolean; // whether all ingredients are available in pantry
  missingIngredients: string[]; // names of missing ingredients
  pantryMatchCount: number; // number of ingredients available in pantry
}

// API Response types
export interface RecipeApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface RecipeListResponse extends RecipeApiResponse<Recipe[]> {}

export interface RecipeResponse extends RecipeApiResponse<Recipe> {}

// Query keys for React Query
export const recipeQueryKeys = {
  all: ['recipes'] as const,
  lists: () => [...recipeQueryKeys.all, 'list'] as const,
  list: (householdId: string, filters?: RecipeFilters) => 
    [...recipeQueryKeys.lists(), householdId, filters] as const,
  details: () => [...recipeQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...recipeQueryKeys.details(), id] as const,
} as const;
