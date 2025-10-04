import '../http_client.dart';
import '../models/pantry_item.dart';

class PantryService {
  Future<(List<PantryItem>, int)> list() async {
    try {
      final response = await httpClient.get('/api/pantry');
      final items = (response['items'] as List)
          .map((item) => PantryItem.fromJson(item as Map<String, dynamic>))
          .toList();
      final expiringSoonCount = response['expiringSoonCount'] as int;
      return (items, expiringSoonCount);
    } catch (e) {
      rethrow;
    }
  }

  Future<PantryItem> create({
    required String name,
    required double quantity,
    String? unit,
    String? category,
    DateTime? expiryDate,
  }) async {
    try {
      final body = {
        'name': name,
        'quantity': quantity,
        if (unit != null) 'unit': unit,
        if (category != null) 'category': category,
        if (expiryDate != null) 'expiryDate': expiryDate.toIso8601String(),
      };

      final response = await httpClient.post('/api/pantry', body);
      return PantryItem.fromJson(response as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  Future<PantryItem> update(
    String id, {
    String? name,
    double? quantity,
    String? unit,
    String? category,
    DateTime? expiryDate,
  }) async {
    try {
      final body = <String, dynamic>{};
      if (name != null) body['name'] = name;
      if (quantity != null) body['quantity'] = quantity;
      if (unit != null) body['unit'] = unit;
      if (category != null) body['category'] = category;
      if (expiryDate != null) body['expiryDate'] = expiryDate.toIso8601String();

      final response = await httpClient.patch('/api/pantry/$id', body);
      return PantryItem.fromJson(response as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  Future<void> remove(String id) async {
    try {
      await httpClient.delete('/api/pantry/$id');
    } catch (e) {
      rethrow;
    }
  }
}
