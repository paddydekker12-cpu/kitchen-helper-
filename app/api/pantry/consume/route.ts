import { NextRequest } from 'next/server';
import { getUserId } from '../../../src/lib/auth/getUser';
import { 
  ok, 
  badRequest, 
  unauthorized, 
  serverError, 
  handleRouteError 
} from '../../../src/lib/http/json';
import { PantryConsumeInputSchema } from '../../../src/lib/validation/pantry';
import { PantryService } from '../../../src/services/pantry';

const pantryService = new PantryService();

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    const body = await request.json();
    
    // Validate input
    const validatedInput = PantryConsumeInputSchema.parse(body);
    
    const result = await pantryService.consumeItem(userId, validatedInput);
    
    return ok(result);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    if (error instanceof Error && error.message.includes('ConversionError')) {
      return badRequest(error.message);
    }
    return handleRouteError(error);
  }
}
