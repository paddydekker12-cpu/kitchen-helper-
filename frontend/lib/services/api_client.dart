import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiClient {
  ApiClient({required this.baseUrl});

  final String baseUrl;

  Future<List<dynamic>> getItems({String? ownerId}) async {
    final uri = Uri.parse('$baseUrl/api/items').replace(queryParameters: ownerId != null ? {'ownerId': ownerId} : null);
    final res = await http.get(uri);
    _ensureOk(res);
    return jsonDecode(res.body) as List<dynamic>;
  }

  Future<Map<String, dynamic>> createItem(Map<String, dynamic> data) async {
    final uri = Uri.parse('$baseUrl/api/items');
    final res = await http.post(uri, headers: {'Content-Type': 'application/json'}, body: jsonEncode(data));
    _ensureOk(res, expected: 201);
    return jsonDecode(res.body) as Map<String, dynamic>;
  }

  void _ensureOk(http.Response res, {int expected = 200}) {
    if (res.statusCode != expected) {
      throw Exception('HTTP ${res.statusCode}: ${res.body}');
    }
  }
}
