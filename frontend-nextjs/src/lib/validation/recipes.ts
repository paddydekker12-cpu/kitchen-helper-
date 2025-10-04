import { z } from 'zod';

// Base schemas
export const RecipeBaseSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  instructions: z.string().optional(),
  servings: z.number().positive().default(1),
  tags: z.array(z.string()).default([]),
  isPublic: z.boolean().default(false),
});

export const RecipeCreateSchema = RecipeBaseSchema.extend({
  householdId: z.string().optional(),
});

export const RecipeUpdateSchema = RecipeBaseSchema.partial().extend({
  id: z.string().min(1),
});

export const RecipeIngredientSchema = z.object({
  ingredientId: z.string().optional(),
  freeText: z.string().min(1).optional(),
  requiredQuantity: z.number().positive(),
  unit: z.string().min(1),
  optional: z.boolean().default(false),
});

export const RecipeWithIngredientsSchema = RecipeBaseSchema.extend({
  ingredients: z.array(RecipeIngredientSchema),
});

export const RecipeCreateWithIngredientsSchema = RecipeWithIngredientsSchema.extend({
  householdId: z.string().optional(),
});

// Response schemas
export const RecipeResponseSchema = RecipeBaseSchema.extend({
  id: z.string(),
  householdId: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  ingredients: z.array(RecipeIngredientSchema.extend({
    id: z.string(),
    ingredient: z.object({
      id: z.string(),
      name: z.string(),
      defaultUnit: z.string(),
      category: z.string(),
    }).optional(),
  })),
});

export const RecipeListResponseSchema = z.object({
  recipes: z.array(RecipeResponseSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

// Query schemas
export const RecipeQuerySchema = z.object({
  householdId: z.string().optional(),
  search: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isPublic: z.boolean().optional(),
  cookable: z.boolean().optional(), // Filter by cookability
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

// Cookability schema
export const CookabilityScoreSchema = z.object({
  recipeId: z.string(),
  score: z.number().min(0).max(100),
  availableIngredients: z.number(),
  totalIngredients: z.number(),
  missingIngredients: z.array(z.object({
    ingredientId: z.string().optional(),
    freeText: z.string().optional(),
    requiredQuantity: z.number(),
    unit: z.string(),
    availableQuantity: z.number().default(0),
    shortage: z.number(),
  })),
  canCook: z.boolean(),
});

// Types
export type RecipeBase = z.infer<typeof RecipeBaseSchema>;
export type RecipeCreate = z.infer<typeof RecipeCreateSchema>;
export type RecipeUpdate = z.infer<typeof RecipeUpdateSchema>;
export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;
export type RecipeWithIngredients = z.infer<typeof RecipeWithIngredientsSchema>;
export type RecipeCreateWithIngredients = z.infer<typeof RecipeCreateWithIngredientsSchema>;
export type RecipeResponse = z.infer<typeof RecipeResponseSchema>;
export type RecipeListResponse = z.infer<typeof RecipeListResponseSchema>;
export type RecipeQuery = z.infer<typeof RecipeQuerySchema>;
export type CookabilityScore = z.infer<typeof CookabilityScoreSchema>;
