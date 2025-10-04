import { z } from 'zod';

// Common unit types for pantry items
export const UnitSchema = z.enum([
  'g', 'kg', 'mg',           // mass
  'ml', 'l',                 // volume
  'tsp', 'tbsp', 'cup',      // spoons/cups
  'piece', 'pcs',            // piece
  'oz', 'lb',                // imperial mass
  'fl oz', 'pt', 'qt', 'gal' // imperial volume
]);

export type Unit = z.infer<typeof UnitSchema>;

// Location types for pantry items
export const LocationSchema = z.enum(['pantry', 'fridge', 'freezer']);

export type Location = z.infer<typeof LocationSchema>;

// Pantry item upsert input - either productId OR customName required
export const PantryItemUpsertInputSchema = z.object({
  productId: z.string().uuid().optional(),
  customName: z.string().min(1).max(100).optional(),
  quantity: z.number().min(0),
  unit: UnitSchema,
  location: LocationSchema,
  expiryDate: z.string().datetime().optional(),
  barcode: z.string().max(50).optional(),
  notes: z.string().max(500).optional(),
}).superRefine((data, ctx) => {
  // Either productId OR customName must be provided, but not both
  if (!data.productId && !data.customName) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Either productId or customName must be provided',
      path: ['productId'],
    });
  }
  
  if (data.productId && data.customName) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Cannot provide both productId and customName',
      path: ['productId'],
    });
  }
});

export type PantryItemUpsertInput = z.infer<typeof PantryItemUpsertInputSchema>;

// Batch upsert input
export const PantryBatchUpsertInputSchema = z.object({
  items: z.array(PantryItemUpsertInputSchema).min(1).max(50),
});

export type PantryBatchUpsertInput = z.infer<typeof PantryBatchUpsertInputSchema>;

// Pantry consume input
export const PantryConsumeInputSchema = z.object({
  pantryItemId: z.string().uuid(),
  deltaQty: z.number().positive('Delta quantity must be positive'),
  unit: UnitSchema,
});

export type PantryConsumeInput = z.infer<typeof PantryConsumeInputSchema>;

// Pantry list filters
export const PantryListFiltersSchema = z.object({
  location: LocationSchema.optional(),
  expiringSoon: z.boolean().optional(),
  search: z.string().min(1).max(100).optional(),
  limit: z.number().int().min(1).max(100).default(25),
  cursor: z.string().optional(),
});

export type PantryListFilters = z.infer<typeof PantryListFiltersSchema>;

// Pantry item update input
export const PantryItemUpdateInputSchema = z.object({
  quantity: z.number().min(0).optional(),
  unit: UnitSchema.optional(),
  location: LocationSchema.optional(),
  expiryDate: z.string().datetime().optional(),
  notes: z.string().max(500).optional(),
});

export type PantryItemUpdateInput = z.infer<typeof PantryItemUpdateInputSchema>;