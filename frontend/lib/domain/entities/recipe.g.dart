// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'recipe.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$RecipeImpl _$$RecipeImplFromJson(Map<String, dynamic> json) => _$RecipeImpl(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      instructions: json['instructions'] as String,
      servings: (json['servings'] as num?)?.toInt() ?? 1,
      prepTime: (json['prepTime'] as num?)?.toInt(),
      cookTime: (json['cookTime'] as num?)?.toInt(),
      tags: json['tags'] as String?,
      isPublic: json['isPublic'] as bool? ?? false,
      imageUrl: json['imageUrl'] as String?,
      householdId: json['householdId'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );

Map<String, dynamic> _$$RecipeImplToJson(_$RecipeImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'title': instance.title,
      'description': instance.description,
      'instructions': instance.instructions,
      'servings': instance.servings,
      'prepTime': instance.prepTime,
      'cookTime': instance.cookTime,
      'tags': instance.tags,
      'isPublic': instance.isPublic,
      'imageUrl': instance.imageUrl,
      'householdId': instance.householdId,
      'createdAt': instance.createdAt.toIso8601String(),
      'updatedAt': instance.updatedAt.toIso8601String(),
    };

_$RecipeIngredientImpl _$$RecipeIngredientImplFromJson(
        Map<String, dynamic> json) =>
    _$RecipeIngredientImpl(
      id: json['id'] as String,
      recipeId: json['recipeId'] as String,
      ingredientId: json['ingredientId'] as String?,
      freeTextName: json['freeTextName'] as String?,
      requiredQuantity: (json['requiredQuantity'] as num).toDouble(),
      unit: json['unit'] as String,
      isOptional: json['isOptional'] as bool? ?? false,
      notes: json['notes'] as String?,
      order: (json['order'] as num?)?.toInt() ?? 0,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );

Map<String, dynamic> _$$RecipeIngredientImplToJson(
        _$RecipeIngredientImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'recipeId': instance.recipeId,
      'ingredientId': instance.ingredientId,
      'freeTextName': instance.freeTextName,
      'requiredQuantity': instance.requiredQuantity,
      'unit': instance.unit,
      'isOptional': instance.isOptional,
      'notes': instance.notes,
      'order': instance.order,
      'createdAt': instance.createdAt.toIso8601String(),
      'updatedAt': instance.updatedAt.toIso8601String(),
    };
