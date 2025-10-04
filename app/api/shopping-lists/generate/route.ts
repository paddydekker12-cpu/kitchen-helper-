import { NextRequest } from 'next/server';
import { getUserId } from '../../../src/lib/auth/getUser';
import { 
  ok, 
  badRequest, 
  unauthorized, 
  serverError, 
  handleRouteError 
} from '../../../src/lib/http/json';
import { GenerateListInputSchema } from '../../../src/lib/validation/shopping';
import { ShoppingService } from '../../../src/services/shopping';

const shoppingService = new ShoppingService();

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    const body = await request.json();
    
    // Validate input
    const validatedInput = GenerateListInputSchema.parse(body);
    
    const generatedList = await shoppingService.generateList(userId, validatedInput);
    
    return ok(generatedList);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    if (error instanceof Error && error.message.includes('Household not found')) {
      return badRequest(error.message);
    }
    if (error instanceof Error && error.message.includes('No accessible recipes found')) {
      return badRequest(error.message);
    }
    return handleRouteError(error);
  }
}