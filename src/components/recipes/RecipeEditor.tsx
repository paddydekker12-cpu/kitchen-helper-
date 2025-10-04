'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Check, ChevronsUpDown, Plus, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  RecipeCreateSchema, 
  RecipeUpdateSchema,
  type RecipeCreate,
  type RecipeUpdate,
  UnitSchema
} from '@/lib/validation/recipes';
import { type Recipe } from '@/lib/api/recipes';
import { useCreateRecipe, useUpdateRecipe } from '@/lib/api/recipes';

interface RecipeEditorProps {
  isOpen: boolean;
  onClose: () => void;
  recipe?: Recipe | null;
  householdId: string;
}

// Mock ingredients - in real app, this would come from an API
const MOCK_INGREDIENTS = [
  { id: 'ing_1', name: 'Onion', category: 'Vegetables', defaultUnit: 'PIECE' },
  { id: 'ing_2', name: 'Garlic', category: 'Vegetables', defaultUnit: 'CLOVE' },
  { id: 'ing_3', name: 'Carrot', category: 'Vegetables', defaultUnit: 'PIECE' },
  { id: 'ing_4', name: 'Chicken Breast', category: 'Proteins', defaultUnit: 'G' },
  { id: 'ing_5', name: 'Rice', category: 'Grains', defaultUnit: 'G' },
  { id: 'ing_6', name: 'Milk', category: 'Dairy', defaultUnit: 'ML' },
  { id: 'ing_7', name: 'Butter', category: 'Dairy', defaultUnit: 'G' },
  { id: 'ing_8', name: 'Olive Oil', category: 'Pantry', defaultUnit: 'ML' },
  { id: 'ing_9', name: 'Salt', category: 'Pantry', defaultUnit: 'G' },
  { id: 'ing_10', name: 'Black Pepper', category: 'Pantry', defaultUnit: 'G' },
];

const MOCK_TAGS = [
  'breakfast', 'lunch', 'dinner', 'snack', 'dessert',
  'quick', 'healthy', 'vegetarian', 'vegan', 'gluten-free',
  'dairy-free', 'low-carb', 'high-protein', 'comfort-food'
];

