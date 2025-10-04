import { z } from 'zod';
import { UnitSchema } from './pantry';

// Shopping list item update input
export const UpdateListItemInputSchema = z.object({
  quantity: z.number().min(0).optional(),
  unit: UnitSchema.optional(),
  isPurchased: z.boolean().optional(),
});

export type UpdateListItemInput = z.infer<typeof UpdateListItemInputSchema>;

// Generate shopping list input
export const GenerateListInputSchema = z.object({
  householdId: z.string().uuid(),
  recipeIds: z.array(z.string().uuid()).min(1).max(20),
  name: z.string().min(1).max(200).optional(),
});

export type GenerateListInput = z.infer<typeof GenerateListInputSchema>;

// Shopping list create input
export const ShoppingListCreateInputSchema = z.object({
  name: z.string().min(1).max(200),
  householdId: z.string().uuid(),
  description: z.string().max(500).optional(),
});

export type ShoppingListCreateInput = z.infer<typeof ShoppingListCreateInputSchema>;

// Shopping list update input
export const ShoppingListUpdateInputSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional(),
  status: z.enum(['draft', 'active', 'completed']).optional(),
});

export type ShoppingListUpdateInput = z.infer<typeof ShoppingListUpdateInputSchema>;

// Shopping list filters
export const ShoppingListFiltersSchema = z.object({
  householdId: z.string().uuid().optional(),
  status: z.enum(['draft', 'active', 'completed']).optional(),
  limit: z.number().int().min(1).max(100).default(25),
  cursor: z.string().optional(),
});

export type ShoppingListFilters = z.infer<typeof ShoppingListFiltersSchema>;