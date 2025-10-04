import 'package:flutter/foundation.dart';
import '../models/meal_plan.dart';
import '../models/recipe.dart';
import '../services/meal_plan_service.dart';
import '../services/recipe_service.dart';
import '../env.dart';

class MealPlanProvider extends ChangeNotifier {
  MealPlanService? _mealPlanService;
  RecipeService? _recipeService;

  final Map<String, List<MealPlan>> _mealPlansByDate = {};
  final List<Recipe> _recipes = [];
  
  bool _isLoading = false;
  String? _error;

  // Getters
  bool get isLoading => _isLoading;
  String? get error => _error;
  List<Recipe> get recipes => List.unmodifiable(_recipes);

  List<MealPlan> getMealPlansForDate(DateTime date) {
    final dateKey = _getDateKey(date);
    return _mealPlansByDate[dateKey] ?? [];
  }

  MealPlan? getMealPlanForDateAndType(DateTime date, MealType mealType) {
    final mealPlans = getMealPlansForDate(date);
    try {
      return mealPlans.firstWhere((plan) => plan.mealType == mealType);
    } catch (e) {
      return null;
    }
  }

  List<MealPlan> getMealPlansForWeek(DateTime startDate) {
    final List<MealPlan> weekPlans = [];
    for (int i = 0; i < 7; i++) {
      final date = startDate.add(Duration(days: i));
      weekPlans.addAll(getMealPlansForDate(date));
    }
    return weekPlans;
  }

  // Initialize services
  Future<void> _initializeServices() async {
    if (_mealPlanService == null || _recipeService == null) {
      final baseUrl = await Env.apiBaseUrl();
      _mealPlanService = MealPlanService(baseUrl: baseUrl);
      _recipeService = RecipeService(baseUrl: baseUrl);
    }
  }

  // Load meal plans for a specific date range
  Future<void> loadMealPlans({
    required String householdId,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    await _initializeServices();
    _setLoading(true);
    _error = null;

    try {
      final mealPlans = await _mealPlanService!.getMealPlans(householdId: householdId);
      
      // Group meal plans by date
      _mealPlansByDate.clear();
      for (final mealPlan in mealPlans) {
        final dateKey = _getDateKey(mealPlan.date);
        _mealPlansByDate[dateKey] ??= [];
        _mealPlansByDate[dateKey]!.add(mealPlan);
      }

      notifyListeners();
    } catch (e) {
      _error = e.toString();
      notifyListeners();
    } finally {
      _setLoading(false);
    }
  }

  // Load recipes
  Future<void> loadRecipes({String? householdId}) async {
    await _initializeServices();
    try {
      _recipes.clear();
      _recipes.addAll(await _recipeService!.getRecipes(householdId: householdId));
      notifyListeners();
    } catch (e) {
      _error = e.toString();
      notifyListeners();
    }
  }

  // Create a new meal plan
  Future<MealPlan?> createMealPlan({
    required String householdId,
    required DateTime date,
    required MealType mealType,
    String? recipeId,
    String? recipeTitle,
    int servings = 1,
    String? notes,
  }) async {
    await _initializeServices();
    _setLoading(true);
    _error = null;

    try {
      final mealPlan = MealPlan(
        id: '', // Will be set by the server
        householdId: householdId,
        date: date,
        mealType: mealType,
        recipeId: recipeId,
        recipeTitle: recipeTitle,
        servings: servings,
        notes: notes,
      );

      final created = await _mealPlanService!.createMealPlan(mealPlan);
      
      // Add to local cache
      final dateKey = _getDateKey(created.date);
      _mealPlansByDate[dateKey] ??= [];
      _mealPlansByDate[dateKey]!.add(created);

      notifyListeners();
      return created;
    } catch (e) {
      _error = e.toString();
      notifyListeners();
      return null;
    } finally {
      _setLoading(false);
    }
  }

  // Update an existing meal plan
  Future<MealPlan?> updateMealPlan(MealPlan mealPlan) async {
    await _initializeServices();
    _setLoading(true);
    _error = null;

    try {
      final updated = await _mealPlanService!.updateMealPlan(mealPlan.id, mealPlan);
      
      // Update in local cache
      final dateKey = _getDateKey(updated.date);
      final existingPlans = _mealPlansByDate[dateKey] ?? [];
      final index = existingPlans.indexWhere((plan) => plan.id == updated.id);
      if (index != -1) {
        existingPlans[index] = updated;
      }

      notifyListeners();
      return updated;
    } catch (e) {
      _error = e.toString();
      notifyListeners();
      return null;
    } finally {
      _setLoading(false);
    }
  }

  // Delete a meal plan
  Future<bool> deleteMealPlan(String id, DateTime date) async {
    await _initializeServices();
    _setLoading(true);
    _error = null;

    try {
      await _mealPlanService!.deleteMealPlan(id);
      
      // Remove from local cache
      final dateKey = _getDateKey(date);
      final existingPlans = _mealPlansByDate[dateKey] ?? [];
      existingPlans.removeWhere((plan) => plan.id == id);

      notifyListeners();
      return true;
    } catch (e) {
      _error = e.toString();
      notifyListeners();
      return false;
    } finally {
      _setLoading(false);
    }
  }

  // Clear all data
  void clear() {
    _mealPlansByDate.clear();
    _recipes.clear();
    _error = null;
    _setLoading(false);
    notifyListeners();
  }

  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  String _getDateKey(DateTime date) {
    return '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';
  }
}
