'use client';

import { useState, useEffect } from 'react';
import { RecipeResponse } from '@/lib/validation/recipes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  CheckCircle, 
  AlertCircle,
  ChefHat,
  Users,
  Clock
} from 'lucide-react';

interface BuildListWizardProps {
  recipes: RecipeResponse[];
  onGenerateList: (data: {
    recipeIds: string[];
    servings: Record<string, number>;
    listName: string;
    mergeDuplicates: boolean;
    normalizeUnits: boolean;
  }) => void;
  loading?: boolean;
}

interface SelectedRecipe {
  recipe: RecipeResponse;
  servings: number;
  selected: boolean;
}

export function BuildListWizard({ recipes, onGenerateList, loading = false }: BuildListWizardProps) {
  const [selectedRecipes, setSelectedRecipes] = useState<SelectedRecipe[]>([]);
  const [listName, setListName] = useState('');
  const [mergeDuplicates, setMergeDuplicates] = useState(true);
  const [normalizeUnits, setNormalizeUnits] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  // Initialize selected recipes
  useEffect(() => {
    setSelectedRecipes(
      recipes.map(recipe => ({
        recipe,
        servings: recipe.servings,
        selected: false,
      }))
    );
  }, [recipes]);

  const handleRecipeToggle = (recipeId: string) => {
    setSelectedRecipes(prev => 
      prev.map(item => 
        item.recipe.id === recipeId 
          ? { ...item, selected: !item.selected }
          : item
      )
    );
  };

  const handleServingsChange = (recipeId: string, servings: number) => {
    if (servings < 1) return;
    setSelectedRecipes(prev => 
      prev.map(item => 
        item.recipe.id === recipeId 
          ? { ...item, servings }
          : item
      )
    );
  };

  const selectedCount = selectedRecipes.filter(item => item.selected).length;
  const selectedRecipesData = selectedRecipes.filter(item => item.selected);

  const handleGenerateList = () => {
    const recipeIds = selectedRecipesData.map(item => item.recipe.id);
    const servings = selectedRecipesData.reduce((acc, item) => {
      acc[item.recipe.id] = item.servings;
      return acc;
    }, {} as Record<string, number>);

    onGenerateList({
      recipeIds,
      servings,
      listName: listName || `Shopping List - ${new Date().toLocaleDateString()}`,
      mergeDuplicates,
      normalizeUnits,
    });
  };

  // Calculate estimated total items (mock calculation)
  const estimatedItems = selectedRecipesData.reduce((total, item) => {
    return total + (item.recipe.ingredients?.length || 0);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Build Shopping List</h2>
        <p className="text-gray-600">
          Select recipes to generate a shopping list based on your pantry inventory
        </p>
      </div>

      {/* Recipe Selection */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Select Recipes</h3>
          <Badge variant="outline">
            {selectedCount} selected
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {selectedRecipes.map(({ recipe, servings, selected }) => (
            <Card key={recipe.id} className={`cursor-pointer transition-all ${
              selected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-md'
            }`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Checkbox
                        checked={selected}
                        onCheckedChange={() => handleRecipeToggle(recipe.id)}
                        className="mt-1"
                      />
                      <CardTitle className="text-lg">{recipe.title}</CardTitle>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {recipe.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {/* Recipe metadata */}
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{recipe.servings} servings</span>
                  </div>
                  {(recipe.prepTime || recipe.cookTime) && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{(recipe.prepTime || 0) + (recipe.cookTime || 0)} min</span>
                    </div>
                  )}
                </div>

                {/* Servings selector */}
                {selected && (
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`servings-${recipe.id}`} className="text-sm">
                      Servings:
                    </Label>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleServingsChange(recipe.id, servings - 1)}
                        disabled={servings <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <Input
                        id={`servings-${recipe.id}`}
                        type="number"
                        min="1"
                        value={servings}
                        onChange={(e) => handleServingsChange(recipe.id, parseInt(e.target.value) || 1)}
                        className="w-16 text-center"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleServingsChange(recipe.id, servings + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* Tags */}
                {recipe.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {recipe.tags.slice(0, 3).map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* List Configuration */}
      {selectedCount > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              List Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="listName">List Name</Label>
              <Input
                id="listName"
                value={listName}
                onChange={(e) => setListName(e.target.value)}
                placeholder="Enter a name for your shopping list"
                className="mt-1"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="mergeDuplicates"
                  checked={mergeDuplicates}
                  onCheckedChange={(checked) => setMergeDuplicates(checked as boolean)}
                />
                <Label htmlFor="mergeDuplicates">
                  Merge duplicate ingredients
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="normalizeUnits"
                  checked={normalizeUnits}
                  onCheckedChange={(checked) => setNormalizeUnits(checked as boolean)}
                />
                <Label htmlFor="normalizeUnits">
                  Normalize units (e.g., convert 1000ml to 1L)
                </Label>
              </div>
            </div>

            {/* Preview */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium mb-2">Preview</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div>• {selectedCount} recipes selected</div>
                <div>• ~{estimatedItems} ingredients to check</div>
                <div>• List will be generated based on pantry gaps</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-center gap-4">
        <Button
          variant="outline"
          onClick={() => setShowPreview(true)}
          disabled={selectedCount === 0}
        >
          Preview List
        </Button>
        <Button
          onClick={handleGenerateList}
          disabled={selectedCount === 0 || loading}
          className="min-w-32"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Generating...
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4 mr-2" />
              Generate List
            </>
          )}
        </Button>
      </div>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Shopping List Preview</DialogTitle>
            <DialogDescription>
              This is a preview of what your shopping list will contain
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedRecipesData.map(({ recipe, servings }) => (
              <div key={recipe.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{recipe.title}</h4>
                  <Badge variant="outline">{servings} servings</Badge>
                </div>
                <div className="text-sm text-gray-600">
                  {recipe.ingredients?.length || 0} ingredients
                </div>
              </div>
            ))}
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-blue-800">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">Note</span>
              </div>
              <p className="text-blue-700 text-sm mt-1">
                The actual shopping list will only include ingredients you don't have enough of in your pantry.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Close
            </Button>
            <Button onClick={handleGenerateList} disabled={loading}>
              Generate List
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
