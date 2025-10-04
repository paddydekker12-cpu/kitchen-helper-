'use client';

import { RecipeResponse } from '@/lib/validation/recipes';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Users, ChefHat, CheckCircle } from 'lucide-react';

interface RecipeCardGridProps {
  recipes: (RecipeResponse & { cookabilityScore?: number })[];
  onRecipeSelect?: (recipe: RecipeResponse) => void;
  onCookRecipe?: (recipeId: string) => void;
}

export function RecipeCardGrid({ recipes, onRecipeSelect, onCookRecipe }: RecipeCardGridProps) {
  const getCookabilityColor = (score?: number) => {
    if (!score) return 'bg-gray-100 text-gray-800';
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    if (score >= 40) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  const getCookabilityText = (score?: number) => {
    if (!score) return 'Unknown';
    if (score >= 80) return 'Ready to cook';
    if (score >= 60) return 'Mostly ready';
    if (score >= 40) return 'Partially ready';
    return 'Need ingredients';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {recipes.map((recipe) => (
        <Card key={recipe.id} className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg line-clamp-2">{recipe.title}</CardTitle>
                <CardDescription className="mt-2 line-clamp-2">
                  {recipe.description}
                </CardDescription>
              </div>
              {recipe.cookabilityScore !== undefined && (
                <Badge className={getCookabilityColor(recipe.cookabilityScore)}>
                  {recipe.cookabilityScore}%
                </Badge>
              )}
            </div>
          </CardHeader>

          <CardContent>
            {/* Recipe Meta */}
            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>30m</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{recipe.servings} servings</span>
              </div>
            </div>

            {/* Ingredients Preview */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Ingredients ({recipe.ingredients.length})</h4>
              <div className="space-y-1">
                {recipe.ingredients.slice(0, 3).map((ingredient, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm">
                    <div className="flex items-center space-x-1">
                      {ingredient.ingredient ? (
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      ) : (
                        <div className="w-3 h-3 rounded-full border border-gray-300" />
                      )}
                      <span className="text-gray-600">
                        {ingredient.requiredQuantity} {ingredient.unit}
                      </span>
                    </div>
                    <span className="text-gray-800">
                      {ingredient.freeText || ingredient.ingredient?.name}
                    </span>
                    {ingredient.optional && (
                      <Badge variant="outline" className="text-xs">Optional</Badge>
                    )}
                  </div>
                ))}
                {recipe.ingredients.length > 3 && (
                  <div className="text-sm text-gray-500">
                    +{recipe.ingredients.length - 3} more ingredients
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            {recipe.tags.length > 0 && (
              <div className="mt-4">
                <div className="flex flex-wrap gap-1">
                  {recipe.tags.slice(0, 3).map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {recipe.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{recipe.tags.length - 3}
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex space-x-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onRecipeSelect?.(recipe)}
            >
              View Recipe
            </Button>
            {recipe.cookabilityScore !== undefined && recipe.cookabilityScore >= 60 && (
              <Button
                className="flex-1"
                onClick={() => onCookRecipe?.(recipe.id)}
              >
                <ChefHat className="w-4 h-4 mr-2" />
                Cook
              </Button>
            )}
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
