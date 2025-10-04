'use client';

import { useState } from 'react';
import { RecipeResponse } from '@/lib/validation/recipes';
import { ShoppingListGenerationResult } from '@/lib/validation/shopping';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ShoppingCart, ChefHat, CheckCircle, AlertTriangle } from 'lucide-react';

interface BuildListWizardProps {
  recipes: RecipeResponse[];
  onGenerateList: (data: {
    recipeIds: string[];
    householdId: string;
    options?: {
      includeOptional: boolean;
      adjustForPantry: boolean;
      listName?: string;
    };
  }) => Promise<ShoppingListGenerationResult>;
  householdId: string;
}

export function BuildListWizard({ recipes, onGenerateList, householdId }: BuildListWizardProps) {
  const [selectedRecipes, setSelectedRecipes] = useState<string[]>([]);
  const [includeOptional, setIncludeOptional] = useState(false);
  const [adjustForPantry, setAdjustForPantry] = useState(true);
  const [listName, setListName] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedList, setGeneratedList] = useState<ShoppingListGenerationResult | null>(null);

  const handleRecipeToggle = (recipeId: string) => {
    setSelectedRecipes(prev =>
      prev.includes(recipeId)
        ? prev.filter(id => id !== recipeId)
        : [...prev, recipeId]
    );
  };

  const handleGenerateList = async () => {
    if (selectedRecipes.length === 0) return;

    setIsGenerating(true);
    try {
      const result = await onGenerateList({
        recipeIds: selectedRecipes,
        householdId,
        options: {
          includeOptional,
          adjustForPantry,
          listName: listName || undefined,
        },
      });
      setGeneratedList(result);
    } catch (error) {
      console.error('Failed to generate shopping list:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const selectedRecipeObjects = recipes.filter(r => selectedRecipes.includes(r.id));

  return (
    <div className="space-y-6">
      {/* Step 1: Select Recipes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <ChefHat className="w-5 h-5" />
            <span>Step 1: Select Recipes</span>
          </CardTitle>
          <CardDescription>
            Choose the recipes you want to cook to generate your shopping list.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recipes.map((recipe) => (
              <div
                key={recipe.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedRecipes.includes(recipe.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleRecipeToggle(recipe.id)}
              >
                <div className="flex items-start space-x-3">
                  <Checkbox
                    checked={selectedRecipes.includes(recipe.id)}
                    onChange={() => handleRecipeToggle(recipe.id)}
                  />
                  <div className="flex-1">
                    <h3 className="font-medium">{recipe.title}</h3>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {recipe.description}
                    </p>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span>{recipe.servings} servings</span>
                      <span>{recipe.ingredients.length} ingredients</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Options */}
      {selectedRecipes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ShoppingCart className="w-5 h-5" />
              <span>Step 2: Configure Options</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="listName">Shopping List Name</Label>
              <Input
                id="listName"
                placeholder="Weekly Groceries"
                value={listName}
                onChange={(e) => setListName(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeOptional"
                  checked={includeOptional}
                  onCheckedChange={setIncludeOptional}
                />
                <Label htmlFor="includeOptional">
                  Include optional ingredients
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="adjustForPantry"
                  checked={adjustForPantry}
                  onCheckedChange={setAdjustForPantry}
                />
                <Label htmlFor="adjustForPantry">
                  Adjust quantities based on pantry stock
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Preview & Generate */}
      {selectedRecipes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Preview & Generate</CardTitle>
            <CardDescription>
              Review your selected recipes and generate the shopping list.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Selected Recipes ({selectedRecipes.length})</h4>
              <div className="flex flex-wrap gap-2">
                {selectedRecipeObjects.map((recipe) => (
                  <Badge key={recipe.id} variant="secondary">
                    {recipe.title}
                  </Badge>
                ))}
              </div>
            </div>

            <Button
              onClick={handleGenerateList}
              disabled={isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Generating List...
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Generate Shopping List
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Generated List */}
      {generatedList && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Shopping List Generated</span>
            </CardTitle>
            <CardDescription>
              Your shopping list "{generatedList.name}" has been created with {generatedList.items.length} items.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {generatedList.summary.totalItems}
                  </div>
                  <div className="text-sm text-gray-600">Total Items</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {generatedList.summary.recipesIncluded.length}
                  </div>
                  <div className="text-sm text-gray-600">Recipes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {generatedList.items.filter(item => item.shortage && item.shortage > 0).length}
                  </div>
                  <div className="text-sm text-gray-600">Shortages</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {generatedList.items.filter(item => item.pantryQuantity && item.pantryQuantity > 0).length}
                  </div>
                  <div className="text-sm text-gray-600">In Pantry</div>
                </div>
              </div>

              {/* Items Preview */}
              <div>
                <h4 className="font-medium mb-2">Shopping List Items</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {generatedList.items.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">
                          {item.freeText || item.ingredient?.name}
                        </span>
                        <Badge variant="outline">
                          {item.requiredQuantity} {item.unit}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        {item.pantryQuantity && item.pantryQuantity > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {item.pantryQuantity} in pantry
                          </Badge>
                        )}
                        {item.shortage && item.shortage > 0 && (
                          <AlertTriangle className="w-4 h-4 text-orange-500" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button className="w-full" onClick={() => window.location.href = `/shopping/${generatedList.listId}`}>
                View Full Shopping List
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
