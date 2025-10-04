/**
 * TanStack Query keys for the Kitchen Helper app
 * Organized by feature area with consistent naming patterns
 */

// Base key factory
const createKey = (...parts: (string | number | boolean | undefined)[]) => 
  parts.filter(Boolean);

// Pantry query keys
export const pantryKeys = {
  all: ['pantry'] as const,
  lists: () => [...pantryKeys.all, 'list'] as const,
  list: (filters: {
    location?: string;
    expiringSoon?: boolean;
    search?: string;
    limit?: number;
    cursor?: string;
  }) => [...pantryKeys.lists(), filters] as const,
  details: () => [...pantryKeys.all, 'detail'] as const,
  detail: (id: string) => [...pantryKeys.details(), id] as const,
  consume: () => [...pantryKeys.all, 'consume'] as const,
} as const;

// Recipe query keys
export const recipeKeys = {
  all: ['recipes'] as const,
  lists: () => [...recipeKeys.all, 'list'] as const,
  list: (filters: {
    q?: string;
    tags?: string[];
    isPublic?: boolean;
    householdId?: string;
    limit?: number;
    cursor?: string;
  }) => [...recipeKeys.lists(), filters] as const,
  details: () => [...recipeKeys.all, 'detail'] as const,
  detail: (id: string) => [...recipeKeys.details(), id] as const,
  cookability: (id: string) => [...recipeKeys.detail(id), 'cookability'] as const,
  cook: (id: string) => [...recipeKeys.detail(id), 'cook'] as const,
} as const;

// Shopping list query keys
export const shoppingKeys = {
  all: ['shopping'] as const,
  lists: () => [...shoppingKeys.all, 'list'] as const,
  list: (filters: {
    householdId?: string;
    status?: string;
    limit?: number;
    cursor?: string;
  }) => [...shoppingKeys.lists(), filters] as const,
  details: () => [...shoppingKeys.all, 'detail'] as const,
  detail: (id: string) => [...shoppingKeys.details(), id] as const,
  items: (listId: string) => [...shoppingKeys.detail(listId), 'items'] as const,
  item: (listId: string, itemId: string) => [...shoppingKeys.items(listId), itemId] as const,
  generate: () => [...shoppingKeys.all, 'generate'] as const,
} as const;

// Household query keys (for future use)
export const householdKeys = {
  all: ['households'] as const,
  lists: () => [...householdKeys.all, 'list'] as const,
  details: () => [...householdKeys.all, 'detail'] as const,
  detail: (id: string) => [...householdKeys.details(), id] as const,
  members: (id: string) => [...householdKeys.detail(id), 'members'] as const,
} as const;

// Product query keys (for future use)
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (filters: {
    search?: string;
    category?: string;
    limit?: number;
    cursor?: string;
  }) => [...productKeys.lists(), filters] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  barcode: (barcode: string) => [...productKeys.all, 'barcode', barcode] as const,
} as const;

// User query keys (for future use)
export const userKeys = {
  all: ['user'] as const,
  profile: () => [...userKeys.all, 'profile'] as const,
  preferences: () => [...userKeys.all, 'preferences'] as const,
  households: () => [...userKeys.all, 'households'] as const,
} as const;

// Utility functions for query invalidation
export const invalidateQueries = {
  pantry: {
    all: () => pantryKeys.all,
    lists: () => pantryKeys.lists(),
    detail: (id: string) => pantryKeys.detail(id),
  },
  recipes: {
    all: () => recipeKeys.all,
    lists: () => recipeKeys.lists(),
    detail: (id: string) => recipeKeys.detail(id),
    cookability: (id: string) => recipeKeys.cookability(id),
  },
  shopping: {
    all: () => shoppingKeys.all,
    lists: () => shoppingKeys.lists(),
    detail: (id: string) => shoppingKeys.detail(id),
    items: (listId: string) => shoppingKeys.items(listId),
  },
} as const;

// Type helpers for query key inference
export type PantryListKey = ReturnType<typeof pantryKeys.list>;
export type RecipeListKey = ReturnType<typeof recipeKeys.list>;
export type ShoppingListKey = ReturnType<typeof shoppingKeys.list>;
export type PantryDetailKey = ReturnType<typeof pantryKeys.detail>;
export type RecipeDetailKey = ReturnType<typeof recipeKeys.detail>;
export type ShoppingDetailKey = ReturnType<typeof shoppingKeys.detail>;
