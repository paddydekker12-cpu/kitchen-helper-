import { z } from 'zod';

// Enums
export const HouseholdRoleSchema = z.enum(['OWNER', 'MEMBER']);

// Base schemas
export const HouseholdBaseSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
});

export const HouseholdCreateSchema = HouseholdBaseSchema;

export const HouseholdUpdateSchema = HouseholdBaseSchema.partial().extend({
  id: z.string().min(1),
});

export const HouseholdMemberSchema = z.object({
  userId: z.string().min(1),
  role: HouseholdRoleSchema.default('MEMBER'),
});

export const HouseholdMemberUpdateSchema = z.object({
  id: z.string().min(1),
  role: HouseholdRoleSchema,
});

export const InviteHouseholdMemberSchema = z.object({
  householdId: z.string().min(1),
  email: z.string().email(),
  role: HouseholdRoleSchema.default('MEMBER'),
});

// Response schemas
export const HouseholdResponseSchema = HouseholdBaseSchema.extend({
  id: z.string(),
  createdBy: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  members: z.array(z.object({
    id: z.string(),
    userId: z.string(),
    role: HouseholdRoleSchema,
    createdAt: z.date(),
    user: z.object({
      id: z.string(),
      email: z.string(),
      name: z.string().nullable(),
    }),
  })),
  stats: z.object({
    totalMembers: z.number(),
    pantryItems: z.number(),
    recipes: z.number(),
    shoppingLists: z.number(),
  }),
});

export const HouseholdListResponseSchema = z.object({
  households: z.array(HouseholdResponseSchema),
  total: z.number(),
});

// Query schemas
export const HouseholdQuerySchema = z.object({
  search: z.string().optional(),
  includeStats: z.boolean().default(false),
});

// Types
export type HouseholdRole = z.infer<typeof HouseholdRoleSchema>;
export type HouseholdBase = z.infer<typeof HouseholdBaseSchema>;
export type HouseholdCreate = z.infer<typeof HouseholdCreateSchema>;
export type HouseholdUpdate = z.infer<typeof HouseholdUpdateSchema>;
export type HouseholdMember = z.infer<typeof HouseholdMemberSchema>;
export type HouseholdMemberUpdate = z.infer<typeof HouseholdMemberUpdateSchema>;
export type InviteHouseholdMember = z.infer<typeof InviteHouseholdMemberSchema>;
export type HouseholdResponse = z.infer<typeof HouseholdResponseSchema>;
export type HouseholdListResponse = z.infer<typeof HouseholdListResponseSchema>;
export type HouseholdQuery = z.infer<typeof HouseholdQuerySchema>;
