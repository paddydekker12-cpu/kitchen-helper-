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
import { RecipeUpdateInputSchema } from '../../../src/lib/validation/recipes';
import { RecipeService } from '../../../src/services/recipes';

const recipeService = new RecipeService();

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserId(request);
    const body = await request.json();
    
    // Validate input
    const validatedInput = RecipeUpdateInputSchema.parse(body);
    
    const updatedRecipe = await recipeService.updateRecipe(userId, params.id, validatedInput);
    
    if (!updatedRecipe) {
      return notFound('Recipe not found');
    }
    
    return ok(updatedRecipe);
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
    
    const deleted = await recipeService.deleteRecipe(userId, params.id);
    
    if (!deleted) {
      return notFound('Recipe not found');
    }
    
    return ok({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    return handleRouteError(error);
  }
}
