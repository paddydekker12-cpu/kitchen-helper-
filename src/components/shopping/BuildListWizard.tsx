'use client';

import { useState, useEffect } from 'react';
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
  Clock,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { useRecipes, type Recipe } from '@/lib/api/recipes';
import { useGenerateShoppingList } from '@/lib/api/shopping';
import { useRouter } from 'next/navigation';

interface BuildListWizardProps {
  householdId: string;
}

interface SelectedRecipe {
  recipe: Recipe;
  servings: number;
  selected: boolean;
}

const WIZARD_STEPS = [
  { id: 'select', title: 'Select Recipes', description: 'Choose which recipes to include' },
  { id: 'configure', title: 'Configure List', description: 'Set servings and options' },
  { id: 'preview', title: 'Preview & Generate', description: 'Review and create your list' },
];

export function BuildListWizard({ householdId }: BuildListWizardProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedRecipes, setSelectedRecipes] = useState<SelectedRecipe[]>([]);
  const [listName, setListName] = useState('');
  const [mergeDuplicates, setMergeDuplicates] = useState(true);
  const [normalizeUnits, setNormalizeUnits] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  const { data: recipesData, isLoading } = useRecipes({
    householdId,
    includeIngredients: true,
    limit: 50,
    offset: 0,
  });

  const generateListMutation = useGenerateShoppingList();

  // Initialize selected recipes
  useEffect(() => {
    if (recipesData?.recipes) {
      setSelectedRecipes(
        recipesData.recipes.map(recipe => ({
          recipe,
          servings: recipe.servings,
          selected: false,
        }))
      );
    }
  }, [recipesData]);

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

  const handleNext = () => {
    if (currentStep < WIZARD_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleGenerateList = async () => {
    const recipeIds = selectedRecipesData.map(item => item.recipe.id);
    const servings = selectedRecipesData.reduce((acc, item) => {
      acc[item.recipe.id] = item.servings;
      return acc;
    }, {} as Record<string, number>);

    try {
      const result = await generateListMutation.mutateAsync({
        householdId,
        recipeIds,
        servings,
        listName: listName || `Shopping List - ${new Date().toLocaleDateString()}`,
        mergeDuplicates,
        normalizeUnits,
      });

      // Navigate to the generated shopping list
      router.push(`/shopping-lists/${result.shoppingListId}`);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  // Calculate estimated total items (mock calculation)
  const estimatedItems = selectedRecipesData.reduce((total, item) => {
    return total + (item.recipe.ingredients?.length || 0);
  }, 0);

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Select Recipes</h3>
              <Badge variant="outline">
                {selectedCount} selected
              </Badge>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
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
            ) : (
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
            )}
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">List Configuration</h3>
            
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
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Preview & Generate</h3>
            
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
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Build Shopping List</h1>
        <p className="text-gray-600">
          Select recipes to generate a shopping list based on your pantry inventory
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4">
        {WIZARD_STEPS.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
              index <= currentStep 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>
              {index + 1}
            </div>
            <div className="ml-2">
              <div className={`text-sm font-medium ${
                index <= currentStep ? 'text-blue-600' : 'text-gray-600'
              }`}>
                {step.title}
              </div>
              <div className="text-xs text-gray-500">{step.description}</div>
            </div>
            {index < WIZARD_STEPS.length - 1 && (
              <ArrowRight className="h-4 w-4 text-gray-400 mx-4" />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="max-w-4xl mx-auto">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      <div className="flex justify-between max-w-4xl mx-auto">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 0}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        <div className="flex gap-2">
          {currentStep === WIZARD_STEPS.length - 1 ? (
            <Button
              onClick={handleGenerateList}
              disabled={selectedCount === 0 || generateListMutation.isPending}
              className="min-w-32"
            >
              {generateListMutation.isPending ? (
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
          ) : (
            <Button
              onClick={handleNext}
              disabled={currentStep === 0 && selectedCount === 0}
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
