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
import { RecipeCookInputSchema } from '../../../src/lib/validation/recipes';
import { RecipeService } from '../../../src/services/recipes';

const recipeService = new RecipeService();

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserId(request);
    const body = await request.json();
    
    // Validate input (empty object expected)
    const validatedInput = RecipeCookInputSchema.parse(body);
    
    const result = await recipeService.cookRecipe(userId, params.id);
    
    if (!result.success) {
      return ok({
        success: false,
        shortages: result.shortages,
        message: 'Insufficient ingredients to cook this recipe'
      });
    }
    
    return ok({
      success: true,
      message: 'Recipe cooked successfully!'
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    if (error instanceof Error && error.message === 'INSUFFICIENT_INGREDIENTS') {
      // This is handled by the service layer returning shortages
      return ok({
        success: false,
        message: 'Insufficient ingredients to cook this recipe'
      });
    }
    return handleRouteError(error);
  }
}