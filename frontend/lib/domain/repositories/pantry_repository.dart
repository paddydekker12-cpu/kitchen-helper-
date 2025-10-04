import '../entities/pantry_item.dart';
import '../../core/utils/result.dart';

/// Pantry repository interface
abstract class PantryRepository {
  /// Get pantry items for a household
  Future<Result<List<PantryItem>>> getPantryItems(String householdId);
  
  /// Add a new pantry item
  Future<Result<PantryItem>> addPantryItem({
    required String householdId,
    String? ingredientId,
    String? freeTextName,
    required double quantity,
    required String unit,
    String? location,
    DateTime? expiryDate,
    String? barcode,
    String? notes,
  });
  
  /// Update a pantry item
  Future<Result<PantryItem>> updatePantryItem({
    required String id,
    double? quantity,
    String? unit,
    String? location,
    DateTime? expiryDate,
    String? notes,
  });
  
  /// Delete a pantry item
  Future<Result<void>> deletePantryItem(String id);
  
  /// Get ingredient master data
  Future<Result<List<IngredientMaster>>> getIngredients({
    String? search,
    String? category,
  });
}
