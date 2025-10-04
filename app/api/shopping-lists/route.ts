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
  ShoppingListFiltersSchema, 
  ShoppingListCreateInputSchema 
} from '../../../src/lib/validation/shopping';
import { ShoppingService } from '../../../src/services/shopping';

const shoppingService = new ShoppingService();

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    const { searchParams } = new URL(request.url);
    
    // Parse and validate filters
    const filters = {
      householdId: searchParams.get('householdId') || undefined,
      status: searchParams.get('status') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 25,
      cursor: searchParams.get('cursor') || undefined,
    };

    const validatedFilters = ShoppingListFiltersSchema.parse(filters);
    
    const lists = await shoppingService.listLists(userId, validatedFilters);
    
    return ok(lists);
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
    const validatedInput = ShoppingListCreateInputSchema.parse(body);
    
    const list = await shoppingService.createList(userId, validatedInput);
    
    return ok(list);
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
