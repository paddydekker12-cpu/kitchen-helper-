import { supabase } from '@/lib/supabase/browserClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// =============================================================================
// TYPES
// =============================================================================

export interface Recipe {
  id: string;
  household_id: string | null;
  name: string;
  description: string | null;
  instructions: string | null;
  prep_time_minutes: number | null;
  cook_time_minutes: number | null;
  servings: number | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | null;
  is_public: boolean;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  recipe_ingredients?: RecipeIngredient[];
}

export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  product_id: string | null;
  custom_name: string | null;
  quantity: number;
  unit: string;
  notes: string | null;
  created_at: string;
  product?: {
    id: string;
    name: string;
    category: string | null;
    default_unit: string;
  } | null;
}

export interface RecipeFilters {
  diet?: string;
  maxTime?: number;
  onlyMakeable?: boolean;
  householdId?: string;
}

export interface RecipeInsert {
  household_id?: string | null;
  name: string;
  description?: string | null;
  instructions?: string | null;
  prep_time_minutes?: number | null;
  cook_time_minutes?: number | null;
  servings?: number | null;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD' | null;
  is_public?: boolean;
  image_url?: string | null;
}

export interface RecipeUpdate {
  name?: string;
  description?: string | null;
  instructions?: string | null;
  prep_time_minutes?: number | null;
  cook_time_minutes?: number | null;
  servings?: number | null;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD' | null;
  is_public?: boolean;
  image_url?: string | null;
}

// =============================================================================
// DATA FETCHING FUNCTIONS
// =============================================================================

export async function getRecipes(
  householdId: string,
  filters?: RecipeFilters
): Promise<Recipe[]> {
  let query = supabase
    .from('recipes')
    .select(`
      *,
      recipe_ingredients(
        *,
        product:products(id, name, category, default_unit)
      )
    `);

  // Apply filters
  if (filters?.onlyMakeable) {
    // For now, we'll implement a simple version
    // In a real app, you'd check pantry availability
    query = query.eq('is_public', true);
  } else if (filters?.householdId) {
    query = query.eq('household_id', filters.householdId);
  } else {
    // Show public recipes and household recipes
    query = query.or(`is_public.eq.true,household_id.eq.${householdId}`);
  }

  if (filters?.maxTime) {
    query = query.lte('prep_time_minutes', filters.maxTime);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch recipes: ${error.message}`);
  }

  return data || [];
}

export async function getRecipe(id: string): Promise<Recipe | null> {
  const { data, error } = await supabase
    .from('recipes')
    .select(`
      *,
      recipe_ingredients(
        *,
        product:products(id, name, category, default_unit)
      )
    `)
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    throw new Error(`Failed to fetch recipe: ${error.message}`);
  }

  return data;
}

export async function createRecipe(recipe: RecipeInsert): Promise<Recipe> {
  const { data, error } = await supabase
    .from('recipes')
    .insert(recipe)
    .select(`
      *,
      recipe_ingredients(
        *,
        product:products(id, name, category, default_unit)
      )
    `)
    .single();

  if (error) {
    throw new Error(`Failed to create recipe: ${error.message}`);
  }

  return data;
}

export async function updateRecipe(id: string, updates: RecipeUpdate): Promise<Recipe> {
  const { data, error } = await supabase
    .from('recipes')
    .update(updates)
    .eq('id', id)
    .select(`
      *,
      recipe_ingredients(
        *,
        product:products(id, name, category, default_unit)
      )
    `)
    .single();

  if (error) {
    throw new Error(`Failed to update recipe: ${error.message}`);
  }

  return data;
}

export async function deleteRecipe(id: string): Promise<void> {
  const { error } = await supabase
    .from('recipes')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete recipe: ${error.message}`);
  }
}

// =============================================================================
// REACT QUERY HOOKS
// =============================================================================

export function useRecipes(householdId: string, filters?: RecipeFilters) {
  return useQuery({
    queryKey: ['recipes', householdId, filters],
    queryFn: () => getRecipes(householdId, filters),
    enabled: !!householdId,
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useRecipe(id: string) {
  return useQuery({
    queryKey: ['recipe', id],
    queryFn: () => getRecipe(id),
    enabled: !!id,
  });
}

export function useCreateRecipe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRecipe,
    onSuccess: (data) => {
      // Invalidate and refetch recipes for this household
      if (data.household_id) {
        queryClient.invalidateQueries({
          queryKey: ['recipes', data.household_id],
        });
      }
      // Also invalidate public recipes
      queryClient.invalidateQueries({
        queryKey: ['recipes'],
      });
    },
  });
}

export function useUpdateRecipe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: RecipeUpdate }) =>
      updateRecipe(id, updates),
    onSuccess: (data) => {
      // Update the specific recipe in cache
      queryClient.setQueryData(['recipe', data.id], data);
      
      // Invalidate and refetch recipes for this household
      if (data.household_id) {
        queryClient.invalidateQueries({
          queryKey: ['recipes', data.household_id],
        });
      }
      // Also invalidate public recipes
      queryClient.invalidateQueries({
        queryKey: ['recipes'],
      });
    },
  });
}

export function useDeleteRecipe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRecipe,
    onSuccess: (_, id) => {
      // Remove the recipe from cache
      queryClient.removeQueries({
        queryKey: ['recipe', id],
      });
      // Invalidate all recipes queries to refetch
      queryClient.invalidateQueries({
        queryKey: ['recipes'],
      });
    },
  });
}
