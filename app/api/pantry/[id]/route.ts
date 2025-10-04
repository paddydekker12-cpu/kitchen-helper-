import { NextRequest } from 'next/server';
import { getUserId } from '../../../src/lib/auth/getUser';
import { 
  ok, 
  badRequest, 
  unauthorized, 
  notFound, 
  serverError, 
  handleRouteError 
} from '../../../src/lib/http/json';
import { PantryItemUpdateInputSchema } from '../../../src/lib/validation/pantry';
import { PantryService } from '../../../src/services/pantry';

const pantryService = new PantryService();

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserId(request);
    const body = await request.json();
    
    // Validate input
    const validatedInput = PantryItemUpdateInputSchema.parse(body);
    
    const updatedItem = await pantryService.updateItem(userId, params.id, validatedInput);
    
    if (!updatedItem) {
      return notFound('Pantry item not found');
    }
    
    return ok(updatedItem);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    return handleRouteError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserId(request);
    
    const deleted = await pantryService.deleteItem(userId, params.id);
    
    if (!deleted) {
      return notFound('Pantry item not found');
    }
    
    return ok({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    return handleRouteError(error);
  }
}
