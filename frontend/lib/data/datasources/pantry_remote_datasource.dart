import 'package:dio/dio.dart';
import '../../core/network/api_client.dart';
import '../../core/error/exceptions.dart';
import '../../domain/entities/pantry_item.dart';

/// Remote data source for pantry operations
abstract class PantryRemoteDataSource {
  Future<List<PantryItem>> getPantryItems(String householdId);
  Future<PantryItem> addPantryItem(Map<String, dynamic> data);
  Future<PantryItem> updatePantryItem(String id, Map<String, dynamic> data);
  Future<void> deletePantryItem(String id);
  Future<List<IngredientMaster>> getIngredients({
    String? search,
    String? category,
  });
}

/// Implementation of PantryRemoteDataSource
class PantryRemoteDataSourceImpl implements PantryRemoteDataSource {
  final ApiClient _apiClient;
  
  PantryRemoteDataSourceImpl(this._apiClient);
  
  @override
  Future<List<PantryItem>> getPantryItems(String householdId) async {
    try {
      final response = await _apiClient.get('/pantry', queryParameters: {
        'householdId': householdId,
      });
      
      if (response.statusCode == 200) {
        final List<dynamic> items = response.data;
        return items.map((item) => PantryItem.fromJson(item)).toList();
      } else {
        throw ServerException('Failed to get pantry items');
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Failed to get pantry items');
    }
  }
  
  @override
  Future<PantryItem> addPantryItem(Map<String, dynamic> data) async {
    try {
      final response = await _apiClient.post('/pantry', data: data);
      
      if (response.statusCode == 201) {
        return PantryItem.fromJson(response.data);
      } else {
        throw ServerException('Failed to add pantry item');
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Failed to add pantry item');
    }
  }
  
  @override
  Future<PantryItem> updatePantryItem(String id, Map<String, dynamic> data) async {
    try {
      final response = await _apiClient.patch('/pantry/$id', data: data);
      
      if (response.statusCode == 200) {
        return PantryItem.fromJson(response.data);
      } else {
        throw ServerException('Failed to update pantry item');
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Failed to update pantry item');
    }
  }
  
  @override
  Future<void> deletePantryItem(String id) async {
    try {
      final response = await _apiClient.delete('/pantry/$id');
      
      if (response.statusCode != 204) {
        throw ServerException('Failed to delete pantry item');
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Failed to delete pantry item');
    }
  }
  
  @override
  Future<List<IngredientMaster>> getIngredients({
    String? search,
    String? category,
  }) async {
    try {
      final queryParams = <String, dynamic>{};
      if (search != null) queryParams['search'] = search;
      if (category != null) queryParams['category'] = category;
      
      final response = await _apiClient.get('/ingredients', queryParameters: queryParams);
      
      if (response.statusCode == 200) {
        final List<dynamic> ingredients = response.data;
        return ingredients.map((ingredient) => IngredientMaster.fromJson(ingredient)).toList();
      } else {
        throw ServerException('Failed to get ingredients');
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Failed to get ingredients');
    }
  }
}
