'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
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
import { Calendar } from '@/components/ui/calendar';
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { CalendarIcon, Check, ChevronsUpDown } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { 
  PantryItemCreateSchema, 
  PantryItemUpdateSchema,
  type PantryItemCreate,
  type PantryItemUpdate,
  LocationSchema,
  UnitSchema
} from '@/lib/validation/pantry';
import { type PantryItem } from '@/lib/api/pantry';
import { useCreatePantryItem, useUpdatePantryItem } from '@/lib/api/pantry';

interface PantryFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  item?: PantryItem | null;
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

export function PantryFormDrawer({ isOpen, onClose, item, householdId }: PantryFormDrawerProps) {
  const isEditing = !!item;
  const createMutation = useCreatePantryItem();
  const updateMutation = useUpdatePantryItem();

  const form = useForm<PantryItemCreate | PantryItemUpdate>({
    resolver: zodResolver(isEditing ? PantryItemUpdateSchema : PantryItemCreateSchema),
    defaultValues: {
      householdId,
      quantity: 1,
      unit: 'PIECE',
      location: 'PANTRY',
      ...(isEditing ? {
        id: item.id,
        ingredientId: item.ingredientId,
        freeTextName: item.freeTextName,
        quantity: item.quantity,
        unit: item.unit,
        location: item.location,
        expiryDate: item.expiryDate ? new Date(item.expiryDate) : undefined,
        barcode: item.barcode,
        notes: item.notes,
      } : {}),
    },
  });

  const selectedIngredientId = form.watch('ingredientId');
  const selectedIngredient = MOCK_INGREDIENTS.find(ing => ing.id === selectedIngredientId);

  // Update unit when ingredient changes
  useEffect(() => {
    if (selectedIngredient && !isEditing) {
      form.setValue('unit', selectedIngredient.defaultUnit as any);
    }
  }, [selectedIngredient, form, isEditing]);

  const onSubmit = async (data: PantryItemCreate | PantryItemUpdate) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync(data as PantryItemUpdate);
      } else {
        await createMutation.mutateAsync(data as PantryItemCreate);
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
  };

  return (
    <Drawer open={isOpen} onOpenChange={handleClose}>
      <DrawerContent className="max-h-[80vh]">
        <DrawerHeader>
          <DrawerTitle>
            {isEditing ? 'Edit Pantry Item' : 'Add Pantry Item'}
          </DrawerTitle>
          <DrawerDescription>
            {isEditing 
              ? 'Update the details of your pantry item'
              : 'Add a new item to your pantry inventory'
            }
          </DrawerDescription>
        </DrawerHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4">
            {/* Ingredient Selection */}
            <FormField
              control={form.control}
              name="ingredientId"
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
                                  form.setValue('ingredientId', ingredient.id);
                                  form.setValue('freeTextName', undefined);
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

            {/* Free Text Name (fallback) */}
            <FormField
              control={form.control}
              name="freeTextName"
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
                          form.setValue('ingredientId', undefined);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Quantity and Unit */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="quantity"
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
                name="unit"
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
            </div>

            {/* Location */}
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Storage Location</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {LocationSchema.options.map(location => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Expiry Date */}
            <FormField
              control={form.control}
              name="expiryDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Expiry Date (optional)</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Barcode */}
            <FormField
              control={form.control}
              name="barcode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Barcode (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter barcode..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Notes */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Add any notes about this item..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                ? 'Update Item' 
                : 'Add Item'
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
