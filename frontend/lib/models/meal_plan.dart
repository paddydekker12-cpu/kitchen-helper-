import 'recipe.dart';

enum MealType {
  breakfast('BREAKFAST', 'Breakfast'),
  lunch('LUNCH', 'Lunch'),
  dinner('DINNER', 'Dinner'),
  snack('SNACK', 'Snack');

  const MealType(this.value, this.displayName);
  final String value;
  final String displayName;

  static MealType fromString(String value) {
    return MealType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => MealType.breakfast,
    );
  }
}

class MealPlan {
  MealPlan({
    required this.id,
    required this.householdId,
    required this.date,
    required this.mealType,
    this.recipeId,
    this.recipeTitle,
    this.recipe,
    this.servings = 1,
    this.notes,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String householdId;
  final DateTime date;
  final MealType mealType;
  final String? recipeId;
  final String? recipeTitle;
  final Recipe? recipe;
  final int servings;
  final String? notes;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  String get displayTitle {
    if (recipe != null) {
      return recipe!.title;
    }
    if (recipeTitle != null && recipeTitle!.isNotEmpty) {
      return recipeTitle!;
    }
    return 'No meal planned';
  }

  String get formattedDate {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final mealDate = DateTime(date.year, date.month, date.day);
    
    if (mealDate == today) {
      return 'Today';
    } else if (mealDate == today.add(const Duration(days: 1))) {
      return 'Tomorrow';
    } else if (mealDate == today.subtract(const Duration(days: 1))) {
      return 'Yesterday';
    } else {
      return '${date.day}/${date.month}';
    }
  }

  MealPlan copyWith({
    String? id,
    String? householdId,
    DateTime? date,
    MealType? mealType,
    String? recipeId,
    String? recipeTitle,
    Recipe? recipe,
    int? servings,
    String? notes,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return MealPlan(
      id: id ?? this.id,
      householdId: householdId ?? this.householdId,
      date: date ?? this.date,
      mealType: mealType ?? this.mealType,
      recipeId: recipeId ?? this.recipeId,
      recipeTitle: recipeTitle ?? this.recipeTitle,
      recipe: recipe ?? this.recipe,
      servings: servings ?? this.servings,
      notes: notes ?? this.notes,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  factory MealPlan.fromJson(Map<String, dynamic> json) {
    return MealPlan(
      id: json['id'] as String,
      householdId: json['householdId'] as String,
      date: DateTime.parse(json['date'] as String),
      mealType: MealType.fromString(json['mealType'] as String),
      recipeId: json['recipeId'] as String?,
      recipeTitle: json['recipeTitle'] as String?,
      recipe: json['recipe'] != null ? Recipe.fromJson(json['recipe'] as Map<String, dynamic>) : null,
      servings: json['servings'] as int? ?? 1,
      notes: json['notes'] as String?,
      createdAt: json['createdAt'] != null ? DateTime.parse(json['createdAt'] as String) : null,
      updatedAt: json['updatedAt'] != null ? DateTime.parse(json['updatedAt'] as String) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'householdId': householdId,
      'date': date.toIso8601String(),
      'mealType': mealType.value,
      'recipeId': recipeId,
      'recipeTitle': recipeTitle,
      'servings': servings,
      'notes': notes,
      'createdAt': createdAt?.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
    };
  }
}
