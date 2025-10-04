import { supabase } from '@/lib/supabase/client';
import { 
  Recipe, 
  CreateRecipeRequest, 
  UpdateRecipeRequest,
  RecipeListResponse,
  RecipeResponse,
  RecipeFilters 
} from '@/types/recipes';

// Fetch all recipes for a household with optional filters
export async function getRecipes(
  householdId: string, 
  filters?: RecipeFilters
): Promise<RecipeListResponse> {
  try {
    let query = supabase
      .from('recipes')
      .select(`
        *,
        recipe_ingredients (
          id,
          ingredient_id,
          amount,
          unit,
          ingredient:ingredient_master (
            name,
            category
          )
        ),
        recipe_steps (
          id,
          step_number,
          instruction
        )
      `)
      .eq('household_id', householdId)
      .order('created_at', { ascending: false });

    // Apply filters if provided
    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    if (filters?.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    if (filters?.maxPrepTime) {
      query = query.lte('prep_time_minutes', filters.maxPrepTime);
    }

    if (filters?.maxCookTime) {
      query = query.lte('cook_time_minutes', filters.maxCookTime);
    }

    if (filters?.servings) {
      query = query.gte('servings', filters.servings);
    }

    if (filters?.availableIngredients) {
      // Filter recipes that can be made with available ingredients
      // This would require a more complex query or post-processing
      // For now, we'll implement a simple approach
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching recipes:', error);
      return { data: null, error: error.message };
    }

    // Transform the data to match our Recipe interface
    const transformedData: Recipe[] = (data || []).map(recipe => ({
      id: recipe.id,
      household_id: recipe.household_id,
      title: recipe.title,
      description: recipe.description,
      category: recipe.category,
      prep_time_minutes: recipe.prep_time_minutes,
      cook_time_minutes: recipe.cook_time_minutes,
      servings: recipe.servings,
      image_url: recipe.image_url,
      created_at: recipe.created_at,
      updated_at: recipe.updated_at,
      ingredients: recipe.recipe_ingredients?.map(ing => ({
        id: ing.id,
        ingredient_id: ing.ingredient_id,
        amount: ing.amount,
        unit: ing.unit,
        ingredient_name: ing.ingredient?.name || 'Unknown',
        category: ing.ingredient?.category || 'Other'
      })) || [],
      steps: recipe.recipe_steps?.map(step => ({
        id: step.id,
        step_number: step.step_number,
        instruction: step.instruction
      })).sort((a, b) => a.step_number - b.step_number) || []
    }));

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error fetching recipes:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Create a new recipe
export async function createRecipe(recipe: CreateRecipeRequest): Promise<RecipeResponse> {
  try {
    // Start a transaction-like operation
    const { data: recipeData, error: recipeError } = await supabase
      .from('recipes')
      .insert({
        household_id: recipe.household_id,
        title: recipe.title,
        description: recipe.description,
        category: recipe.category,
        prep_time_minutes: recipe.prep_time_minutes,
        cook_time_minutes: recipe.cook_time_minutes,
        servings: recipe.servings,
        image_url: recipe.image_url,
      })
      .select()
      .single();

    if (recipeError) {
      console.error('Error creating recipe:', recipeError);
      return { data: null, error: recipeError.message };
    }

    // Insert ingredients
    if (recipe.ingredients && recipe.ingredients.length > 0) {
      const ingredientInserts = recipe.ingredients.map(ing => ({
        recipe_id: recipeData.id,
        ingredient_id: ing.ingredient_id,
        amount: ing.amount,
        unit: ing.unit,
      }));

      const { error: ingredientsError } = await supabase
        .from('recipe_ingredients')
        .insert(ingredientInserts);

      if (ingredientsError) {
        console.error('Error creating recipe ingredients:', ingredientsError);
        // Clean up the recipe if ingredients fail
        await supabase.from('recipes').delete().eq('id', recipeData.id);
        return { data: null, error: ingredientsError.message };
      }
    }

    // Insert steps
    if (recipe.steps && recipe.steps.length > 0) {
      const stepInserts = recipe.steps.map((step, index) => ({
        recipe_id: recipeData.id,
        step_number: index + 1,
        instruction: step,
      }));

      const { error: stepsError } = await supabase
        .from('recipe_steps')
        .insert(stepInserts);

      if (stepsError) {
        console.error('Error creating recipe steps:', stepsError);
        // Clean up the recipe if steps fail
        await supabase.from('recipes').delete().eq('id', recipeData.id);
        return { data: null, error: stepsError.message };
      }
    }

    // Fetch the complete recipe with all relations
    const { data: completeRecipe, error: fetchError } = await supabase
      .from('recipes')
      .select(`
        *,
        recipe_ingredients (
          id,
          ingredient_id,
          amount,
          unit,
          ingredient:ingredient_master (
            name,
            category
          )
        ),
        recipe_steps (
          id,
          step_number,
          instruction
        )
      `)
      .eq('id', recipeData.id)
      .single();

    if (fetchError) {
      console.error('Error fetching complete recipe:', fetchError);
      return { data: null, error: fetchError.message };
    }

    const transformedData: Recipe = {
      id: completeRecipe.id,
      household_id: completeRecipe.household_id,
      title: completeRecipe.title,
      description: completeRecipe.description,
      category: completeRecipe.category,
      prep_time_minutes: completeRecipe.prep_time_minutes,
      cook_time_minutes: completeRecipe.cook_time_minutes,
      servings: completeRecipe.servings,
      image_url: completeRecipe.image_url,
      created_at: completeRecipe.created_at,
      updated_at: completeRecipe.updated_at,
      ingredients: completeRecipe.recipe_ingredients?.map(ing => ({
        id: ing.id,
        ingredient_id: ing.ingredient_id,
        amount: ing.amount,
        unit: ing.unit,
        ingredient_name: ing.ingredient?.name || 'Unknown',
        category: ing.ingredient?.category || 'Other'
      })) || [],
      steps: completeRecipe.recipe_steps?.map(step => ({
        id: step.id,
        step_number: step.step_number,
        instruction: step.instruction
      })).sort((a, b) => a.step_number - b.step_number) || []
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error creating recipe:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Update an existing recipe
export async function updateRecipe(recipe: UpdateRecipeRequest): Promise<RecipeResponse> {
  try {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    // Only include fields that are provided
    if (recipe.title !== undefined) updateData.title = recipe.title;
    if (recipe.description !== undefined) updateData.description = recipe.description;
    if (recipe.category !== undefined) updateData.category = recipe.category;
    if (recipe.prep_time_minutes !== undefined) updateData.prep_time_minutes = recipe.prep_time_minutes;
    if (recipe.cook_time_minutes !== undefined) updateData.cook_time_minutes = recipe.cook_time_minutes;
    if (recipe.servings !== undefined) updateData.servings = recipe.servings;
    if (recipe.image_url !== undefined) updateData.image_url = recipe.image_url;

    const { data, error } = await supabase
      .from('recipes')
      .update(updateData)
      .eq('id', recipe.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating recipe:', error);
      return { data: null, error: error.message };
    }

    // Update ingredients if provided
    if (recipe.ingredients) {
      // Delete existing ingredients
      await supabase.from('recipe_ingredients').delete().eq('recipe_id', recipe.id);
      
      // Insert new ingredients
      if (recipe.ingredients.length > 0) {
        const ingredientInserts = recipe.ingredients.map(ing => ({
          recipe_id: recipe.id,
          ingredient_id: ing.ingredient_id,
          amount: ing.amount,
          unit: ing.unit,
        }));

        const { error: ingredientsError } = await supabase
          .from('recipe_ingredients')
          .insert(ingredientInserts);

        if (ingredientsError) {
          console.error('Error updating recipe ingredients:', ingredientsError);
          return { data: null, error: ingredientsError.message };
        }
      }
    }

    // Update steps if provided
    if (recipe.steps) {
      // Delete existing steps
      await supabase.from('recipe_steps').delete().eq('recipe_id', recipe.id);
      
      // Insert new steps
      if (recipe.steps.length > 0) {
        const stepInserts = recipe.steps.map((step, index) => ({
          recipe_id: recipe.id,
          step_number: index + 1,
          instruction: step,
        }));

        const { error: stepsError } = await supabase
          .from('recipe_steps')
          .insert(stepInserts);

        if (stepsError) {
          console.error('Error updating recipe steps:', stepsError);
          return { data: null, error: stepsError.message };
        }
      }
    }

    // Fetch the complete updated recipe
    const { data: completeRecipe, error: fetchError } = await supabase
      .from('recipes')
      .select(`
        *,
        recipe_ingredients (
          id,
          ingredient_id,
          amount,
          unit,
          ingredient:ingredient_master (
            name,
            category
          )
        ),
        recipe_steps (
          id,
          step_number,
          instruction
        )
      `)
      .eq('id', recipe.id)
      .single();

    if (fetchError) {
      console.error('Error fetching updated recipe:', fetchError);
      return { data: null, error: fetchError.message };
    }

    const transformedData: Recipe = {
      id: completeRecipe.id,
      household_id: completeRecipe.household_id,
      title: completeRecipe.title,
      description: completeRecipe.description,
      category: completeRecipe.category,
      prep_time_minutes: completeRecipe.prep_time_minutes,
      cook_time_minutes: completeRecipe.cook_time_minutes,
      servings: completeRecipe.servings,
      image_url: completeRecipe.image_url,
      created_at: completeRecipe.created_at,
      updated_at: completeRecipe.updated_at,
      ingredients: completeRecipe.recipe_ingredients?.map(ing => ({
        id: ing.id,
        ingredient_id: ing.ingredient_id,
        amount: ing.amount,
        unit: ing.unit,
        ingredient_name: ing.ingredient?.name || 'Unknown',
        category: ing.ingredient?.category || 'Other'
      })) || [],
      steps: completeRecipe.recipe_steps?.map(step => ({
        id: step.id,
        step_number: step.step_number,
        instruction: step.instruction
      })).sort((a, b) => a.step_number - b.step_number) || []
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error updating recipe:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Delete a recipe
export async function deleteRecipe(recipeId: string): Promise<RecipeResponse> {
  try {
    // First, get the recipe to return it in the response
    const { data: existingRecipe, error: fetchError } = await supabase
      .from('recipes')
      .select(`
        *,
        recipe_ingredients (
          id,
          ingredient_id,
          amount,
          unit,
          ingredient:ingredient_master (
            name,
            category
          )
        ),
        recipe_steps (
          id,
          step_number,
          instruction
        )
      `)
      .eq('id', recipeId)
      .single();

    if (fetchError) {
      console.error('Error fetching recipe for deletion:', fetchError);
      return { data: null, error: fetchError.message };
    }

    // Delete related records first (due to foreign key constraints)
    await supabase.from('recipe_ingredients').delete().eq('recipe_id', recipeId);
    await supabase.from('recipe_steps').delete().eq('recipe_id', recipeId);

    // Then delete the recipe
    const { error } = await supabase
      .from('recipes')
      .delete()
      .eq('id', recipeId);

    if (error) {
      console.error('Error deleting recipe:', error);
      return { data: null, error: error.message };
    }

    const transformedData: Recipe = {
      id: existingRecipe.id,
      household_id: existingRecipe.household_id,
      title: existingRecipe.title,
      description: existingRecipe.description,
      category: existingRecipe.category,
      prep_time_minutes: existingRecipe.prep_time_minutes,
      cook_time_minutes: existingRecipe.cook_time_minutes,
      servings: existingRecipe.servings,
      image_url: existingRecipe.image_url,
      created_at: existingRecipe.created_at,
      updated_at: existingRecipe.updated_at,
      ingredients: existingRecipe.recipe_ingredients?.map(ing => ({
        id: ing.id,
        ingredient_id: ing.ingredient_id,
        amount: ing.amount,
        unit: ing.unit,
        ingredient_name: ing.ingredient?.name || 'Unknown',
        category: ing.ingredient?.category || 'Other'
      })) || [],
      steps: existingRecipe.recipe_steps?.map(step => ({
        id: step.id,
        step_number: step.step_number,
        instruction: step.instruction
      })).sort((a, b) => a.step_number - b.step_number) || []
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error deleting recipe:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}

// Utility function to get a single recipe
export async function getRecipe(recipeId: string): Promise<RecipeResponse> {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select(`
        *,
        recipe_ingredients (
          id,
          ingredient_id,
          amount,
          unit,
          ingredient:ingredient_master (
            name,
            category
          )
        ),
        recipe_steps (
          id,
          step_number,
          instruction
        )
      `)
      .eq('id', recipeId)
      .single();

    if (error) {
      console.error('Error fetching recipe:', error);
      return { data: null, error: error.message };
    }

    const transformedData: Recipe = {
      id: data.id,
      household_id: data.household_id,
      title: data.title,
      description: data.description,
      category: data.category,
      prep_time_minutes: data.prep_time_minutes,
      cook_time_minutes: data.cook_time_minutes,
      servings: data.servings,
      image_url: data.image_url,
      created_at: data.created_at,
      updated_at: data.updated_at,
      ingredients: data.recipe_ingredients?.map(ing => ({
        id: ing.id,
        ingredient_id: ing.ingredient_id,
        amount: ing.amount,
        unit: ing.unit,
        ingredient_name: ing.ingredient?.name || 'Unknown',
        category: ing.ingredient?.category || 'Other'
      })) || [],
      steps: data.recipe_steps?.map(step => ({
        id: step.id,
        step_number: step.step_number,
        instruction: step.instruction
      })).sort((a, b) => a.step_number - b.step_number) || []
    };

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Unexpected error fetching recipe:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'An unexpected error occurred' 
    };
  }
}
