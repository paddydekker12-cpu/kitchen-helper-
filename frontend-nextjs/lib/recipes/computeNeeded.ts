// =============================================================================
// Shopping List Computation Utilities
// =============================================================================
// Computes shopping list needs based on selected recipes and current pantry stock

import { convertUnit, canConvertUnits } from '@/lib/units/normalize';

// =============================================================================
// TYPES
// =============================================================================

export interface PantryItem {
  product_id: string;
  quantity: number;
  unit: string;
  name?: string;
  category?: string;
}

export interface RecipeIngredient {
  recipe_id: string;
  product_id: string;
  quantity: number;
  unit: string;
  name?: string;
  category?: string;
}

export interface ComputedNeed {
  product_id: string;
  name: string;
  category: string;
  needed_quantity: number;
  unit: string;
  pantry_quantity: number;
  pantry_unit: string;
  recipes: string[];
}

// =============================================================================
// MAIN COMPUTATION FUNCTION
// =============================================================================

/**
 * Computes shopping list needs based on selected recipes and pantry stock
 * @param recipeIds - Array of selected recipe IDs
 * @param pantrySnapshot - Current pantry items
 * @param recipeIngredients - Recipe ingredients data
 * @returns Array of computed needs with aggregated quantities
 */
export function computeNeeded(
  recipeIds: string[],
  pantrySnapshot: PantryItem[],
  recipeIngredients: RecipeIngredient[]
): ComputedNeed[] {
  // Filter ingredients for selected recipes only
  const selectedIngredients = recipeIngredients.filter(ingredient =>
    recipeIds.includes(ingredient.recipe_id)
  );

  // Group ingredients by product_id and aggregate quantities
  const aggregatedNeeds = new Map<string, {
    product_id: string;
    name: string;
    category: string;
    total_quantity: number;
    unit: string;
    recipes: string[];
  }>();

  for (const ingredient of selectedIngredients) {
    const key = ingredient.product_id;
    const existing = aggregatedNeeds.get(key);

    if (existing) {
      // Try to convert to same unit for aggregation
      if (canConvertUnits(existing.unit, ingredient.unit)) {
        try {
          const converted = convertUnit(ingredient.quantity, ingredient.unit, existing.unit);
          existing.total_quantity += converted.value;
        } catch {
          // If conversion fails, assume same unit
          existing.total_quantity += ingredient.quantity;
        }
      } else {
        // If units are incompatible, assume same unit
        existing.total_quantity += ingredient.quantity;
      }
      existing.recipes.push(ingredient.recipe_id);
    } else {
      aggregatedNeeds.set(key, {
        product_id: ingredient.product_id,
        name: ingredient.name || `Product ${ingredient.product_id}`,
        category: ingredient.category || 'other',
        total_quantity: ingredient.quantity,
        unit: ingredient.unit,
        recipes: [ingredient.recipe_id],
      });
    }
  }

  // Calculate shortages by comparing with pantry stock
  const computedNeeds: ComputedNeed[] = [];

  for (const [productId, need] of aggregatedNeeds) {
    // Find matching pantry items
    const pantryItem = pantrySnapshot.find(item => item.product_id === productId);
    
    let pantryQuantity = 0;
    let pantryUnit = need.unit;

    if (pantryItem) {
      pantryQuantity = pantryItem.quantity;
      pantryUnit = pantryItem.unit;

      // Try to convert pantry quantity to need unit for comparison
      if (canConvertUnits(pantryItem.unit, need.unit)) {
        try {
          const converted = convertUnit(pantryItem.quantity, pantryItem.unit, need.unit);
          pantryQuantity = converted.value;
          pantryUnit = need.unit;
        } catch {
          // If conversion fails, keep original values
        }
      }
    }

    // Calculate shortage
    const shortage = Math.max(0, need.total_quantity - pantryQuantity);

    // Only include items with positive shortage
    if (shortage > 0) {
      computedNeeds.push({
        product_id: productId,
        name: need.name,
        category: need.category,
        needed_quantity: shortage,
        unit: need.unit,
        pantry_quantity: pantryQuantity,
        pantry_unit: pantryUnit,
        recipes: [...new Set(need.recipes)], // Remove duplicates
      });
    }
  }

  // Sort by category, then by name
  computedNeeds.sort((a, b) => {
    if (a.category !== b.category) {
      return a.category.localeCompare(b.category);
    }
    return a.name.localeCompare(b.name);
  });

  return computedNeeds;
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Groups computed needs by category
 * @param needs - Array of computed needs
 * @returns Object with category as key and needs array as value
 */
export function groupNeedsByCategory(needs: ComputedNeed[]): Record<string, ComputedNeed[]> {
  return needs.reduce((groups, need) => {
    const category = need.category || 'other';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(need);
    return groups;
  }, {} as Record<string, ComputedNeed[]>);
}

/**
 * Calculates total estimated cost (placeholder for future implementation)
 * @param needs - Array of computed needs
 * @returns Total estimated cost
 */
export function calculateEstimatedCost(needs: ComputedNeed[]): number {
  // This is a placeholder - in a real implementation, you'd look up prices
  // from a product database or user's purchase history
  return needs.length * 5; // $5 per item estimate
}

/**
 * Validates that all required ingredients have valid data
 * @param needs - Array of computed needs
 * @returns Array of validation errors
 */
export function validateNeeds(needs: ComputedNeed[]): string[] {
  const errors: string[] = [];

  for (const need of needs) {
    if (!need.product_id) {
      errors.push(`Missing product_id for ${need.name}`);
    }
    if (!need.name || need.name.trim() === '') {
      errors.push(`Missing name for product ${need.product_id}`);
    }
    if (need.needed_quantity <= 0) {
      errors.push(`Invalid quantity for ${need.name}: ${need.needed_quantity}`);
    }
    if (!need.unit || need.unit.trim() === '') {
      errors.push(`Missing unit for ${need.name}`);
    }
  }

  return errors;
}

// =============================================================================
// CATEGORY CONSTANTS
// =============================================================================

export const PRODUCT_CATEGORIES = [
  'produce',
  'dairy',
  'meat',
  'bakery',
  'pantry',
  'frozen',
  'household',
  'other'
] as const;

export type ProductCategory = typeof PRODUCT_CATEGORIES[number];

/**
 * Gets a user-friendly category name
 * @param category - Category key
 * @returns User-friendly category name
 */
export function getCategoryDisplayName(category: string): string {
  const displayNames: Record<string, string> = {
    produce: 'Produce',
    dairy: 'Dairy & Eggs',
    meat: 'Meat & Seafood',
    bakery: 'Bakery',
    pantry: 'Pantry Staples',
    frozen: 'Frozen Foods',
    household: 'Household Items',
    other: 'Other',
  };

  return displayNames[category] || 'Other';
}

/**
 * Gets category sort order for consistent grouping
 * @param category - Category key
 * @returns Sort order number
 */
export function getCategorySortOrder(category: string): number {
  const sortOrder: Record<string, number> = {
    produce: 1,
    dairy: 2,
    meat: 3,
    bakery: 4,
    pantry: 5,
    frozen: 6,
    household: 7,
    other: 8,
  };

  return sortOrder[category] || 8;
}
