import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/recipe.dart';

class RecipeService {
  RecipeService({required this.baseUrl});

  final String baseUrl;

  Future<List<Recipe>> getRecipes({String? householdId}) async {
    final uri = Uri.parse('$baseUrl/api/recipes').replace(
      queryParameters: householdId != null ? {'householdId': householdId} : null,
    );
    final response = await http.get(uri);
    _ensureOk(response);
    
    final List<dynamic> jsonList = jsonDecode(response.body) as List<dynamic>;
    return jsonList.map((json) => Recipe.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<Recipe> getRecipe(String id) async {
    final uri = Uri.parse('$baseUrl/api/recipes/$id');
    final response = await http.get(uri);
    _ensureOk(response);
    
    final Map<String, dynamic> json = jsonDecode(response.body) as Map<String, dynamic>;
    return Recipe.fromJson(json);
  }

  Future<Recipe> createRecipe(Recipe recipe) async {
    final uri = Uri.parse('$baseUrl/api/recipes');
    final response = await http.post(
      uri,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(recipe.toJson()),
    );
    _ensureOk(response, expected: 201);
    
    final Map<String, dynamic> json = jsonDecode(response.body) as Map<String, dynamic>;
    return Recipe.fromJson(json);
  }

  Future<Recipe> updateRecipe(String id, Recipe recipe) async {
    final uri = Uri.parse('$baseUrl/api/recipes/$id');
    final response = await http.put(
      uri,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(recipe.toJson()),
    );
    _ensureOk(response);
    
    final Map<String, dynamic> json = jsonDecode(response.body) as Map<String, dynamic>;
    return Recipe.fromJson(json);
  }

  Future<void> deleteRecipe(String id) async {
    final uri = Uri.parse('$baseUrl/api/recipes/$id');
    final response = await http.delete(uri);
    _ensureOk(response, expected: 204);
  }

  void _ensureOk(http.Response response, {int expected = 200}) {
    if (response.statusCode != expected) {
      throw Exception('HTTP ${response.statusCode}: ${response.body}');
    }
  }
}
