import { Prisma } from '@prisma/client';
import { 
  PantryItemDTO, 
  RecipeDTO, 
  RecipeIngredientDTO, 
  ShoppingListDTO, 
  ShoppingListItemDTO,
  CookabilityBadge,
  ShortageDTO,
  ConsumptionLogDTO,
  PantrySearchResultDTO,
  RecipeSearchResultDTO
} from './dto';
import { Unit } from '../validation/pantry';

// Helper to format dates to ISO strings
function formatDate(date: Date | null): string | undefined {
  return date ? date.toISOString() : undefined;
}

// Pantry item mappers
export function mapPantryItemToDTO(
  item: Prisma.PantryItemGetPayload<{
    include: { product: true }
  }>
): PantryItemDTO {
  return {
    id: item.id,
    productId: item.productId || undefined,
    customName: item.customName || undefined,
    productName: item.product?.name || undefined,
    quantity: item.quantity,
    unit: item.unit as Unit,
    location: item.location as 'pantry' | 'fridge' | 'freezer',
    expiryDate: formatDate(item.expiryDate),
    barcode: item.barcode || undefined,
    notes: item.notes || undefined,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    householdId: item.householdId,
  };
}

export function mapPantryItemToSearchResultDTO(
  item: Prisma.PantryItemGetPayload<{
    include: { product: true }
  }>
): PantrySearchResultDTO {
  const base = mapPantryItemToDTO(item);
  
  // Calculate expiring soon (within 7 days)
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const expiringSoon = item.expiryDate ? item.expiryDate <= sevenDaysFromNow : false;
  
  // Calculate days until expiry
  let daysUntilExpiry: number | undefined;
  if (item.expiryDate) {
    const diffTime = item.expiryDate.getTime() - now.getTime();
    daysUntilExpiry = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  
  return {
    ...base,
    expiringSoon,
    daysUntilExpiry,
  };
}

// Recipe ingredient mappers
export function mapRecipeIngredientToDTO(
  ingredient: Prisma.RecipeIngredientGetPayload<{
    include: { product: true }
  }>
): RecipeIngredientDTO {
  return {
    id: ingredient.id,
    productId: ingredient.productId || undefined,
    freeText: ingredient.freeText || undefined,
    productName: ingredient.product?.name || undefined,
    requiredQty: ingredient.requiredQty,
    unit: ingredient.unit as Unit,
    optional: ingredient.optional,
  };
}

// Recipe mappers
export function mapRecipeToDTO(
  recipe: Prisma.RecipeGetPayload<{
    include: { 
      ingredients: { 
        include: { product: true } 
      } 
    }
  }>,
  cookability?: CookabilityBadge
): RecipeDTO {
  return {
    id: recipe.id,
    title: recipe.title,
    description: recipe.description || undefined,
    instructions: recipe.instructions,
    servings: recipe.servings,
    tags: recipe.tags,
    isPublic: recipe.isPublic,
    householdId: recipe.householdId || undefined,
    cookability: cookability || {
      percentage: 0,
      missingCount: 0,
      totalIngredients: recipe.ingredients.length,
      canCook: false,
    },
    ingredients: recipe.ingredients.map(mapRecipeIngredientToDTO),
    createdAt: recipe.createdAt.toISOString(),
    updatedAt: recipe.updatedAt.toISOString(),
    createdBy: recipe.createdBy,
  };
}

export function mapRecipeToSearchResultDTO(
  recipe: Prisma.RecipeGetPayload<{
    include: { 
      ingredients: { 
        include: { product: true } 
      } 
    }
  }>,
  cookability?: CookabilityBadge
): RecipeSearchResultDTO {
  return mapRecipeToDTO(recipe, cookability);
}

// Shopping list item mappers
export function mapShoppingListItemToDTO(
  item: Prisma.ShoppingListItemGetPayload<{
    include: { product: true }
  }>
): ShoppingListItemDTO {
  return {
    id: item.id,
    productId: item.productId || undefined,
    freeText: item.freeText || undefined,
    productName: item.product?.name || undefined,
    quantity: item.quantity,
    unit: item.unit as Unit,
    isPurchased: item.isPurchased,
    notes: item.notes || undefined,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

// Shopping list mappers
export function mapShoppingListToDTO(
  list: Prisma.ShoppingListGetPayload<{
    include: { 
      items: { 
        include: { product: true } 
      } 
    }
  }>
): ShoppingListDTO {
  return {
    id: list.id,
    name: list.name,
    description: list.description || undefined,
    status: list.status as 'draft' | 'active' | 'completed',
    householdId: list.householdId,
    items: list.items.map(mapShoppingListItemToDTO),
    createdAt: list.createdAt.toISOString(),
    updatedAt: list.updatedAt.toISOString(),
    createdBy: list.createdBy,
  };
}

// Consumption log mappers
export function mapConsumptionLogToDTO(
  log: Prisma.ConsumptionLogGetPayload<{}>
): ConsumptionLogDTO {
  return {
    id: log.id,
    pantryItemId: log.pantryItemId,
    recipeId: log.recipeId || undefined,
    quantity: log.quantity,
    unit: log.unit as Unit,
    consumedAt: log.consumedAt.toISOString(),
    notes: log.notes || undefined,
  };
}

// Utility mappers for complex operations
export function createShortageDTO(
  pantryItemId: string | undefined,
  productId: string | undefined,
  freeText: string | undefined,
  productName: string | undefined,
  neededQty: number,
  unit: Unit,
  availableQty?: number
): ShortageDTO {
  return {
    pantryItemId,
    productId,
    freeText,
    productName,
    neededQty,
    unit,
    availableQty,
  };
}

export function createCookabilityBadge(
  availableIngredients: number,
  totalIngredients: number,
  missingIngredients: number
): CookabilityBadge {
  const percentage = totalIngredients > 0 ? Math.round((availableIngredients / totalIngredients) * 100) : 0;
  
  return {
    percentage,
    missingCount: missingIngredients,
    totalIngredients,
    canCook: missingIngredients === 0,
  };
}

// Batch operation result mappers
export function mapBatchUpsertResult(
  created: Prisma.PantryItemGetPayload<{ include: { product: true } }>[],
  updated: Prisma.PantryItemGetPayload<{ include: { product: true } }>[],
  errors: Array<{ index: number; error: string }>
) {
  return {
    created: created.map(mapPantryItemToDTO),
    updated: updated.map(mapPantryItemToDTO),
    errors,
  };
}
