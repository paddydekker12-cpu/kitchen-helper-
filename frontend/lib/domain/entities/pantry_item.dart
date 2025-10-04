import 'package:freezed_annotation/freezed_annotation.dart';

part 'pantry_item.freezed.dart';
part 'pantry_item.g.dart';

/// Pantry item entity
@freezed
class PantryItem with _$PantryItem {
  const factory PantryItem({
    required String id,
    required String householdId,
    String? ingredientId,
    String? freeTextName,
    required double quantity,
    required String unit,
    @Default('PANTRY') String location,
    DateTime? expiryDate,
    String? barcode,
    String? notes,
    @Default(false) bool isDeleted,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _PantryItem;
  
  factory PantryItem.fromJson(Map<String, dynamic> json) => _$PantryItemFromJson(json);
}

/// Ingredient master entity
@freezed
class IngredientMaster with _$IngredientMaster {
  const factory IngredientMaster({
    required String id,
    required String name,
    required String defaultUnit,
    String? category,
    String? aliases,
    String? barcode,
    String? imageUrl,
    int? shelfLifeDays,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _IngredientMaster;
  
  factory IngredientMaster.fromJson(Map<String, dynamic> json) => _$IngredientMasterFromJson(json);
}
