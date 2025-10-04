import '../entities/shopping_list.dart';
import '../../core/utils/result.dart';

/// Shopping list repository interface
abstract class ShoppingListRepository {
  /// Get shopping lists for a household
  Future<Result<List<ShoppingList>>> getShoppingLists(String householdId);
  
  /// Get shopping list by ID
  Future<Result<ShoppingList>> getShoppingList(String id);
  
  /// Create a new shopping list
  Future<Result<ShoppingList>> createShoppingList({
    required String householdId,
    required String name,
    String? description,
  });
  
  /// Update a shopping list
  Future<Result<ShoppingList>> updateShoppingList({
    required String id,
    String? name,
    String? description,
    String? status,
  });
  
  /// Delete a shopping list
  Future<Result<void>> deleteShoppingList(String id);
  
  /// Get shopping list items
  Future<Result<List<ShoppingListItem>>> getShoppingListItems(String shoppingListId);
  
  /// Add item to shopping list
  Future<Result<ShoppingListItem>> addShoppingListItem({
    required String shoppingListId,
    String? ingredientId,
    String? freeTextName,
    required double quantity,
    required String unit,
    String? store,
    String? aisle,
    String? notes,
  });
  
  /// Update shopping list item
  Future<Result<ShoppingListItem>> updateShoppingListItem({
    required String id,
    double? quantity,
    String? unit,
    bool? isPurchased,
    String? store,
    String? aisle,
    String? notes,
  });
  
  /// Delete shopping list item
  Future<Result<void>> deleteShoppingListItem(String id);
}
