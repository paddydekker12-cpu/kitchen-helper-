import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/meal_plan.dart';
import '../state/meal_plan_provider.dart';
import '../state/session_provider.dart';
import '../widgets/recipe_selection_dialog.dart';

class MealPlannerScreen extends StatefulWidget {
  const MealPlannerScreen({super.key});

  @override
  State<MealPlannerScreen> createState() => _MealPlannerScreenState();
}

class _MealPlannerScreenState extends State<MealPlannerScreen> {
  DateTime _currentWeekStart = _getWeekStart(DateTime.now());

  @override
  void initState() {
    super.initState();
    _loadMealPlans();
  }

  void _loadMealPlans() {
    final sessionProvider = context.read<SessionProvider>();
    final mealPlanProvider = context.read<MealPlanProvider>();
    
    if (sessionProvider.userId != null) {
      // For now, use userId as householdId - in a real app, you'd have proper household management
      mealPlanProvider.loadMealPlans(householdId: sessionProvider.userId!);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('Meal Planner'),
        actions: [
          IconButton(
            onPressed: _previousWeek,
            icon: const Icon(Icons.chevron_left),
            tooltip: 'Previous Week',
          ),
          IconButton(
            onPressed: _nextWeek,
            icon: const Icon(Icons.chevron_right),
            tooltip: 'Next Week',
          ),
          IconButton(
            onPressed: _goToCurrentWeek,
            icon: const Icon(Icons.today),
            tooltip: 'Current Week',
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header section
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: theme.colorScheme.primaryContainer.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                children: [
                  Icon(
                    Icons.calendar_month_outlined,
                    color: theme.colorScheme.primary,
                    size: 24,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Weekly Meal Plan',
                          style: theme.textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          _getWeekRangeText(),
                          style: theme.textTheme.bodyMedium?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            
            // Days grid
            Expanded(
              child: Consumer2<MealPlanProvider, SessionProvider>(
                builder: (context, mealPlanProvider, sessionProvider, child) {
                  if (sessionProvider.userId == null) {
                    return Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            Icons.person_outline,
                            size: 48,
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'Please sign in to plan meals',
                            style: theme.textTheme.titleMedium,
                          ),
                        ],
                      ),
                    );
                  }

                  if (mealPlanProvider.isLoading) {
                    return const Center(child: CircularProgressIndicator());
                  }

                  if (mealPlanProvider.error != null) {
                    return Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            Icons.error_outline,
                            size: 48,
                            color: theme.colorScheme.error,
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'Failed to load meal plans',
                            style: theme.textTheme.titleMedium,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            mealPlanProvider.error!,
                            style: theme.textTheme.bodySmall,
                            textAlign: TextAlign.center,
                          ),
                          const SizedBox(height: 16),
                          ElevatedButton(
                            onPressed: _loadMealPlans,
                            child: const Text('Retry'),
                          ),
                        ],
                      ),
                    );
                  }

                  return GridView.builder(
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      childAspectRatio: 1.2,
                      crossAxisSpacing: 16,
                      mainAxisSpacing: 16,
                    ),
                    itemCount: 7,
                    itemBuilder: (context, i) {
                      final date = _currentWeekStart.add(Duration(days: i));
                      return _buildDayCard(context, days[i], date, mealPlanProvider);
                    },
                  );
                },
              ),
            ),
          ],
        ),
      ),
      floatingActionButton: Consumer<SessionProvider>(
        builder: (context, sessionProvider, child) {
          if (sessionProvider.userId == null) return const SizedBox.shrink();
          
          return FloatingActionButton.extended(
            onPressed: _showQuickPlanDialog,
            icon: const Icon(Icons.add),
            label: const Text('Quick Plan'),
          );
        },
      ),
    );
  }

  Widget _buildDayCard(BuildContext context, String day, DateTime date, MealPlanProvider mealPlanProvider) {
    final theme = Theme.of(context);
    final sessionProvider = context.read<SessionProvider>();
    
    return Card(
      elevation: 2,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(12),
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              theme.colorScheme.surface,
              theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.1),
            ],
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.calendar_today_outlined,
                  size: 16,
                  color: theme.colorScheme.primary,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    day,
                    style: theme.textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: theme.colorScheme.primary,
                    ),
                  ),
                ),
                Text(
                  '${date.day}',
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            
            // Meal rows
            _buildMealRow(context, MealType.breakfast, date, mealPlanProvider),
            const SizedBox(height: 8),
            _buildMealRow(context, MealType.lunch, date, mealPlanProvider),
            const SizedBox(height: 8),
            _buildMealRow(context, MealType.dinner, date, mealPlanProvider),
            
            const Spacer(),
            
            // Plan meals button
            if (sessionProvider.userId != null)
              GestureDetector(
                onTap: () => _showMealPlanDialog(date),
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.primaryContainer.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    'Tap to plan',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: theme.colorScheme.primary,
                      fontWeight: FontWeight.w500,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildMealRow(BuildContext context, MealType mealType, DateTime date, MealPlanProvider mealPlanProvider) {
    final theme = Theme.of(context);
    final mealPlan = mealPlanProvider.getMealPlanForDateAndType(date, mealType);
    
    return Row(
      children: [
        Icon(
          _getMealTypeIcon(mealType),
          size: 14,
          color: theme.colorScheme.onSurfaceVariant,
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            '${mealType.displayName}: ${mealPlan?.displayTitle ?? '-'}',
            style: theme.textTheme.bodySmall?.copyWith(
              color: mealPlan != null 
                  ? theme.colorScheme.onSurface 
                  : theme.colorScheme.onSurfaceVariant,
              fontWeight: mealPlan != null ? FontWeight.w500 : FontWeight.normal,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ),
        if (mealPlan != null)
          GestureDetector(
            onTap: () => _deleteMealPlan(mealPlan),
            child: Icon(
              Icons.close,
              size: 12,
              color: theme.colorScheme.error,
            ),
          ),
      ],
    );
  }

  // Helper methods
  void _previousWeek() {
    setState(() {
      _currentWeekStart = _currentWeekStart.subtract(const Duration(days: 7));
    });
  }

  void _nextWeek() {
    setState(() {
      _currentWeekStart = _currentWeekStart.add(const Duration(days: 7));
    });
  }

  void _goToCurrentWeek() {
    setState(() {
      _currentWeekStart = _getWeekStart(DateTime.now());
    });
  }

  String _getWeekRangeText() {
    final endDate = _currentWeekStart.add(const Duration(days: 6));
    return '${_currentWeekStart.day}/${_currentWeekStart.month} - ${endDate.day}/${endDate.month}/${endDate.year}';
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

  void _showMealPlanDialog(DateTime date) {
    final sessionProvider = context.read<SessionProvider>();
    if (sessionProvider.userId == null) return;

    showDialog(
      context: context,
      builder: (context) => RecipeSelectionDialog(
        mealType: MealType.breakfast, // Default to breakfast, user can change
        date: date,
        householdId: sessionProvider.userId!,
      ),
    );
  }

  void _showQuickPlanDialog() {
    final sessionProvider = context.read<SessionProvider>();
    if (sessionProvider.userId == null) return;

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Quick Plan'),
        content: const Text('Choose a meal type to plan for today:'),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.of(context).pop();
              _showMealPlanDialog(DateTime.now());
            },
            child: const Text('Breakfast'),
          ),
          TextButton(
            onPressed: () {
              Navigator.of(context).pop();
              // Show dialog for lunch
              showDialog(
                context: context,
                builder: (context) => RecipeSelectionDialog(
                  mealType: MealType.lunch,
                  date: DateTime.now(),
                  householdId: sessionProvider.userId!,
                ),
              );
            },
            child: const Text('Lunch'),
          ),
          TextButton(
            onPressed: () {
              Navigator.of(context).pop();
              // Show dialog for dinner
              showDialog(
                context: context,
                builder: (context) => RecipeSelectionDialog(
                  mealType: MealType.dinner,
                  date: DateTime.now(),
                  householdId: sessionProvider.userId!,
                ),
              );
            },
            child: const Text('Dinner'),
          ),
        ],
      ),
    );
  }

  Future<void> _deleteMealPlan(MealPlan mealPlan) async {
    // Capture the provider reference before any async operations
    final mealPlanProvider = context.read<MealPlanProvider>();
    
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Meal Plan'),
        content: Text('Are you sure you want to remove "${mealPlan.displayTitle}" from your meal plan?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Delete'),
          ),
        ],
      ),
    );

    if (confirmed == true && mounted) {
      final success = await mealPlanProvider.deleteMealPlan(mealPlan.id, mealPlan.date);
      
      if (success && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Removed ${mealPlan.displayTitle} from meal plan'),
            backgroundColor: Theme.of(context).colorScheme.primary,
          ),
        );
      } else if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to remove meal: ${mealPlanProvider.error ?? 'Unknown error'}'),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
      }
    }
  }

  static DateTime _getWeekStart(DateTime date) {
    // Get Monday of the week
    final weekday = date.weekday;
    return date.subtract(Duration(days: weekday - 1));
  }
}



