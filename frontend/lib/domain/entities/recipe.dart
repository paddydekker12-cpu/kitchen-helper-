import 'package:freezed_annotation/freezed_annotation.dart';

part 'recipe.freezed.dart';
part 'recipe.g.dart';

/// Recipe entity
@freezed
class Recipe with _$Recipe {
  const factory Recipe({
    required String id,
    required String title,
    String? description,
    required String instructions,
    @Default(1) int servings,
    int? prepTime,
    int? cookTime,
    String? tags,
    @Default(false) bool isPublic,
    String? imageUrl,
    String? householdId,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _Recipe;
  
  factory Recipe.fromJson(Map<String, dynamic> json) => _$RecipeFromJson(json);
}

/// Recipe ingredient entity
@freezed
class RecipeIngredient with _$RecipeIngredient {
  const factory RecipeIngredient({
    required String id,
    required String recipeId,
    String? ingredientId,
    String? freeTextName,
    required double requiredQuantity,
    required String unit,
    @Default(false) bool isOptional,
    String? notes,
    @Default(0) int order,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _RecipeIngredient;
  
  factory RecipeIngredient.fromJson(Map<String, dynamic> json) => _$RecipeIngredientFromJson(json);
}
