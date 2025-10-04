import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/recipe.dart';
import '../models/meal_plan.dart';
import '../state/meal_plan_provider.dart';

class RecipeSelectionDialog extends StatefulWidget {
  const RecipeSelectionDialog({
    super.key,
    required this.mealType,
    required this.date,
    required this.householdId,
  });

  final MealType mealType;
  final DateTime date;
  final String householdId;

  @override
  State<RecipeSelectionDialog> createState() => _RecipeSelectionDialogState();
}

class _RecipeSelectionDialogState extends State<RecipeSelectionDialog> {
  final TextEditingController _customMealController = TextEditingController();
  bool _isCustomMeal = false;
  MealType _selectedMealType = MealType.breakfast;

  @override
  void initState() {
    super.initState();
    _selectedMealType = widget.mealType;
    // Load recipes when dialog opens
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<MealPlanProvider>().loadRecipes(householdId: widget.householdId);
    });
  }

  @override
  void dispose() {
    _customMealController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Dialog(
      child: Container(
        width: MediaQuery.of(context).size.width * 0.9,
        height: MediaQuery.of(context).size.height * 0.8,
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            Row(
              children: [
                Icon(
                  _getMealTypeIcon(_selectedMealType),
                  color: theme.colorScheme.primary,
                ),
                const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Plan ${_selectedMealType.displayName}',
                          style: theme.textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          _formatDate(widget.date),
                          style: theme.textTheme.bodyMedium?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                IconButton(
                  onPressed: () => Navigator.of(context).pop(),
                  icon: const Icon(Icons.close),
                ),
              ],
            ),
            const SizedBox(height: 16),
            
            // Meal type selector
            Row(
              children: [
                Expanded(
                  child: SegmentedButton<MealType>(
                    segments: MealType.values.map((type) => ButtonSegment<MealType>(
                      value: type,
                      label: Text(type.displayName),
                      icon: Icon(_getMealTypeIcon(type)),
                    )).toList(),
                    selected: {_selectedMealType},
                    onSelectionChanged: (Set<MealType> selection) {
                      setState(() {
                        _selectedMealType = selection.first;
                      });
                    },
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            
            // Toggle between recipes and custom meal
            Row(
              children: [
                Expanded(
                  child: SegmentedButton<bool>(
                    segments: const [
                      ButtonSegment<bool>(
                        value: false,
                        label: Text('Recipes'),
                        icon: Icon(Icons.restaurant_menu_outlined),
                      ),
                      ButtonSegment<bool>(
                        value: true,
                        label: Text('Custom'),
                        icon: Icon(Icons.edit_outlined),
                      ),
                    ],
                    selected: {_isCustomMeal},
                    onSelectionChanged: (Set<bool> selection) {
                      setState(() {
                        _isCustomMeal = selection.first;
                      });
                    },
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            
            // Content
            Expanded(
              child: _isCustomMeal ? _buildCustomMealInput() : _buildRecipeList(),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCustomMealInput() {
    final theme = Theme.of(context);
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Custom Meal',
          style: theme.textTheme.titleMedium?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 8),
        TextField(
          controller: _customMealController,
          decoration: const InputDecoration(
            hintText: 'Enter meal name (e.g., "Grilled Chicken Salad")',
            border: OutlineInputBorder(),
          ),
          maxLines: 2,
        ),
        const SizedBox(height: 16),
        SizedBox(
          width: double.infinity,
          child: ElevatedButton(
            onPressed: _customMealController.text.trim().isEmpty
                ? null
                : () => _createCustomMealPlan(),
            child: const Text('Add Custom Meal'),
          ),
        ),
      ],
    );
  }

  Widget _buildRecipeList() {
    return Consumer<MealPlanProvider>(
      builder: (context, provider, child) {
        if (provider.isLoading) {
          return const Center(child: CircularProgressIndicator());
        }

        if (provider.error != null) {
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  Icons.error_outline,
                  size: 48,
                  color: Theme.of(context).colorScheme.error,
                ),
                const SizedBox(height: 16),
                Text(
                  'Failed to load recipes',
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                const SizedBox(height: 8),
                Text(
                  provider.error!,
                  style: Theme.of(context).textTheme.bodySmall,
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: () => provider.loadRecipes(householdId: widget.householdId),
                  child: const Text('Retry'),
                ),
              ],
            ),
          );
        }

        if (provider.recipes.isEmpty) {
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  Icons.restaurant_menu_outlined,
                  size: 48,
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                ),
                const SizedBox(height: 16),
                Text(
                  'No recipes available',
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                const SizedBox(height: 8),
                Text(
                  'Add some recipes to your collection first',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                  ),
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          );
        }

        return ListView.builder(
          itemCount: provider.recipes.length,
          itemBuilder: (context, index) {
            final recipe = provider.recipes[index];
            return _buildRecipeCard(recipe);
          },
        );
      },
    );
  }

  Widget _buildRecipeCard(Recipe recipe) {
    final theme = Theme.of(context);
    
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        onTap: () => _createRecipeMealPlan(recipe),
        leading: CircleAvatar(
          backgroundColor: theme.colorScheme.primaryContainer,
          child: Icon(
            Icons.restaurant_outlined,
            color: theme.colorScheme.onPrimaryContainer,
          ),
        ),
        title: Text(
          recipe.title,
          style: theme.textTheme.titleMedium?.copyWith(
            fontWeight: FontWeight.w600,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (recipe.description != null && recipe.description!.isNotEmpty) ...[
              const SizedBox(height: 4),
              Text(
                recipe.description!,
                style: theme.textTheme.bodySmall,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
            ],
            const SizedBox(height: 8),
            Row(
              children: [
                if (recipe.totalTime > 0) ...[
                  Icon(
                    Icons.access_time,
                    size: 14,
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                  const SizedBox(width: 4),
                  Text(
                    recipe.formattedTime,
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(width: 16),
                ],
                Icon(
                  Icons.people_outline,
                  size: 14,
                  color: theme.colorScheme.onSurfaceVariant,
                ),
                const SizedBox(width: 4),
                Text(
                  '${recipe.servings} serving${recipe.servings != 1 ? 's' : ''}',
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ],
        ),
        trailing: Icon(
          Icons.arrow_forward_ios,
          size: 16,
          color: theme.colorScheme.onSurfaceVariant,
        ),
      ),
    );
  }

  Future<void> _createRecipeMealPlan(Recipe recipe) async {
    final provider = context.read<MealPlanProvider>();
    
    final success = await provider.createMealPlan(
      householdId: widget.householdId,
      date: widget.date,
      mealType: _selectedMealType,
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      servings: recipe.servings,
    );

    if (success != null && mounted) {
      Navigator.of(context).pop();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('${_selectedMealType.displayName} planned with ${recipe.title}'),
          backgroundColor: Theme.of(context).colorScheme.primary,
        ),
      );
    } else if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Failed to plan meal: ${provider.error ?? 'Unknown error'}'),
          backgroundColor: Theme.of(context).colorScheme.error,
        ),
      );
    }
  }

  Future<void> _createCustomMealPlan() async {
    final provider = context.read<MealPlanProvider>();
    
    final success = await provider.createMealPlan(
      householdId: widget.householdId,
      date: widget.date,
      mealType: _selectedMealType,
      recipeTitle: _customMealController.text.trim(),
      servings: 1,
    );

    if (success != null && mounted) {
      Navigator.of(context).pop();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('${_selectedMealType.displayName} planned with ${_customMealController.text.trim()}'),
          backgroundColor: Theme.of(context).colorScheme.primary,
        ),
      );
    } else if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Failed to plan meal: ${provider.error ?? 'Unknown error'}'),
          backgroundColor: Theme.of(context).colorScheme.error,
        ),
      );
    }
  }

  IconData _getMealTypeIcon(MealType mealType) {
    switch (mealType) {
      case MealType.breakfast:
        return Icons.wb_sunny_outlined;
      case MealType.lunch:
        return Icons.restaurant_outlined;
      case MealType.dinner:
        return Icons.nights_stay_outlined;
      case MealType.snack:
        return Icons.local_cafe_outlined;
    }
  }

  String _formatDate(DateTime date) {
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
      return '${date.day}/${date.month}/${date.year}';
    }
  }
}
