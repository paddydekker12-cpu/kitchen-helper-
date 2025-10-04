import { z } from 'zod';

// Enums
export const PantryLocationSchema = z.enum(['FRIDGE', 'FREEZER', 'PANTRY', 'COUNTER']);

// Base schemas
export const PantryItemBaseSchema = z.object({
  ingredientId: z.string().optional(),
  customName: z.string().min(1).optional(),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  location: PantryLocationSchema,
  expiryDate: z.date().optional(),
  barcode: z.string().optional(),
  notes: z.string().optional(),
});

export const PantryItemCreateSchema = PantryItemBaseSchema.extend({
  householdId: z.string().min(1),
});

export const PantryItemUpdateSchema = PantryItemBaseSchema.partial().extend({
  id: z.string().min(1),
});

export const PantryItemBatchUpsertSchema = z.object({
  householdId: z.string().min(1),
  items: z.array(PantryItemBaseSchema.extend({
    id: z.string().optional(), // For updates
  })),
});

// Response schemas
export const PantryItemResponseSchema = PantryItemBaseSchema.extend({
  id: z.string(),
  householdId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  ingredient: z.object({
    id: z.string(),
    name: z.string(),
    defaultUnit: z.string(),
    category: z.string(),
  }).optional(),
});

export const PantryItemListResponseSchema = z.object({
  items: z.array(PantryItemResponseSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

// Query schemas
export const PantryItemQuerySchema = z.object({
  householdId: z.string().min(1),
  location: PantryLocationSchema.optional(),
  category: z.string().optional(),
  search: z.string().optional(),
  expiringSoon: z.boolean().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

// Consumption schemas
export const ConsumptionLogSchema = z.object({
  pantryItemId: z.string().min(1),
  deltaQuantity: z.number(),
  unit: z.string().min(1),
  reason: z.enum(['COOK', 'MANUAL', 'EXPIRED', 'WASTED']).default('COOK'),
  metadata: z.record(z.any()).optional(),
});

export const CookRecipeSchema = z.object({
  recipeId: z.string().min(1),
  servings: z.number().positive().optional(),
  skipShortage: z.boolean().default(false),
});

// Types
export type PantryLocation = z.infer<typeof PantryLocationSchema>;
export type PantryItemBase = z.infer<typeof PantryItemBaseSchema>;
export type PantryItemCreate = z.infer<typeof PantryItemCreateSchema>;
export type PantryItemUpdate = z.infer<typeof PantryItemUpdateSchema>;
export type PantryItemBatchUpsert = z.infer<typeof PantryItemBatchUpsertSchema>;
export type PantryItemResponse = z.infer<typeof PantryItemResponseSchema>;
export type PantryItemListResponse = z.infer<typeof PantryItemListResponseSchema>;
export type PantryItemQuery = z.infer<typeof PantryItemQuerySchema>;
export type ConsumptionLog = z.infer<typeof ConsumptionLogSchema>;
export type CookRecipe = z.infer<typeof CookRecipeSchema>;
