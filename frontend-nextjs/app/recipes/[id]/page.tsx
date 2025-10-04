'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import { sampleRecipes, samplePantryItems } from '@/lib/data';
import { Clock, Users, ChefHat, ShoppingCart, Check, Plus } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface RecipePageProps {
  params: {
    id: string;
  };
}

export default function RecipePage({ params }: RecipePageProps) {
  const recipe = sampleRecipes.find(r => r.id === params.id);
  
  if (!recipe) {
    notFound();
  }

  const [missingIngredients, setMissingIngredients] = useState<string[]>([]);

  // Find missing ingredients
  const missingIngs = recipe.ingredients.filter(ing => !ing.inPantry);
  const missingIngNames = missingIngs.map(ing => ing.name);

  const handleAddToShoppingList = () => {
    setMissingIngredients(missingIngNames);
    // TODO: Add to actual shopping list
  };

  return (
    <div className="min-h-screen">
      <Header currentPage="recipes" />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link 
          href="/recipes"
          className="inline-flex items-center space-x-2 text-dark-300 hover:text-white mb-6 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Back to Recipes</span>
        </Link>

        {/* Recipe Hero */}
        <div className="mb-8">
          <div className="relative aspect-video overflow-hidden rounded-2xl mb-6">
            <img
              src={recipe.imageUrl}
              alt={recipe.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-900/60 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {recipe.title}
              </h1>
              <p className="text-dark-200 text-lg">
                {recipe.description}
              </p>
            </div>
          </div>

          {/* Recipe Meta */}
          <div className="flex flex-wrap items-center gap-6 text-dark-300">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>{recipe.prepTime + recipe.cookTime} minutes total</span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>{recipe.servings} servings</span>
            </div>
            <div className="flex items-center space-x-2">
              <ChefHat className="w-4 h-4" />
              <span>{recipe.prepTime}m prep, {recipe.cookTime}m cook</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Ingredients */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <h2 className="text-xl font-semibold text-white mb-4">Ingredients</h2>
              
              <div className="space-y-3 mb-6">
                {recipe.ingredients.map((ingredient, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      ingredient.inPantry 
                        ? 'bg-brand-green border-brand-green' 
                        : 'border-dark-500'
                    }`}>
                      {ingredient.inPantry && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div className="flex-1">
                      <span className={`font-medium ${
                        ingredient.inPantry ? 'text-white' : 'text-dark-400'
                      }`}>
                        {ingredient.amount} {ingredient.unit} {ingredient.name}
                      </span>
                      {ingredient.inPantry && (
                        <span className="text-brand-green text-sm ml-2">✓ In pantry</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {missingIngs.length > 0 && (
                <div className="pt-4 border-t border-dark-700">
                  <p className="text-dark-400 text-sm mb-3">
                    {missingIngs.length} ingredients missing from pantry
                  </p>
                  <button
                    onClick={handleAddToShoppingList}
                    className="w-full btn-primary flex items-center justify-center space-x-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add Missing to Shopping List</span>
                  </button>
                </div>
              )}

              {missingIngredients.length > 0 && (
                <div className="mt-4 p-3 bg-brand-green/20 rounded-lg">
                  <p className="text-brand-green text-sm font-medium">
                    ✓ Added to shopping list!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Instructions */}
          <div className="lg:col-span-2">
            <div className="card">
              <h2 className="text-xl font-semibold text-white mb-6">Instructions</h2>
              
              <div className="space-y-6">
                {recipe.steps.map((step, index) => (
                  <div key={index} className="flex space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-brand-green rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-dark-200 leading-relaxed">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pantry Items Used */}
            <div className="card mt-6">
              <h3 className="text-lg font-semibold text-white mb-4">Pantry Items Used</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recipe.pantryItemsUsed.map(itemId => {
                  const pantryItem = samplePantryItems.find(item => item.id === itemId);
                  if (!pantryItem) return null;
                  
                  return (
                    <div key={itemId} className="flex items-center space-x-3 p-3 bg-dark-700 rounded-lg">
                      {pantryItem.imageUrl && (
                        <img 
                          src={pantryItem.imageUrl} 
                          alt={pantryItem.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium text-white">{pantryItem.name}</p>
                        <p className="text-dark-400 text-sm">
                          {pantryItem.quantity} {pantryItem.unit}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
