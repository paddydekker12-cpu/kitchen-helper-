class Recipe {
  Recipe({
    required this.id,
    required this.title,
    this.description,
    required this.instructions,
    this.servings = 1,
    this.prepTime,
    this.cookTime,
    this.tags,
    this.isPublic = false,
    this.imageUrl,
    this.householdId,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String title;
  final String? description;
  final String instructions;
  final int servings;
  final int? prepTime; // minutes
  final int? cookTime; // minutes
  final List<String>? tags;
  final bool isPublic;
  final String? imageUrl;
  final String? householdId;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  int get totalTime {
    final prep = prepTime ?? 0;
    final cook = cookTime ?? 0;
    return prep + cook;
  }

  String get formattedTime {
    if (totalTime == 0) return 'No time specified';
    if (totalTime < 60) return '${totalTime}m';
    final hours = totalTime ~/ 60;
    final minutes = totalTime % 60;
    if (minutes == 0) return '${hours}h';
    return '${hours}h ${minutes}m';
  }

  Recipe copyWith({
    String? id,
    String? title,
    String? description,
    String? instructions,
    int? servings,
    int? prepTime,
    int? cookTime,
    List<String>? tags,
    bool? isPublic,
    String? imageUrl,
    String? householdId,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Recipe(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      instructions: instructions ?? this.instructions,
      servings: servings ?? this.servings,
      prepTime: prepTime ?? this.prepTime,
      cookTime: cookTime ?? this.cookTime,
      tags: tags ?? this.tags,
      isPublic: isPublic ?? this.isPublic,
      imageUrl: imageUrl ?? this.imageUrl,
      householdId: householdId ?? this.householdId,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  factory Recipe.fromJson(Map<String, dynamic> json) {
    return Recipe(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      instructions: json['instructions'] as String,
      servings: json['servings'] as int? ?? 1,
      prepTime: json['prepTime'] as int?,
      cookTime: json['cookTime'] as int?,
      tags: json['tags'] != null ? List<String>.from(json['tags'] as List) : null,
      isPublic: json['isPublic'] as bool? ?? false,
      imageUrl: json['imageUrl'] as String?,
      householdId: json['householdId'] as String?,
      createdAt: json['createdAt'] != null ? DateTime.parse(json['createdAt'] as String) : null,
      updatedAt: json['updatedAt'] != null ? DateTime.parse(json['updatedAt'] as String) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'instructions': instructions,
      'servings': servings,
      'prepTime': prepTime,
      'cookTime': cookTime,
      'tags': tags,
      'isPublic': isPublic,
      'imageUrl': imageUrl,
      'householdId': householdId,
      'createdAt': createdAt?.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
    };
  }
}
