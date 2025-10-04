// =============================================================================
// React Query Cache Keys
// =============================================================================
// Centralized cache key management for consistent query invalidation

// =============================================================================
// SHOPPING LIST KEYS
// =============================================================================

export const shoppingListKeys = {
  all: ['shopping-lists'] as const,
  lists: (householdId: string) => [...shoppingListKeys.all, 'list', householdId] as const,
  list: (id: string) => [...shoppingListKeys.all, 'detail', id] as const,
  active: (householdId: string) => [...shoppingListKeys.all, 'active', householdId] as const,
  items: (listId: string) => [...shoppingListKeys.all, 'items', listId] as const,
  item: (id: string) => [...shoppingListKeys.all, 'item', id] as const,
} as const;

// =============================================================================
// PANTRY KEYS
// =============================================================================

export const pantryKeys = {
  all: ['pantry-items'] as const,
  items: (householdId: string) => [...pantryKeys.all, 'list', householdId] as const,
  item: (id: string) => [...pantryKeys.all, 'detail', id] as const,
  expiring: (householdId: string) => [...pantryKeys.all, 'expiring', householdId] as const,
  categories: (householdId: string) => [...pantryKeys.all, 'categories', householdId] as const,
} as const;

// =============================================================================
// RECIPE KEYS
// =============================================================================

export const recipeKeys = {
  all: ['recipes'] as const,
  lists: (householdId: string) => [...recipeKeys.all, 'list', householdId] as const,
  list: (id: string) => [...recipeKeys.all, 'detail', id] as const,
  public: () => [...recipeKeys.all, 'public'] as const,
  ingredients: (recipeId: string) => [...recipeKeys.all, 'ingredients', recipeId] as const,
  categories: () => [...recipeKeys.all, 'categories'] as const,
} as const;

// =============================================================================
// INGREDIENT KEYS
// =============================================================================

export const ingredientKeys = {
  all: ['ingredients'] as const,
  lists: () => [...ingredientKeys.all, 'list'] as const,
  list: (id: string) => [...ingredientKeys.all, 'detail', id] as const,
  categories: () => [...ingredientKeys.all, 'categories'] as const,
  search: (query: string) => [...ingredientKeys.all, 'search', query] as const,
} as const;

// =============================================================================
// HOUSEHOLD KEYS
// =============================================================================

export const householdKeys = {
  all: ['households'] as const,
  list: (id: string) => [...householdKeys.all, 'detail', id] as const,
  members: (householdId: string) => [...householdKeys.all, 'members', householdId] as const,
  current: () => [...householdKeys.all, 'current'] as const,
} as const;

// =============================================================================
// MEAL PLAN KEYS
// =============================================================================

export const mealPlanKeys = {
  all: ['meal-plans'] as const,
  lists: (householdId: string) => [...mealPlanKeys.all, 'list', householdId] as const,
  list: (id: string) => [...mealPlanKeys.all, 'detail', id] as const,
  week: (householdId: string, weekStart: string) => [...mealPlanKeys.all, 'week', householdId, weekStart] as const,
  day: (householdId: string, date: string) => [...mealPlanKeys.all, 'day', householdId, date] as const,
} as const;

// =============================================================================
// CONSUMPTION LOG KEYS
// =============================================================================

export const consumptionKeys = {
  all: ['consumption-logs'] as const,
  lists: (householdId: string) => [...consumptionKeys.all, 'list', householdId] as const,
  list: (id: string) => [...consumptionKeys.all, 'detail', id] as const,
  recent: (householdId: string) => [...consumptionKeys.all, 'recent', householdId] as const,
  stats: (householdId: string) => [...consumptionKeys.all, 'stats', householdId] as const,
} as const;

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Get all cache keys that should be invalidated when a household changes
 */
export function getHouseholdInvalidationKeys(householdId: string) {
  return [
    shoppingListKeys.lists(householdId),
    shoppingListKeys.active(householdId),
    pantryKeys.items(householdId),
    pantryKeys.expiring(householdId),
    pantryKeys.categories(householdId),
    recipeKeys.lists(householdId),
    mealPlanKeys.lists(householdId),
    consumptionKeys.lists(householdId),
    consumptionKeys.recent(householdId),
    consumptionKeys.stats(householdId),
  ];
}

/**
 * Get all cache keys that should be invalidated when pantry items change
 */
export function getPantryInvalidationKeys(householdId: string) {
  return [
    pantryKeys.items(householdId),
    pantryKeys.expiring(householdId),
    pantryKeys.categories(householdId),
    // Also invalidate shopping lists since they depend on pantry stock
    shoppingListKeys.lists(householdId),
    shoppingListKeys.active(householdId),
  ];
}

/**
 * Get all cache keys that should be invalidated when shopping lists change
 */
export function getShoppingListInvalidationKeys(householdId: string) {
  return [
    shoppingListKeys.lists(householdId),
    shoppingListKeys.active(householdId),
    // Also invalidate pantry if items were purchased
    pantryKeys.items(householdId),
  ];
}

/**
 * Get all cache keys that should be invalidated when recipes change
 */
export function getRecipeInvalidationKeys(householdId: string) {
  return [
    recipeKeys.lists(householdId),
    // Also invalidate shopping lists since they depend on recipes
    shoppingListKeys.lists(householdId),
    shoppingListKeys.active(householdId),
  ];
}
