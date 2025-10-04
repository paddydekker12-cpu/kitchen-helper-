'use client';

import { Recipe } from '@/lib/data';
import Link from 'next/link';
import { Clock, Users, ChefHat } from 'lucide-react';

interface RecipeRailProps {
  recipes: Recipe[];
  title?: string;
  showMatchCount?: boolean;
}

export default function RecipeRail({ 
  recipes, 
  title = "Suggested Recipes",
  showMatchCount = true 
}: RecipeRailProps) {
  if (recipes.length === 0) {
    return (
      <div className="card">
        <h2 className="text-lg font-semibold text-white mb-4">{title}</h2>
        <div className="text-center py-8">
          <ChefHat className="w-12 h-12 text-dark-600 mx-auto mb-3" />
          <p className="text-dark-400">No recipes available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <Link 
          href="/recipes"
          className="text-brand-green hover:text-green-400 text-sm font-medium transition-colors"
        >
          View All
        </Link>
      </div>

      <div className="flex space-x-4 overflow-x-auto pb-4 -mx-6 px-6">
        {recipes.map((recipe) => (
          <Link
            key={recipe.id}
            href={`/recipes/${recipe.id}`}
            className="flex-shrink-0 w-64 group"
          >
            <div className="bg-dark-700 rounded-xl overflow-hidden hover:bg-dark-600 transition-colors">
              {/* Recipe Image */}
              <div className="relative aspect-square overflow-hidden">
                <img
                  src={recipe.imageUrl}
                  alt={recipe.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {showMatchCount && (
                  <div className="absolute top-3 right-3 bg-brand-green text-white text-xs font-medium px-2 py-1 rounded-full">
                    {recipe.pantryItemsUsed.length} pantry items
                  </div>
                )}
              </div>

              {/* Recipe Info */}
              <div className="p-4">
                <h3 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-brand-green transition-colors">
                  {recipe.title}
                </h3>
                <p className="text-dark-400 text-sm mb-3 line-clamp-2">
                  {recipe.description}
                </p>

                {/* Recipe Meta */}
                <div className="flex items-center justify-between text-xs text-dark-500">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{recipe.prepTime + recipe.cookTime}m</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="w-3 h-3" />
                      <span>{recipe.servings}</span>
                    </div>
                  </div>
                  <div className="text-brand-green font-medium">
                    {recipe.ingredients.filter(ing => ing.inPantry).length}/{recipe.ingredients.length} ingredients
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
