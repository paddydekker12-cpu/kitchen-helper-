import { Unit } from '../validation/pantry';

// Base DTO interfaces
export interface PantryItemDTO {
  id: string;
  productId?: string;
  customName?: string;
  productName?: string; // resolved from productId
  quantity: number;
  unit: Unit;
  location: 'pantry' | 'fridge' | 'freezer';
  expiryDate?: string; // ISO string
  barcode?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  householdId: string;
}

export interface RecipeIngredientDTO {
  id: string;
  productId?: string;
  freeText?: string;
  productName?: string; // resolved from productId
  requiredQty: number;
  unit: Unit;
  optional: boolean;
}

export interface RecipeDTO {
  id: string;
  title: string;
  description?: string;
  instructions: string;
  servings: number;
  tags: string[];
  isPublic: boolean;
  householdId?: string;
  cookability: CookabilityBadge;
  ingredients: RecipeIngredientDTO[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface ShoppingListItemDTO {
  id: string;
  productId?: string;
  freeText?: string;
  productName?: string; // resolved from productId
  quantity: number;
  unit: Unit;
  isPurchased: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShoppingListDTO {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'completed';
  householdId: string;
  items: ShoppingListItemDTO[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface ShortageDTO {
  pantryItemId?: string;
  productId?: string;
  freeText?: string;
  productName?: string;
  neededQty: number;
  unit: Unit;
  availableQty?: number; // current pantry quantity
}

export interface CookabilityBadge {
  percentage: number; // 0-100
  missingCount: number; // number of missing ingredients
  totalIngredients: number;
  canCook: boolean;
}

export interface ConsumptionLogDTO {
  id: string;
  pantryItemId: string;
  recipeId?: string;
  quantity: number;
  unit: Unit;
  consumedAt: string;
  notes?: string;
}

// Pagination DTOs
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    limit: number;
    cursor?: string;
    hasMore: boolean;
  };
}

// Error DTOs
export interface ValidationErrorDTO {
  field: string;
  message: string;
  code: string;
}

export interface ApiErrorDTO {
  code: string;
  message: string;
  details?: any;
  validationErrors?: ValidationErrorDTO[];
}

// Search and filter DTOs
export interface PantrySearchResultDTO extends PantryItemDTO {
  expiringSoon: boolean; // calculated field
  daysUntilExpiry?: number;
}

export interface RecipeSearchResultDTO extends RecipeDTO {
  // Additional search-specific fields can be added here
}

// Batch operation DTOs
export interface BatchUpsertResultDTO {
  created: PantryItemDTO[];
  updated: PantryItemDTO[];
  errors: Array<{
    index: number;
    error: string;
  }>;
}

export interface ConsumeResultDTO {
  success: boolean;
  shortages: ShortageDTO[];
  consumedItems: Array<{
    pantryItemId: string;
    consumedQty: number;
    remainingQty: number;
    unit: Unit;
  }>;
}

// Shopping list generation DTOs
export interface GeneratedShoppingListDTO extends ShoppingListDTO {
  generatedFrom: {
    recipeIds: string[];
    recipeNames: string[];
  };
  totalItems: number;
  estimatedCost?: number; // if product pricing is available
}
