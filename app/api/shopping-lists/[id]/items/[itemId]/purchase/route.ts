import { NextRequest } from 'next/server';
import { getUserId } from '../../../../src/lib/auth/getUser';
import { 
  ok, 
  badRequest, 
  unauthorized, 
  notFound, 
  serverError, 
  handleRouteError 
} from '../../../../src/lib/http/json';
import { ShoppingService } from '../../../../src/services/shopping';

const shoppingService = new ShoppingService();

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string; itemId: string } }
) {
  try {
    const userId = await getUserId(request);
    const body = await request.json();
    
    // Optional: allow custom quantity and expiry date
    const { quantity, expiryDate, location = 'PANTRY' } = body || {};
    
    const result = await shoppingService.markItemPurchased(
      userId, 
      params.id, 
      params.itemId,
      { quantity, expiryDate, location }
    );
    
    if (!result) {
      return notFound('Shopping list item not found');
    }
    
    return ok(result);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    if (error instanceof Error && error.message.includes('not found')) {
      return notFound(error.message);
    }
    return handleRouteError(error);
  }
}
