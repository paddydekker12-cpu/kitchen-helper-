import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../state/pantry_provider.dart';
import '../state/session_provider.dart';
import '../widgets/add_pantry_item_sheet.dart';
import '../widgets/pantry_item_tile.dart';
import '../widgets/retry_button.dart';

class PantryScreen extends StatefulWidget {
  const PantryScreen({super.key});

  @override
  State<PantryScreen> createState() => _PantryScreenState();
}

class _PantryScreenState extends State<PantryScreen> {
  @override
  void initState() {
    super.initState();
    // Load data when screen initializes
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadPantryIfUserIdExists();
    });
  }

  void _loadPantryIfUserIdExists() {
    final sessionProvider = context.read<SessionProvider>();
    final pantryProvider = context.read<PantryProvider>();
    
    if (sessionProvider.userId != null) {
      pantryProvider.load(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Pantry'),
        actions: [
          IconButton(
            onPressed: () => _showAddItemSheet(context),
            icon: const Icon(Icons.add),
            tooltip: 'Add Item',
          ),
        ],
      ),
      body: Consumer2<PantryProvider, SessionProvider>(
        builder: (context, pantryProvider, sessionProvider, child) {
          // Show message if no userId is set
          if (sessionProvider.userId == null) {
            return _buildNoUserIdState(context);
          }

          if (pantryProvider.loading && pantryProvider.items.isEmpty) {
            return const Center(child: CircularProgressIndicator());
          }

          if (pantryProvider.error != null && pantryProvider.items.isEmpty) {
            return _buildErrorState(context, pantryProvider);
          }

          final groups = pantryProvider.groupedByExpiry();
          
          return RefreshIndicator(
            onRefresh: () => pantryProvider.load(context),
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                if (pantryProvider.error != null)
                  _buildErrorBanner(context, pantryProvider),
                
                if (groups['soon']!.isNotEmpty) ...[
                  _buildSectionHeader('Use First (≤3 days)', groups['soon']!.length, Colors.red),
                  const SizedBox(height: 8),
                  ...groups['soon']!.map((item) => PantryItemTile(
                    item: item,
                    onDelete: () => _deleteItem(context, item.id),
                  )),
                  const SizedBox(height: 24),
                ],
                
                if (groups['week']!.isNotEmpty) ...[
                  _buildSectionHeader('This Week (≤7 days)', groups['week']!.length, Colors.orange),
                  const SizedBox(height: 8),
                  ...groups['week']!.map((item) => PantryItemTile(
                    item: item,
                    onDelete: () => _deleteItem(context, item.id),
                  )),
                  const SizedBox(height: 24),
                ],
                
                if (groups['later']!.isNotEmpty) ...[
                  _buildSectionHeader('Later', groups['later']!.length, Colors.green),
                  const SizedBox(height: 8),
                  ...groups['later']!.map((item) => PantryItemTile(
                    item: item,
                    onDelete: () => _deleteItem(context, item.id),
                  )),
                ],
                
                if (pantryProvider.items.isEmpty)
                  _buildEmptyState(context),
              ],
            ),
          );
        },
      ),
      floatingActionButton: Consumer<SessionProvider>(
        builder: (context, sessionProvider, child) {
          return FloatingActionButton(
            onPressed: sessionProvider.userId != null ? () => _showAddItemSheet(context) : null,
            child: const Icon(Icons.add),
          );
        },
      ),
    );
  }

  Widget _buildNoUserIdState(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Theme.of(context).colorScheme.primaryContainer.withAlpha(25),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Icon(
                Icons.settings,
                size: 64,
                color: Theme.of(context).colorScheme.primary,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              'User ID not configured',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            Text(
              'Please set your User ID in Settings to use the pantry',
              style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: () => Navigator.pushNamed(context, '/settings'),
              icon: const Icon(Icons.settings),
              label: const Text('Go to Settings'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildErrorState(BuildContext context, PantryProvider pantryProvider) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Theme.of(context).colorScheme.errorContainer.withAlpha(25),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Icon(
                Icons.error_outline,
                size: 64,
                color: Theme.of(context).colorScheme.error,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              'Something went wrong',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            Text(
              pantryProvider.error!,
              style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            RetryButton(
              onPressed: () => pantryProvider.load(context),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildErrorBanner(BuildContext context, PantryProvider pantryProvider) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.errorContainer,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Icon(
            Icons.error_outline,
            color: Theme.of(context).colorScheme.onErrorContainer,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              pantryProvider.error!,
              style: TextStyle(
                color: Theme.of(context).colorScheme.onErrorContainer,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
          RetryButton(
            onPressed: () => pantryProvider.load(context),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Theme.of(context).colorScheme.primaryContainer.withAlpha(25),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Icon(
                Icons.kitchen_outlined,
                size: 64,
                color: Theme.of(context).colorScheme.primary,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              'No pantry items yet',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            Text(
              'Add some food to get started!',
              style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: () => _showAddItemSheet(context),
              icon: const Icon(Icons.add),
              label: const Text('Add First Item'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionHeader(String title, int count, Color color) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Expanded(
            child: Text(
              title,
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                fontWeight: FontWeight.bold,
                color: color,
              ),
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: color.withAlpha(25),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Text(
              '$count',
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.bold,
                color: color,
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _showAddItemSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (context) => const AddPantryItemSheet(),
    );
  }

  void _deleteItem(BuildContext context, String id) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Item'),
        content: const Text('Are you sure you want to delete this item?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.of(context).pop();
              context.read<PantryProvider>().remove(context, id);
            },
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }
}
