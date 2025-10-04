import { z } from "zod";

export const createPantryItemSchema = z.object({
	userId: z.string(),
	name: z.string().min(1),
	quantity: z.number().positive(),
	unit: z.string().nullable().optional(),
	category: z.string().nullable().optional(),
	expiryDate: z.string().datetime().nullable().optional(),
});

export const updatePantryItemSchema = z.object({
	id: z.string(),
	name: z.string().min(1).optional(),
	quantity: z.number().positive().optional(),
	unit: z.string().nullable().optional(),
	category: z.string().nullable().optional(),
	expiryDate: z.string().datetime().nullable().optional(),
});

export type CreatePantryItemInput = z.infer<typeof createPantryItemSchema>;
export type UpdatePantryItemInput = z.infer<typeof updatePantryItemSchema>;


