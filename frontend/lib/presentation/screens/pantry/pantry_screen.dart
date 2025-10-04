import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pull_to_refresh/pull_to_refresh.dart';
import '../../providers/auth_provider.dart';
import '../../providers/pantry_provider.dart';
import '../../../core/constants/app_constants.dart';
import '../../widgets/pantry_item_card.dart';
import '../../widgets/add_pantry_item_dialog.dart';

/// Pantry screen showing household pantry items
class PantryScreen extends ConsumerStatefulWidget {
  const PantryScreen({super.key});
  
  @override
  ConsumerState<PantryScreen> createState() => _PantryScreenState();
}

class _PantryScreenState extends ConsumerState<PantryScreen> {
  final RefreshController _refreshController = RefreshController(initialRefresh: false);
  
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadPantryItems();
    });
  }
  
  @override
  void dispose() {
    _refreshController.dispose();
    super.dispose();
  }
  
  Future<void> _loadPantryItems() async {
    // TODO: Get household ID from auth state or separate provider
    const householdId = 'temp-household-id'; // This should come from household provider
    
    await ref.read(pantryProvider.notifier).loadPantryItems(householdId);
  }
  
  Future<void> _onRefresh() async {
    // TODO: Get household ID from auth state or separate provider
    const householdId = 'temp-household-id'; // This should come from household provider
    
    await ref.read(pantryProvider.notifier).refreshPantryItems(householdId);
    _refreshController.refreshCompleted();
  }
  
  void _showAddItemDialog() {
    showDialog(
      context: context,
      builder: (context) => const AddPantryItemDialog(),
    );
  }
  
  @override
  Widget build(BuildContext context) {
    final pantryState = ref.watch(pantryProvider);
    
    // Listen for errors
    ref.listen<PantryState>(pantryProvider, (previous, next) {
      if (next.error != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(next.error!),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
        ref.read(pantryProvider.notifier).clearError();
      }
    });
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('Pantry'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: _showAddItemDialog,
          ),
          PopupMenuButton<String>(
            onSelected: (value) {
              switch (value) {
                case 'logout':
                  ref.read(authProvider.notifier).signOut();
                  break;
              }
            },
            itemBuilder: (context) => [
              const PopupMenuItem(
                value: 'logout',
                child: Row(
                  children: [
                    Icon(Icons.logout),
                    SizedBox(width: 8),
                    Text('Sign Out'),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
      body: SmartRefresher(
        controller: _refreshController,
        onRefresh: _onRefresh,
        child: _buildBody(pantryState),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _showAddItemDialog,
        child: const Icon(Icons.add),
      ),
    );
  }
  
  Widget _buildBody(PantryState pantryState) {
    if (pantryState.isLoading && pantryState.items.isEmpty) {
      return const Center(
        child: CircularProgressIndicator(),
      );
    }
    
    if (pantryState.items.isEmpty) {
      return _buildEmptyState();
    }
    
    return _buildPantryList(pantryState.items);
  }
  
  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.kitchen_outlined,
            size: 80,
            color: Theme.of(context).colorScheme.onSurface.withOpacity(0.3),
          ),
          const SizedBox(height: 16),
          Text(
            'Your pantry is empty',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Add items to start tracking your food inventory',
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              color: Theme.of(context).colorScheme.onSurface.withOpacity(0.5),
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          ElevatedButton.icon(
            onPressed: _showAddItemDialog,
            icon: const Icon(Icons.add),
            label: const Text('Add First Item'),
          ),
        ],
      ),
    );
  }
  
  Widget _buildPantryList(List<dynamic> items) {
    return ListView.builder(
      padding: const EdgeInsets.all(AppConstants.defaultPadding),
      itemCount: items.length,
      itemBuilder: (context, index) {
        final item = items[index];
        return Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: PantryItemCard(
            item: item,
            onEdit: () {
              // TODO: Show edit dialog
            },
            onDelete: () {
              // TODO: Show delete confirmation
            },
          ),
        );
      },
    );
  }
}
