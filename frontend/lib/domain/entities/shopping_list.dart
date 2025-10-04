import 'package:freezed_annotation/freezed_annotation.dart';

part 'shopping_list.freezed.dart';
part 'shopping_list.g.dart';

/// Shopping list entity
@freezed
class ShoppingList with _$ShoppingList {
  const factory ShoppingList({
    required String id,
    required String householdId,
    required String name,
    String? description,
    @Default('DRAFT') String status,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _ShoppingList;
  
  factory ShoppingList.fromJson(Map<String, dynamic> json) => _$ShoppingListFromJson(json);
}

/// Shopping list item entity
@freezed
class ShoppingListItem with _$ShoppingListItem {
  const factory ShoppingListItem({
    required String id,
    required String shoppingListId,
    String? ingredientId,
    String? freeTextName,
    required double quantity,
    required String unit,
    @Default(false) bool isPurchased,
    String? store,
    String? aisle,
    String? notes,
    @Default(0) int order,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _ShoppingListItem;
  
  factory ShoppingListItem.fromJson(Map<String, dynamic> json) => _$ShoppingListItemFromJson(json);
}
