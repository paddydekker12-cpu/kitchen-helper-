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
import { ShoppingListUpdateInputSchema } from '../../../src/lib/validation/shopping';
import { ShoppingService } from '../../../src/services/shopping';

const shoppingService = new ShoppingService();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserId(request);
    
    const list = await shoppingService.getList(userId, params.id);
    
    if (!list) {
      return notFound('Shopping list not found');
    }
    
    return ok(list);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    return handleRouteError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserId(request);
    const body = await request.json();
    
    // Validate input
    const validatedInput = ShoppingListUpdateInputSchema.parse(body);
    
    const updatedList = await shoppingService.updateList(userId, params.id, validatedInput);
    
    if (!updatedList) {
      return notFound('Shopping list not found');
    }
    
    return ok(updatedList);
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
    
    const deleted = await shoppingService.deleteList(userId, params.id);
    
    if (!deleted) {
      return notFound('Shopping list not found');
    }
    
    return ok({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    return handleRouteError(error);
  }
}
