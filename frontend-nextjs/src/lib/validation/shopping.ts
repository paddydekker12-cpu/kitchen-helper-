import { z } from 'zod';

// Enums
export const ShoppingListStatusSchema = z.enum(['DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED']);

// Base schemas
export const ShoppingListBaseSchema = z.object({
  name: z.string().min(1).max(200),
  status: ShoppingListStatusSchema.default('DRAFT'),
});

export const ShoppingListCreateSchema = ShoppingListBaseSchema.extend({
  householdId: z.string().min(1),
});

export const ShoppingListUpdateSchema = ShoppingListBaseSchema.partial().extend({
  id: z.string().min(1),
});

export const ShoppingListItemSchema = z.object({
  ingredientId: z.string().optional(),
  freeText: z.string().min(1).optional(),
  requiredQuantity: z.number().positive(),
  unit: z.string().min(1),
  isPurchased: z.boolean().default(false),
});

export const ShoppingListItemUpdateSchema = ShoppingListItemSchema.partial().extend({
  id: z.string().min(1),
});

// Generate shopping list schemas
export const GenerateShoppingListSchema = z.object({
  recipeIds: z.array(z.string().min(1)).min(1),
  householdId: z.string().min(1),
  options: z.object({
    includeOptional: z.boolean().default(false),
    adjustForPantry: z.boolean().default(true),
    listName: z.string().optional(),
  }).optional(),
});

export const ShoppingListGenerationResultSchema = z.object({
  listId: z.string(),
  name: z.string(),
  items: z.array(ShoppingListItemSchema.extend({
    id: z.string(),
    source: z.enum(['recipe', 'manual']),
    recipeId: z.string().optional(),
    pantryQuantity: z.number().optional(),
    shortage: z.number().optional(),
  })),
  summary: z.object({
    totalItems: z.number(),
    estimatedCost: z.number().optional(),
    recipesIncluded: z.array(z.string()),
  }),
});

// Response schemas
export const ShoppingListResponseSchema = ShoppingListBaseSchema.extend({
  id: z.string(),
  householdId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  items: z.array(ShoppingListItemSchema.extend({
    id: z.string(),
    createdAt: z.date(),
    ingredient: z.object({
      id: z.string(),
      name: z.string(),
      defaultUnit: z.string(),
      category: z.string(),
    }).optional(),
  })),
  progress: z.object({
    totalItems: z.number(),
    purchasedItems: z.number(),
    percentage: z.number(),
  }),
});

export const ShoppingListListResponseSchema = z.object({
  lists: z.array(ShoppingListResponseSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

// Query schemas
export const ShoppingListQuerySchema = z.object({
  householdId: z.string().min(1),
  status: ShoppingListStatusSchema.optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

// Bulk operations
export const ShoppingListBulkUpdateSchema = z.object({
  listId: z.string().min(1),
  itemIds: z.array(z.string().min(1)),
  isPurchased: z.boolean(),
});

export const ShoppingListMarkAllPurchasedSchema = z.object({
  listId: z.string().min(1),
});

// Types
export type ShoppingListStatus = z.infer<typeof ShoppingListStatusSchema>;
export type ShoppingListBase = z.infer<typeof ShoppingListBaseSchema>;
export type ShoppingListCreate = z.infer<typeof ShoppingListCreateSchema>;
export type ShoppingListUpdate = z.infer<typeof ShoppingListUpdateSchema>;
export type ShoppingListItem = z.infer<typeof ShoppingListItemSchema>;
export type ShoppingListItemUpdate = z.infer<typeof ShoppingListItemUpdateSchema>;
export type GenerateShoppingList = z.infer<typeof GenerateShoppingListSchema>;
export type ShoppingListGenerationResult = z.infer<typeof ShoppingListGenerationResultSchema>;
export type ShoppingListResponse = z.infer<typeof ShoppingListResponseSchema>;
export type ShoppingListListResponse = z.infer<typeof ShoppingListListResponseSchema>;
export type ShoppingListQuery = z.infer<typeof ShoppingListQuerySchema>;
export type ShoppingListBulkUpdate = z.infer<typeof ShoppingListBulkUpdateSchema>;
export type ShoppingListMarkAllPurchased = z.infer<typeof ShoppingListMarkAllPurchasedSchema>;
