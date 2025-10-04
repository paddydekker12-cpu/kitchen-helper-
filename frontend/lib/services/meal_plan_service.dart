import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/meal_plan.dart';

class MealPlanService {
  MealPlanService({required this.baseUrl});

  final String baseUrl;

  Future<List<MealPlan>> getMealPlans({
    String? householdId,
    DateTime? date,
    MealType? mealType,
  }) async {
    final queryParams = <String, String>{};
    if (householdId != null) queryParams['householdId'] = householdId;
    if (date != null) queryParams['date'] = date.toIso8601String();
    if (mealType != null) queryParams['mealType'] = mealType.value;

    final uri = Uri.parse('$baseUrl/api/meal-plans').replace(queryParameters: queryParams);
    final response = await http.get(uri);
    _ensureOk(response);
    
    final List<dynamic> jsonList = jsonDecode(response.body) as List<dynamic>;
    return jsonList.map((json) => MealPlan.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<MealPlan> createMealPlan(MealPlan mealPlan) async {
    final uri = Uri.parse('$baseUrl/api/meal-plans');
    final response = await http.post(
      uri,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(mealPlan.toJson()),
    );
    _ensureOk(response, expected: 201);
    
    final Map<String, dynamic> json = jsonDecode(response.body) as Map<String, dynamic>;
    return MealPlan.fromJson(json);
  }

  Future<MealPlan> updateMealPlan(String id, MealPlan mealPlan) async {
    final uri = Uri.parse('$baseUrl/api/meal-plans/$id');
    final response = await http.put(
      uri,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(mealPlan.toJson()),
    );
    _ensureOk(response);
    
    final Map<String, dynamic> json = jsonDecode(response.body) as Map<String, dynamic>;
    return MealPlan.fromJson(json);
  }

  Future<void> deleteMealPlan(String id) async {
    final uri = Uri.parse('$baseUrl/api/meal-plans/$id');
    final response = await http.delete(uri);
    _ensureOk(response, expected: 204);
  }

  void _ensureOk(http.Response response, {int expected = 200}) {
    if (response.statusCode != expected) {
      throw Exception('HTTP ${response.statusCode}: ${response.body}');
    }
  }
}
