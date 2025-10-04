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
import { UpdateListItemInputSchema } from '../../../src/lib/validation/shopping';
import { ShoppingService } from '../../../src/services/shopping';

const shoppingService = new ShoppingService();

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; itemId: string } }
) {
  try {
    const userId = await getUserId(request);
    const body = await request.json();
    
    // Validate input
    const validatedInput = UpdateListItemInputSchema.parse(body);
    
    const updatedItem = await shoppingService.updateListItem(
      userId, 
      params.id, 
      params.itemId, 
      validatedInput
    );
    
    if (!updatedItem) {
      return notFound('Shopping list item not found');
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
  { params }: { params: { id: string; itemId: string } }
) {
  try {
    const userId = await getUserId(request);
    
    const deleted = await shoppingService.deleteListItem(userId, params.id, params.itemId);
    
    if (!deleted) {
      return notFound('Shopping list item not found');
    }
    
    return ok({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    return handleRouteError(error);
  }
}