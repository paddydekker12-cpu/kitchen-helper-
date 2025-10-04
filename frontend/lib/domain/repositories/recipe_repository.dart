import '../entities/recipe.dart';
import '../../core/utils/result.dart';

/// Recipe repository interface
abstract class RecipeRepository {
  /// Get recipes for a household
  Future<Result<List<Recipe>>> getRecipes(String householdId);
  
  /// Get public recipes
  Future<Result<List<Recipe>>> getPublicRecipes({
    String? search,
    int? limit,
  });
  
  /// Generate recipes from ingredients
  Future<Result<List<Recipe>>> generateRecipes({
    required List<String> ingredients,
    int? limit,
  });
  
  /// Get recipe by ID
  Future<Result<Recipe>> getRecipe(String id);
  
  /// Create a new recipe
  Future<Result<Recipe>> createRecipe({
    required String title,
    String? description,
    required String instructions,
    int? servings,
    int? prepTime,
    int? cookTime,
    String? tags,
    String? imageUrl,
    String? householdId,
  });
  
  /// Update a recipe
  Future<Result<Recipe>> updateRecipe({
    required String id,
    String? title,
    String? description,
    String? instructions,
    int? servings,
    int? prepTime,
    int? cookTime,
    String? tags,
    String? imageUrl,
  });
  
  /// Delete a recipe
  Future<Result<void>> deleteRecipe(String id);
}
