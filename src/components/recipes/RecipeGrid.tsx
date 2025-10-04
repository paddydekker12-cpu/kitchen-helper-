'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search, 
  Clock, 
  Users, 
  ChefHat, 
  MoreHorizontal, 
  Star,
  Globe,
  Home
} from 'lucide-react';
import { type Recipe } from '@/lib/api/recipes';
import { RecipeCard } from './RecipeCard';

interface RecipeGridProps {
  recipes: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  onCookRecipe: (recipe: Recipe) => void;
  onEditRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (recipe: Recipe) => void;
  loading?: boolean;
}

export function RecipeGrid({ 
  recipes, 
  onSelectRecipe, 
  onCookRecipe, 
  onEditRecipe, 
  onDeleteRecipe, 
  loading = false 
}: RecipeGridProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');

  // Filter and sort recipes
  const filteredRecipes = recipes
    .filter(recipe => {
      const matchesSearch = recipe.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           recipe.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           recipe.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesTag = tagFilter === 'all' || recipe.tags.includes(tagFilter);
      return matchesSearch && matchesTag;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'cookTime':
          return (a.cookTime || 0) - (b.cookTime || 0);
        default:
          return 0;
      }
    });

  // Get unique tags for filter
  const allTags = Array.from(new Set(recipes.flatMap(recipe => recipe.tags)));

  // Calculate cookability score (mock for now)
  const getCookabilityScore = (recipe: Recipe): number => {
    // This would be calculated based on pantry availability
    // For now, return a random score for demonstration
    return Math.floor(Math.random() * 100);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-5/6"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (filteredRecipes.length === 0) {
    return (
      <div className="text-center py-12">
        <ChefHat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No recipes found</h3>
        <p className="text-gray-500">
          {searchTerm || tagFilter !== 'all' 
            ? 'Try adjusting your search or filters' 
            : 'Create your first recipe to get started!'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Recipe Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecipes.map((recipe) => {
          const cookabilityScore = getCookabilityScore(recipe);
          
          return (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              cookabilityScore={cookabilityScore}
              onSelect={onSelectRecipe}
              onCook={onCookRecipe}
              onEdit={onEditRecipe}
              onDelete={onDeleteRecipe}
            />
          );
        })}
      </div>

      {/* Summary */}
      <div className="text-sm text-gray-500">
        Showing {filteredRecipes.length} of {recipes.length} recipes
      </div>
    </div>
  );
}
