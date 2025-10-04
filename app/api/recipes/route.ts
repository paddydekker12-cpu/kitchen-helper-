import { NextRequest } from 'next/server';
import { getUserId } from '../../../src/lib/auth/getUser';
import { 
  ok, 
  badRequest, 
  unauthorized, 
  serverError, 
  handleRouteError 
} from '../../../src/lib/http/json';
import { 
  RecipeSearchFiltersSchema, 
  RecipeCreateInputSchema 
} from '../../../src/lib/validation/recipes';
import { RecipeService } from '../../../src/services/recipes';

const recipeService = new RecipeService();

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    const { searchParams } = new URL(request.url);
    
    // Parse and validate filters
    const filters = {
      q: searchParams.get('q') || undefined,
      tags: searchParams.get('tags')?.split(',').filter(Boolean) || undefined,
      isPublic: searchParams.get('isPublic') === 'true' || undefined,
      householdId: searchParams.get('householdId') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 25,
      cursor: searchParams.get('cursor') || undefined,
    };

    const validatedFilters = RecipeSearchFiltersSchema.parse(filters);
    
    const recipes = await recipeService.searchRecipes(userId, validatedFilters);
    
    return ok(recipes);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    const body = await request.json();
    
    // Validate input
    const validatedInput = RecipeCreateInputSchema.parse(body);
    
    const recipe = await recipeService.createRecipe(userId, validatedInput);
    
    return ok(recipe);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    if (error instanceof Error && error.message.includes('Household not found')) {
      return badRequest(error.message);
    }
    return handleRouteError(error);
  }
}