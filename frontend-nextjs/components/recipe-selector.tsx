'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Clock, Users, ChefHat, ShoppingCart } from 'lucide-react';
import { useGenerateShoppingList } from '@/lib/data/shoppingList.mutations';
import { TEMP_HOUSEHOLD_ID } from '@/lib/supabase/server';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface Recipe {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  prep_time_minutes?: number;
  cook_time_minutes?: number;
  servings?: number;
  difficulty?: string;
  recipe_ingredients?: Array<{
    id: string;
    required_quantity: number;
    unit: string;
    ingredient?: {
      name: string;
    };
    free_text_name?: string;
  }>;
}

interface RecipeSelectorProps {
  recipes: Recipe[];
  isLoading?: boolean;
}

export function RecipeSelector({ recipes, isLoading }: RecipeSelectorProps) {
  const [selectedRecipes, setSelectedRecipes] = useState<Set<string>>(new Set());
  const generateShoppingList = useGenerateShoppingList();
  const router = useRouter();

  const handleRecipeToggle = (recipeId: string) => {
    const newSelected = new Set(selectedRecipes);
    if (newSelected.has(recipeId)) {
      newSelected.delete(recipeId);
    } else {
      newSelected.add(recipeId);
    }
    setSelectedRecipes(newSelected);
  };

  const handleGenerateShoppingList = async () => {
    if (selectedRecipes.size === 0) {
      toast.error('Please select at least one recipe');
      return;
    }

    try {
      const result = await generateShoppingList.mutateAsync({
        householdId: TEMP_HOUSEHOLD_ID,
        recipeIds: Array.from(selectedRecipes),
        options: {
          includeOptional: false,
          adjustForPantry: true,
        },
      });

      // Navigate to the shopping list
      router.push(`/shopping-list?listId=${result.listId}`);
    } catch (error) {
      console.error('Failed to generate shopping list:', error);
    }
  };

  const selectedCount = selectedRecipes.size;
  const totalIngredients = Array.from(selectedRecipes).reduce((total, recipeId) => {
    const recipe = recipes.find(r => r.id === recipeId);
    return total + (recipe?.recipe_ingredients?.length || 0);
  }, 0);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-dark-700 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-dark-700 rounded w-3/4"></div>
                  <div className="h-3 bg-dark-700 rounded w-1/2"></div>
                  <div className="h-3 bg-dark-700 rounded w-1/4"></div>
                </div>
                <div className="w-4 h-4 bg-dark-700 rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Selection Summary */}
      {selectedCount > 0 && (
        <Card className="bg-brand-green/10 border-brand-green/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <ShoppingCart className="w-5 h-5 text-brand-green" />
                  <span className="text-white font-medium">
                    {selectedCount} recipe{selectedCount !== 1 ? 's' : ''} selected
                  </span>
                </div>
                <Badge variant="secondary" className="bg-brand-green/20 text-brand-green">
                  ~{totalIngredients} ingredients
                </Badge>
              </div>
              <Button
                onClick={handleGenerateShoppingList}
                disabled={generateShoppingList.isPending}
                className="bg-brand-green hover:bg-brand-green/90 text-white"
              >
                {generateShoppingList.isPending ? 'Generating...' : 'Generate Shopping List'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recipe List */}
      <div className="space-y-4">
        {recipes.map((recipe) => {
          const totalTime = (recipe.prep_time_minutes || 0) + (recipe.cook_time_minutes || 0);
          const isSelected = selectedRecipes.has(recipe.id);
          const ingredientCount = recipe.recipe_ingredients?.length || 0;

          return (
            <Card
              key={recipe.id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                isSelected
                  ? 'ring-2 ring-brand-green bg-brand-green/5 border-brand-green/30'
                  : 'hover:bg-dark-800/50'
              }`}
              onClick={() => handleRecipeToggle(recipe.id)}
            >
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  {/* Recipe Image */}
                  <div className="relative w-16 h-16 flex-shrink-0">
                    {recipe.image_url ? (
                      <img
                        src={recipe.image_url}
                        alt={recipe.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-full bg-dark-700 rounded-lg flex items-center justify-center">
                        <ChefHat className="w-6 h-6 text-dark-500" />
                      </div>
                    )}
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-brand-green rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    )}
                  </div>

                  {/* Recipe Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-white mb-1 line-clamp-2">
                          {recipe.name}
                        </h3>
                        {recipe.description && (
                          <p className="text-dark-400 text-sm mb-2 line-clamp-2">
                            {recipe.description}
                          </p>
                        )}
                      </div>
                      <Checkbox
                        checked={isSelected}
                        onChange={() => handleRecipeToggle(recipe.id)}
                        className="ml-4"
                      />
                    </div>

                    {/* Recipe Meta */}
                    <div className="flex items-center space-x-4 text-xs text-dark-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{totalTime || 0}m</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span>{recipe.servings || 1} serving{recipe.servings !== 1 ? 's' : ''}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <ChefHat className="w-3 h-3" />
                        <span>{ingredientCount} ingredient{ingredientCount !== 1 ? 's' : ''}</span>
                      </div>
                      {recipe.difficulty && (
                        <Badge variant="outline" className="text-xs">
                          {recipe.difficulty}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {recipes.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <ChefHat className="w-12 h-12 text-dark-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No recipes available</h3>
            <p className="text-dark-400">
              Check back later for new recipe suggestions
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
