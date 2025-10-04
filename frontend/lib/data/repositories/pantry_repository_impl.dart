import '../../core/error/failures.dart' as failures;
import '../../core/error/exceptions.dart';
import '../../core/network/network_info.dart';
import '../../core/utils/result.dart';
import '../../domain/entities/pantry_item.dart';
import '../../domain/repositories/pantry_repository.dart';
import '../datasources/pantry_remote_datasource.dart';

/// Implementation of PantryRepository
class PantryRepositoryImpl implements PantryRepository {
  final PantryRemoteDataSource _remoteDataSource;
  final NetworkInfo _networkInfo;
  
  PantryRepositoryImpl(
    this._remoteDataSource,
    this._networkInfo,
  );
  
  @override
  Future<Result<List<PantryItem>>> getPantryItems(String householdId) async {
    if (await _networkInfo.isConnected) {
      try {
        final items = await _remoteDataSource.getPantryItems(householdId);
        return Result.success(items);
      } catch (e) {
        return Result.failure(_mapExceptionToFailure(e));
      }
    } else {
      return const Result.failure(failures.NetworkFailure(message: 'No internet connection'));
    }
  }
  
  @override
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
  }) async {
    if (await _networkInfo.isConnected) {
      try {
        final data = {
          'householdId': householdId,
          if (ingredientId != null) 'ingredientId': ingredientId,
          if (freeTextName != null) 'freeTextName': freeTextName,
          'quantity': quantity,
          'unit': unit,
          if (location != null) 'location': location,
          if (expiryDate != null) 'expiryDate': expiryDate.toIso8601String(),
          if (barcode != null) 'barcode': barcode,
          if (notes != null) 'notes': notes,
        };
        
        final item = await _remoteDataSource.addPantryItem(data);
        return Result.success(item);
      } catch (e) {
        return Result.failure(_mapExceptionToFailure(e));
      }
    } else {
      return const Result.failure(failures.NetworkFailure(message: 'No internet connection'));
    }
  }
  
  @override
  Future<Result<PantryItem>> updatePantryItem({
    required String id,
    double? quantity,
    String? unit,
    String? location,
    DateTime? expiryDate,
    String? notes,
  }) async {
    if (await _networkInfo.isConnected) {
      try {
        final data = <String, dynamic>{};
        if (quantity != null) data['quantity'] = quantity;
        if (unit != null) data['unit'] = unit;
        if (location != null) data['location'] = location;
        if (expiryDate != null) data['expiryDate'] = expiryDate.toIso8601String();
        if (notes != null) data['notes'] = notes;
        
        final item = await _remoteDataSource.updatePantryItem(id, data);
        return Result.success(item);
      } catch (e) {
        return Result.failure(_mapExceptionToFailure(e));
      }
    } else {
      return const Result.failure(failures.NetworkFailure(message: 'No internet connection'));
    }
  }
  
  @override
  Future<Result<void>> deletePantryItem(String id) async {
    if (await _networkInfo.isConnected) {
      try {
        await _remoteDataSource.deletePantryItem(id);
        return const Result.success(null);
      } catch (e) {
        return Result.failure(_mapExceptionToFailure(e));
      }
    } else {
      return const Result.failure(failures.NetworkFailure(message: 'No internet connection'));
    }
  }
  
  @override
  Future<Result<List<IngredientMaster>>> getIngredients({
    String? search,
    String? category,
  }) async {
    if (await _networkInfo.isConnected) {
      try {
        final ingredients = await _remoteDataSource.getIngredients(
          search: search,
          category: category,
        );
        return Result.success(ingredients);
      } catch (e) {
        return Result.failure(_mapExceptionToFailure(e));
      }
    } else {
      return const Result.failure(failures.NetworkFailure(message: 'No internet connection'));
    }
  }
  
  failures.Failure _mapExceptionToFailure(dynamic exception) {
    if (exception is ServerException) {
      return failures.Failure.server(
        message: exception.message,
        statusCode: exception.statusCode,
      );
    } else if (exception is NetworkException) {
      return failures.Failure.network(message: exception.message);
    } else if (exception is ValidationException) {
      return failures.Failure.validation(
        message: exception.message,
        errors: exception.errors,
      );
    } else {
      return failures.Failure.unknown(message: exception.toString());
    }
  }
}
