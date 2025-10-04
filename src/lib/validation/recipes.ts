import { z } from 'zod';
import { UnitSchema } from './pantry';

// Recipe ingredient input - either productId OR freeText required
export const RecipeIngredientInputSchema = z.object({
  productId: z.string().uuid().optional(),
  freeText: z.string().min(1).max(200).optional(),
  requiredQty: z.number().min(0),
  unit: UnitSchema,
  optional: z.boolean().default(false),
}).superRefine((data, ctx) => {
  // Either productId OR freeText must be provided, but not both
  if (!data.productId && !data.freeText) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Either productId or freeText must be provided',
      path: ['productId'],
    });
  }
  
  if (data.productId && data.freeText) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Cannot provide both productId and freeText',
      path: ['productId'],
    });
  }
});

export type RecipeIngredientInput = z.infer<typeof RecipeIngredientInputSchema>;

// Recipe create input
export const RecipeCreateInputSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  instructions: z.string().min(1).max(5000),
  servings: z.number().int().min(1).max(50),
  tags: z.array(z.string().min(1).max(50)).max(10).default([]),
  isPublic: z.boolean().default(false),
  householdId: z.string().uuid().optional(),
  ingredients: z.array(RecipeIngredientInputSchema).min(1).max(50),
});

export type RecipeCreateInput = z.infer<typeof RecipeCreateInputSchema>;

// Recipe update input
export const RecipeUpdateInputSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  instructions: z.string().min(1).max(5000).optional(),
  servings: z.number().int().min(1).max(50).optional(),
  tags: z.array(z.string().min(1).max(50)).max(10).optional(),
  isPublic: z.boolean().optional(),
});

export type RecipeUpdateInput = z.infer<typeof RecipeUpdateInputSchema>;

// Recipe search filters
export const RecipeSearchFiltersSchema = z.object({
  q: z.string().min(1).max(100).optional(),
  tags: z.array(z.string().min(1).max(50)).optional(),
  isPublic: z.boolean().optional(),
  householdId: z.string().uuid().optional(),
  limit: z.number().int().min(1).max(100).default(25),
  cursor: z.string().optional(),
});

export type RecipeSearchFilters = z.infer<typeof RecipeSearchFiltersSchema>;

// Recipe cook input (no additional data needed, just the recipe ID)
export const RecipeCookInputSchema = z.object({});

export type RecipeCookInput = z.infer<typeof RecipeCookInputSchema>;