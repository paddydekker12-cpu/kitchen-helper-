'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Clock, 
  Users, 
  Star,
  Globe,
  Home,
  MoreHorizontal,
  ChefHat
} from 'lucide-react';
import { type Recipe } from '@/lib/api/recipes';

interface RecipeCardProps {
  recipe: Recipe;
  cookabilityScore?: number;
  onSelect: (recipe: Recipe) => void;
  onCook: (recipe: Recipe) => void;
  onEdit: (recipe: Recipe) => void;
  onDelete: (recipe: Recipe) => void;
}

export function RecipeCard({ 
  recipe, 
  cookabilityScore = 0,
  onSelect, 
  onCook, 
  onEdit, 
  onDelete 
}: RecipeCardProps) {
  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);
  
  const getCookabilityColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getCookabilityText = (score: number) => {
    if (score >= 80) return 'Ready to cook';
    if (score >= 60) return 'Mostly ready';
    return 'Need ingredients';
  };

  const canCook = cookabilityScore >= 60;

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg line-clamp-2 mb-1 group-hover:text-blue-600 transition-colors">
              {recipe.title}
            </CardTitle>
            <CardDescription className="line-clamp-2">
              {recipe.description}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onSelect(recipe)}>
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(recipe)}>
                Edit Recipe
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(recipe)}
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
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getCookabilityColor(cookabilityScore)}`}>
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
            onClick={() => onSelect(recipe)}
          >
            View
          </Button>
          <Button 
            size="sm" 
            className="flex-1"
            onClick={() => onCook(recipe)}
            disabled={!canCook}
          >
            <ChefHat className="h-4 w-4 mr-1" />
            Cook
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
