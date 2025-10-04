'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RecipeGrid } from '@/components/recipes/RecipeGrid';
import { RecipeEditor } from '@/components/recipes/RecipeEditor';
import { useRecipes, type Recipe } from '@/lib/api/recipes';
import { Plus, Search } from 'lucide-react';

// Mock household ID - in real app, this would come from auth context
const MOCK_HOUSEHOLD_ID = 'household_123';

export default function RecipesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [isPublicFilter, setIsPublicFilter] = useState<boolean | undefined>(undefined);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  // Build query object
  const query = {
    householdId: MOCK_HOUSEHOLD_ID,
    search: searchTerm || undefined,
    tags: tagFilter === 'all' ? undefined : [tagFilter],
    isPublic: isPublicFilter,
    includeIngredients: true,
    limit: 20,
    offset: 0,
  };

  const { data, isLoading, error } = useRecipes(query);

  const handleAddRecipe = () => {
    setEditingRecipe(null);
    setIsEditorOpen(true);
  };

  const handleEditRecipe = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setIsEditorOpen(true);
  };

  const handleDeleteRecipe = (recipe: Recipe) => {
    // This would be handled by the RecipeGrid component
    console.log('Delete recipe:', recipe);
  };

  const handleCookRecipe = (recipe: Recipe) => {
    // This would trigger the cook flow
    console.log('Cook recipe:', recipe);
  };

  const handleEditorClose = () => {
    setIsEditorOpen(false);
    setEditingRecipe(null);
  };

  // Get unique tags for filter
  const allTags = Array.from(new Set(data?.recipes.flatMap(recipe => recipe.tags) || []));

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Recipes</h1>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Recipes</h1>
          <p className="text-gray-600 mt-1">
            Discover and manage your favorite recipes
          </p>
        </div>
        <Button onClick={handleAddRecipe} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Add Recipe
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search recipes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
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

        <Select 
          value={isPublicFilter === undefined ? 'all' : isPublicFilter ? 'public' : 'private'} 
          onValueChange={(value) => {
            if (value === 'all') setIsPublicFilter(undefined);
            else if (value === 'public') setIsPublicFilter(true);
            else setIsPublicFilter(false);
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Visibility" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Recipes</SelectItem>
            <SelectItem value="public">Public Only</SelectItem>
            <SelectItem value="private">Private Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Recipe Grid */}
      <RecipeGrid
        recipes={data?.recipes || []}
        onSelectRecipe={handleEditRecipe}
        onCookRecipe={handleCookRecipe}
        onEditRecipe={handleEditRecipe}
        onDeleteRecipe={handleDeleteRecipe}
        loading={isLoading}
      />

      {/* Recipe Editor */}
      <RecipeEditor
        isOpen={isEditorOpen}
        onClose={handleEditorClose}
        recipe={editingRecipe}
        householdId={MOCK_HOUSEHOLD_ID}
      />
    </div>
  );
}
