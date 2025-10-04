import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/datasources/pantry_remote_datasource.dart';
import '../../data/repositories/pantry_repository_impl.dart';
import '../../domain/entities/pantry_item.dart';
import '../../domain/repositories/pantry_repository.dart';
import 'auth_provider.dart';

/// Pantry Remote Data Source Provider
final pantryRemoteDataSourceProvider = Provider<PantryRemoteDataSource>((ref) {
  final apiClient = ref.watch(apiClientProvider);
  return PantryRemoteDataSourceImpl(apiClient);
});

/// Pantry Repository Provider
final pantryRepositoryProvider = Provider<PantryRepository>((ref) {
  final remoteDataSource = ref.watch(pantryRemoteDataSourceProvider);
  final networkInfo = ref.watch(networkInfoProvider);
  
  return PantryRepositoryImpl(remoteDataSource, networkInfo);
});

/// Pantry State
class PantryState {
  final List<PantryItem> items;
  final bool isLoading;
  final String? error;
  final bool isRefreshing;
  
  const PantryState({
    this.items = const [],
    this.isLoading = false,
    this.error,
    this.isRefreshing = false,
  });
  
  PantryState copyWith({
    List<PantryItem>? items,
    bool? isLoading,
    String? error,
    bool? isRefreshing,
  }) {
    return PantryState(
      items: items ?? this.items,
      isLoading: isLoading ?? this.isLoading,
      error: error,
      isRefreshing: isRefreshing ?? this.isRefreshing,
    );
  }
}

/// Pantry Notifier
class PantryNotifier extends StateNotifier<PantryState> {
  final PantryRepository _pantryRepository;
  
  PantryNotifier(this._pantryRepository) : super(const PantryState());
  
  Future<void> loadPantryItems(String householdId) async {
    state = state.copyWith(isLoading: true, error: null);
    
    final result = await _pantryRepository.getPantryItems(householdId);
    
    result.when(
      success: (items) {
        state = state.copyWith(
          items: items,
          isLoading: false,
          error: null,
        );
      },
      failure: (failure) {
        state = state.copyWith(
          error: failure.message,
          isLoading: false,
        );
      },
    );
  }
  
  Future<void> refreshPantryItems(String householdId) async {
    state = state.copyWith(isRefreshing: true, error: null);
    
    final result = await _pantryRepository.getPantryItems(householdId);
    
    result.when(
      success: (items) {
        state = state.copyWith(
          items: items,
          isRefreshing: false,
          error: null,
        );
      },
      failure: (failure) {
        state = state.copyWith(
          error: failure.message,
          isRefreshing: false,
        );
      },
    );
  }
  
  Future<void> addPantryItem({
    required String householdId,
    String? ingredientId,
    String? freeTextName,
    required double quantity,
    required String unit,
    String? location,
    DateTime? expiryDate,
    String? barcode,
    String? notes,
  }) async {
    final result = await _pantryRepository.addPantryItem(
      householdId: householdId,
      ingredientId: ingredientId,
      freeTextName: freeTextName,
      quantity: quantity,
      unit: unit,
      location: location,
      expiryDate: expiryDate,
      barcode: barcode,
      notes: notes,
    );
    
    result.when(
      success: (newItem) {
        state = state.copyWith(
          items: [...state.items, newItem],
        );
      },
      failure: (failure) {
        state = state.copyWith(error: failure.message);
      },
    );
  }
  
  Future<void> updatePantryItem({
    required String id,
    double? quantity,
    String? unit,
    String? location,
    DateTime? expiryDate,
    String? notes,
  }) async {
    final result = await _pantryRepository.updatePantryItem(
      id: id,
      quantity: quantity,
      unit: unit,
      location: location,
      expiryDate: expiryDate,
      notes: notes,
    );
    
    result.when(
      success: (updatedItem) {
        final updatedItems = state.items.map((item) {
          return item.id == id ? updatedItem : item;
        }).toList();
        
        state = state.copyWith(items: updatedItems);
      },
      failure: (failure) {
        state = state.copyWith(error: failure.message);
      },
    );
  }
  
  Future<void> deletePantryItem(String id) async {
    final result = await _pantryRepository.deletePantryItem(id);
    
    result.when(
      success: (_) {
        final updatedItems = state.items.where((item) => item.id != id).toList();
        state = state.copyWith(items: updatedItems);
      },
      failure: (failure) {
        state = state.copyWith(error: failure.message);
      },
    );
  }
  
  void clearError() {
    state = state.copyWith(error: null);
  }
}

/// Pantry Provider
final pantryProvider = StateNotifierProvider<PantryNotifier, PantryState>((ref) {
  final pantryRepository = ref.watch(pantryRepositoryProvider);
  return PantryNotifier(pantryRepository);
});
