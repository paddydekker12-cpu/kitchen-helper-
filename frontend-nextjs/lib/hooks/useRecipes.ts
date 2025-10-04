import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getRecipes, 
  createRecipe, 
  updateRecipe, 
  deleteRecipe,
  getRecipe 
} from '@/lib/api/recipes';
import { 
  Recipe, 
  CreateRecipeRequest, 
  UpdateRecipeRequest,
  RecipeFilters,
  recipeQueryKeys 
} from '@/types/recipes';
import { TEMP_HOUSEHOLD_ID } from '@/lib/supabase/server';

// Main hook to fetch recipes with optional filters
export function useRecipes(
  householdId: string = TEMP_HOUSEHOLD_ID, 
  filters?: RecipeFilters
) {
  return useQuery({
    queryKey: recipeQueryKeys.list(householdId, filters),
    queryFn: () => getRecipes(householdId, filters),
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: false,
    select: (data) => data.data || [],
  });
}

// Hook to fetch a single recipe
export function useRecipe(recipeId: string) {
  return useQuery({
    queryKey: recipeQueryKeys.detail(recipeId),
    queryFn: () => getRecipe(recipeId),
    enabled: !!recipeId,
    select: (data) => data.data,
  });
}

// Hook to create a new recipe with optimistic updates
export function useCreateRecipe(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (recipe: CreateRecipeRequest) => createRecipe(recipe),
    onMutate: async (newRecipe) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: recipeQueryKeys.lists() });

      // Snapshot previous value
      const previousRecipes = queryClient.getQueryData<Recipe[]>(
        recipeQueryKeys.list(householdId)
      );

      // Optimistically update with temporary ID
      const optimisticRecipe: Recipe = {
        id: `temp-${Date.now()}`, // Temporary ID for optimistic update
        household_id: householdId,
        title: newRecipe.title,
        description: newRecipe.description,
        category: newRecipe.category,
        prep_time_minutes: newRecipe.prep_time_minutes,
        cook_time_minutes: newRecipe.cook_time_minutes,
        servings: newRecipe.servings,
        image_url: newRecipe.image_url,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ingredients: newRecipe.ingredients.map((ing, index) => ({
          id: `temp-ing-${Date.now()}-${index}`,
          ingredient_id: ing.ingredient_id,
          amount: ing.amount,
          unit: ing.unit,
          ingredient_name: 'New Ingredient',
          category: 'Other'
        })),
        steps: newRecipe.steps.map((step, index) => ({
          id: `temp-step-${Date.now()}-${index}`,
          step_number: index + 1,
          instruction: step
        }))
      };

      // Update cache optimistically
      queryClient.setQueryData<Recipe[]>(
        recipeQueryKeys.list(householdId),
        (old) => old ? [optimisticRecipe, ...old] : [optimisticRecipe]
      );

      return { previousRecipes, optimisticRecipe };
    },
    onError: (error, newRecipe, context) => {
      // Rollback on error
      if (context?.previousRecipes) {
        queryClient.setQueryData(
          recipeQueryKeys.list(householdId),
          context.previousRecipes
        );
      }
      console.error('Failed to create recipe:', error);
    },
    onSuccess: (data, variables, context) => {
      if (data.data) {
        // Replace optimistic recipe with real data
        queryClient.setQueryData<Recipe[]>(
          recipeQueryKeys.list(householdId),
          (old) => old ? 
            old.map(recipe => 
              recipe.id === context?.optimisticRecipe.id ? data.data! : recipe
            ) : [data.data]
        );
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: recipeQueryKeys.lists() });
    },
  });
}

// Hook to update a recipe with optimistic updates
export function useUpdateRecipe(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (recipe: UpdateRecipeRequest) => updateRecipe(recipe),
    onMutate: async (updatedRecipe) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: recipeQueryKeys.lists() });

      // Snapshot previous value
      const previousRecipes = queryClient.getQueryData<Recipe[]>(
        recipeQueryKeys.list(householdId)
      );

      // Optimistically update the recipe
      queryClient.setQueryData<Recipe[]>(
        recipeQueryKeys.list(householdId),
        (old) => old ? 
          old.map(recipe => 
            recipe.id === updatedRecipe.id 
              ? { ...recipe, ...updatedRecipe, updated_at: new Date().toISOString() }
              : recipe
          ) : old
      );

      return { previousRecipes };
    },
    onError: (error, updatedRecipe, context) => {
      // Rollback on error
      if (context?.previousRecipes) {
        queryClient.setQueryData(
          recipeQueryKeys.list(householdId),
          context.previousRecipes
        );
      }
      console.error('Failed to update recipe:', error);
    },
    onSuccess: (data, variables) => {
      if (data.data) {
        // Update with real data
        queryClient.setQueryData<Recipe[]>(
          recipeQueryKeys.list(householdId),
          (old) => old ? 
            old.map(recipe => 
              recipe.id === variables.id ? data.data! : recipe
            ) : old
        );
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: recipeQueryKeys.lists() });
    },
  });
}

// Hook to delete a recipe with optimistic updates
export function useDeleteRecipe(householdId: string = TEMP_HOUSEHOLD_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (recipeId: string) => deleteRecipe(recipeId),
    onMutate: async (recipeId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: recipeQueryKeys.lists() });

      // Snapshot previous value
      const previousRecipes = queryClient.getQueryData<Recipe[]>(
        recipeQueryKeys.list(householdId)
      );

      // Optimistically remove the recipe
      queryClient.setQueryData<Recipe[]>(
        recipeQueryKeys.list(householdId),
        (old) => old ? old.filter(recipe => recipe.id !== recipeId) : old
      );

      return { previousRecipes };
    },
    onError: (error, recipeId, context) => {
      // Rollback on error
      if (context?.previousRecipes) {
        queryClient.setQueryData(
          recipeQueryKeys.list(householdId),
          context.previousRecipes
        );
      }
      console.error('Failed to delete recipe:', error);
    },
    onSuccess: () => {
      // Success - the optimistic update was correct
      // No need to do anything additional
    },
    onSettled: () => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: recipeQueryKeys.lists() });
    },
  });
}

// Utility hook to toggle recipe favorite status (if implemented)
export function useToggleRecipeFavorite(householdId: string = TEMP_HOUSEHOLD_ID) {
  const updateMutation = useUpdateRecipe(householdId);

  return {
    ...updateMutation,
    toggle: (recipeId: string, isFavorite: boolean) => {
      // This would require adding a favorite field to the recipe schema
      // For now, just a placeholder
      return updateMutation.mutate({
        id: recipeId,
        // favorite: !isFavorite, // Would need to add this field
      });
    },
  };
}