export function RecipeEditor({ isOpen, onClose, recipe, householdId }: RecipeEditorProps) {
  const isEditing = !!recipe;
  const createMutation = useCreateRecipe();
  const updateMutation = useUpdateRecipe();
  
  const [newTag, setNewTag] = useState('');

  const form = useForm<RecipeCreate | RecipeUpdate>({
    resolver: zodResolver(isEditing ? RecipeUpdateSchema : RecipeCreateSchema),
    defaultValues: {
      title: '',
      description: '',
      instructions: '',
      servings: 1,
      prepTime: undefined,
      cookTime: undefined,
      tags: [],
      isPublic: false,
      householdId,
      ingredients: [{ 
        ingredientId: undefined, 
        freeTextName: '', 
        requiredQuantity: 1, 
        unit: 'PIECE', 
        isOptional: false 
      }],
      ...(isEditing ? {
        id: recipe.id,
        title: recipe.title,
        description: recipe.description,
        instructions: recipe.instructions,
        servings: recipe.servings,
        prepTime: recipe.prepTime,
        cookTime: recipe.cookTime,
        tags: recipe.tags,
        isPublic: recipe.isPublic,
        householdId: recipe.householdId,
        ingredients: recipe.ingredients?.map(ing => ({
          ingredientId: ing.ingredientId,
          freeTextName: ing.freeTextName,
          requiredQuantity: ing.requiredQuantity,
          unit: ing.unit,
          isOptional: ing.isOptional,
          notes: ing.notes,
        })) || [],
      } : {}),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'ingredients',
  });

  const watchedTags = form.watch('tags');

  const onSubmit = async (data: RecipeCreate | RecipeUpdate) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync(data as RecipeUpdate);
      } else {
        await createMutation.mutateAsync(data as RecipeCreate);
      }
      onClose();
      form.reset();
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleClose = () => {
    onClose();
    form.reset();
    setNewTag('');
  };

  const addTag = () => {
    if (newTag.trim() && !watchedTags.includes(newTag.trim())) {
      form.setValue('tags', [...watchedTags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    form.setValue('tags', watchedTags.filter(tag => tag !== tagToRemove));
  };

  const addIngredient = () => {
    append({ 
      ingredientId: undefined, 
      freeTextName: '', 
      requiredQuantity: 1, 
      unit: 'PIECE', 
      isOptional: false 
    });
  };

  return (
    <Drawer open={isOpen} onOpenChange={handleClose}>
      <DrawerContent className="max-h-[90vh] overflow-y-auto">
        <DrawerHeader>
          <DrawerTitle>
            {isEditing ? 'Edit Recipe' : 'Create Recipe'}
          </DrawerTitle>
          <DrawerDescription>
            {isEditing 
              ? 'Update your recipe details and ingredients'
              : 'Add a new recipe to your collection'
            }
          </DrawerDescription>
        </DrawerHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Basic Information</h3>
              
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recipe Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter recipe title..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Brief description of the recipe..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="servings"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Servings</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min="1"
                          placeholder="4"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="prepTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prep Time (minutes)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min="0"
                          placeholder="15"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="cookTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cook Time (minutes)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min="0"
                        placeholder="30"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Tags */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Tags</h3>
              
              <div className="flex gap-2">
                <Input
                  placeholder="Add a tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                />
                <Button type="button" onClick={addTag} variant="outline">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {watchedTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1 hover:text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>

              <div className="text-sm text-gray-500">
                Popular tags: {MOCK_TAGS.slice(0, 5).join(', ')}
              </div>
            </div>

            {/* Ingredients */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Ingredients</h3>
                <Button type="button" onClick={addIngredient} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Ingredient
                </Button>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Ingredient {index + 1}</h4>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          onClick={() => remove(index)}
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name={`ingredients.${index}.ingredientId`}
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Ingredient</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    role="combobox"
                                    className={cn(
                                      "w-full justify-between",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value
                                      ? MOCK_INGREDIENTS.find(ingredient => ingredient.id === field.value)?.name
                                      : "Select ingredient..."}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-full p-0">
                                <Command>
                                  <CommandInput placeholder="Search ingredients..." />
                                  <CommandList>
                                    <CommandEmpty>No ingredient found.</CommandEmpty>
                                    <CommandGroup>
                                      {MOCK_INGREDIENTS.map((ingredient) => (
                                        <CommandItem
                                          value={ingredient.name}
                                          key={ingredient.id}
                                          onSelect={() => {
                                            form.setValue(`ingredients.${index}.ingredientId`, ingredient.id);
                                            form.setValue(`ingredients.${index}.freeTextName`, undefined);
                                            form.setValue(`ingredients.${index}.unit`, ingredient.defaultUnit as any);
                                          }}
                                        >
                                          <Check
                                            className={cn(
                                              "mr-2 h-4 w-4",
                                              field.value === ingredient.id ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                          <div className="flex flex-col">
                                            <span>{ingredient.name}</span>
                                            <span className="text-xs text-muted-foreground">
                                              {ingredient.category}
                                            </span>
                                          </div>
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`ingredients.${index}.freeTextName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Custom Name (if not selecting from list)</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Enter custom ingredient name..."
                                {...field}
                                onChange={(e) => {
                                  field.onChange(e);
                                  if (e.target.value) {
                                    form.setValue(`ingredients.${index}.ingredientId`, undefined);
                                  }
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name={`ingredients.${index}.requiredQuantity`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantity</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                step="0.1" 
                                min="0.1"
                                placeholder="1"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`ingredients.${index}.unit`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Unit</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select unit" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {UnitSchema.options.map(unit => (
                                  <SelectItem key={unit} value={unit}>
                                    {unit}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`ingredients.${index}.isOptional`}
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center space-x-3 space-y-0 pt-6">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Optional</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Instructions */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Instructions</h3>
              
              <FormField
                control={form.control}
                name="instructions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recipe Instructions</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Enter step-by-step cooking instructions..."
                        className="resize-none min-h-[200px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Visibility */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Visibility</h3>
              
              <FormField
                control={form.control}
                name="isPublic"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Make this recipe public</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Public recipes can be viewed by other users
                      </p>
                    </div>
                  </FormItem>
                )}
              />
            </div>
          </form>
        </Form>

        <DrawerFooter>
          <Button 
            onClick={form.handleSubmit(onSubmit)}
            disabled={createMutation.isPending || updateMutation.isPending}
            className="w-full"
          >
            {createMutation.isPending || updateMutation.isPending 
              ? 'Saving...' 
              : isEditing 
                ? 'Update Recipe' 
                : 'Create Recipe'
            }
          </Button>
          <Button variant="outline" onClick={handleClose} className="w-full">
            Cancel
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
