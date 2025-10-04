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
  PantryListFiltersSchema, 
  PantryBatchUpsertInputSchema 
} from '../../../src/lib/validation/pantry';
import { PantryService } from '../../../src/services/pantry';

const pantryService = new PantryService();

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    const { searchParams } = new URL(request.url);
    
    // Parse and validate filters
    const filters = {
      location: searchParams.get('location') || undefined,
      expiringSoon: searchParams.get('expiringSoon') === 'true' || undefined,
      search: searchParams.get('search') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 25,
      cursor: searchParams.get('cursor') || undefined,
    };

    const validatedFilters = PantryListFiltersSchema.parse(filters);
    
    const items = await pantryService.listItems(userId, validatedFilters);
    
    return ok(items);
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
    const validatedInput = PantryBatchUpsertInputSchema.parse(body);
    
    // Extract householdId from first item (all items should be for same household)
    const householdId = validatedInput.items[0]?.householdId;
    if (!householdId) {
      return badRequest('householdId is required for pantry items');
    }
    
    const result = await pantryService.batchUpsert(userId, householdId, validatedInput.items);
    
    return ok(result);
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
