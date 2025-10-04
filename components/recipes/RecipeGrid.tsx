'use client';

import { useState } from 'react';
import { RecipeResponse } from '@/lib/validation/recipes';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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

interface RecipeGridProps {
  recipes: RecipeResponse[];
  onSelectRecipe: (recipe: RecipeResponse) => void;
  onCookRecipe: (recipe: RecipeResponse) => void;
  onEditRecipe: (recipe: RecipeResponse) => void;
  onDeleteRecipe: (recipe: RecipeResponse) => void;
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
  const getCookabilityScore = (recipe: RecipeResponse): number => {
    // This would be calculated based on pantry availability
    // For now, return a random score for demonstration
    return Math.floor(Math.random() * 100);
  };

  const getCookabilityColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getCookabilityText = (score: number) => {
    if (score >= 80) return 'Ready to cook';
    if (score >= 60) return 'Mostly ready';
    return 'Need ingredients';
  };

  return (
    <div className="space-y-6">
      {/* Header with search and filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search recipes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full sm:w-64"
            />
          </div>
          
          <Select value={tagFilter} onValueChange={setTagFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Filter by tag" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tags</SelectItem>
              {allTags.map(tag => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-32">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="cookTime">Cook Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Recipe Grid */}
      {loading ? (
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
      ) : filteredRecipes.length === 0 ? (
        <div className="text-center py-12">
          <ChefHat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No recipes found</h3>
          <p className="text-gray-500">
            {searchTerm || tagFilter !== 'all' 
              ? 'Try adjusting your search or filters' 
              : 'Create your first recipe to get started!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map((recipe) => {
            const cookabilityScore = getCookabilityScore(recipe);
            const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);
            
            return (
              <Card key={recipe.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-2 mb-1">
                        {recipe.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {recipe.description}
                      </CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onSelectRecipe(recipe)}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEditRecipe(recipe)}>
                          Edit Recipe
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onDeleteRecipe(recipe)}
                          className="text-red-600"
                        >
                          Delete Recipe
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  {/* Recipe metadata */}
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{recipe.servings} servings</span>
                    </div>
                    {totalTime > 0 && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{totalTime} min</span>
                      </div>
                    )}
                  </div>

                  {/* Cookability score */}
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getCookabilityColor(cookabilityScore)}`}>
                    <Star className="h-4 w-4" />
                    <span>{cookabilityScore}% - {getCookabilityText(cookabilityScore)}</span>
                  </div>

                  {/* Tags */}
                  {recipe.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {recipe.tags.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {recipe.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{recipe.tags.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Recipe source indicator */}
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    {recipe.isPublic ? (
                      <>
                        <Globe className="h-3 w-3" />
                        <span>Public Recipe</span>
                      </>
                    ) : (
                      <>
                        <Home className="h-3 w-3" />
                        <span>Household Recipe</span>
                      </>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="pt-3">
                  <div className="flex gap-2 w-full">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => onSelectRecipe(recipe)}
                    >
                      View
                    </Button>
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => onCookRecipe(recipe)}
                      disabled={cookabilityScore < 60}
                    >
                      Cook
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Summary */}
      {!loading && filteredRecipes.length > 0 && (
        <div className="text-sm text-gray-500">
          Showing {filteredRecipes.length} of {recipes.length} recipes
        </div>
      )}
    </div>
  );
}
