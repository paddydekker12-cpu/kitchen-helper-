import 'package:flutter/material.dart';
import '../models/pantry_item.dart';
import '../services/pantry_service.dart';
import '../core/loading_overlay.dart';
import '../core/snackbar.dart';
import '../http_client.dart';
import 'dart:async';

class PantryProvider extends ChangeNotifier {
  final PantryService _service = PantryService();
  
  List<PantryItem> _items = [];
  int _expiringSoonCount = 0;
  bool _loading = false;
  String? _error;
  
  // Undo functionality
  PantryItem? _lastDeletedItem;
  Timer? _undoTimer;

  List<PantryItem> get items => List.unmodifiable(_items);
  int get expiringSoonCount => _expiringSoonCount;
  bool get loading => _loading;
  String? get error => _error;
  PantryItem? get lastDeletedItem => _lastDeletedItem;

  Future<void> load(BuildContext context) async {
    _setLoading(true);
    LoadingOverlay.show(context, message: "Loading pantry...");
    
    try {
      final result = await _service.list();
      _items = result.$1;
      _expiringSoonCount = result.$2;
      _error = null;
    } catch (e) {
      _error = _getErrorMessage(e);
      if (context.mounted) {
        SnackBarHelper.showError(context, _error!);
      }
    } finally {
      _setLoading(false);
      if (context.mounted) {
        LoadingOverlay.hide(context);
      }
    }
  }

  Future<void> add(
    BuildContext context, {
    required String name,
    required double quantity,
    String? unit,
    String? category,
    DateTime? expiryDate,
  }) async {
    _setLoading(true);
    LoadingOverlay.show(context, message: "Adding item...");
    
    try {
      final newItem = await _service.create(
        name: name,
        quantity: quantity,
        unit: unit,
        category: category,
        expiryDate: expiryDate,
      );
      _items.add(newItem);
      _updateExpiringSoonCount();
      _error = null;
      if (context.mounted) {
        SnackBarHelper.showSuccess(context, "Item added successfully");
      }
      notifyListeners();
    } catch (e) {
      _error = _getErrorMessage(e);
      if (context.mounted) {
        SnackBarHelper.showError(context, _error!);
      }
      notifyListeners();
    } finally {
      _setLoading(false);
      if (context.mounted) {
        LoadingOverlay.hide(context);
      }
    }
  }

  Future<void> edit(
    BuildContext context,
    String id, {
    String? name,
    double? quantity,
    String? unit,
    String? category,
    DateTime? expiryDate,
  }) async {
    _setLoading(true);
    LoadingOverlay.show(context, message: "Updating item...");
    
    try {
      final updatedItem = await _service.update(
        id,
        name: name,
        quantity: quantity,
        unit: unit,
        category: category,
        expiryDate: expiryDate,
      );
      final index = _items.indexWhere((item) => item.id == id);
      if (index != -1) {
        _items[index] = updatedItem;
        _updateExpiringSoonCount();
        _error = null;
        if (context.mounted) {
          SnackBarHelper.showSuccess(context, "Item updated successfully");
        }
        notifyListeners();
      }
    } catch (e) {
      _error = _getErrorMessage(e);
      if (context.mounted) {
        SnackBarHelper.showError(context, _error!);
      }
      notifyListeners();
    } finally {
      _setLoading(false);
      if (context.mounted) {
        LoadingOverlay.hide(context);
      }
    }
  }

  Future<void> remove(BuildContext context, String id) async {
    final itemToDelete = _items.firstWhere((item) => item.id == id);
    
    _setLoading(true);
    LoadingOverlay.show(context, message: "Removing item...");
    
    try {
      await _service.remove(id);
      _items.removeWhere((item) => item.id == id);
      _updateExpiringSoonCount();
      _error = null;
      
      // Store for undo
      _lastDeletedItem = itemToDelete;
      
      if (context.mounted) {
        _startUndoTimer(context);
        SnackBarHelper.showWithUndo(
          context,
          "Item removed successfully",
          () => undoDelete(context),
        );
      }
      notifyListeners();
    } catch (e) {
      _error = _getErrorMessage(e);
      if (context.mounted) {
        SnackBarHelper.showError(context, _error!);
      }
      notifyListeners();
    } finally {
      _setLoading(false);
      if (context.mounted) {
        LoadingOverlay.hide(context);
      }
    }
  }

  Future<void> undoDelete(BuildContext context) async {
    if (_lastDeletedItem == null) return;
    
    _setLoading(true);
    LoadingOverlay.show(context, message: "Restoring item...");
    
    try {
      final restoredItem = await _service.create(
        name: _lastDeletedItem!.name,
        quantity: _lastDeletedItem!.quantity,
        unit: _lastDeletedItem!.unit,
        category: _lastDeletedItem!.category,
        expiryDate: _lastDeletedItem!.expiryDate,
      );
      
      _items.add(restoredItem);
      _updateExpiringSoonCount();
      _lastDeletedItem = null;
      _cancelUndoTimer();
      
      if (context.mounted) {
        SnackBarHelper.showSuccess(context, "Item restored successfully");
      }
      notifyListeners();
    } catch (e) {
      _error = _getErrorMessage(e);
      if (context.mounted) {
        SnackBarHelper.showError(context, _error!);
      }
      notifyListeners();
    } finally {
      _setLoading(false);
      if (context.mounted) {
        LoadingOverlay.hide(context);
      }
    }
  }

  void _startUndoTimer(BuildContext context) {
    _cancelUndoTimer();
    _undoTimer = Timer(const Duration(seconds: 5), () {
      _lastDeletedItem = null;
      notifyListeners();
    });
  }

  void _cancelUndoTimer() {
    _undoTimer?.cancel();
    _undoTimer = null;
  }

  Map<String, List<PantryItem>> groupedByExpiry() {
    final Map<String, List<PantryItem>> groups = {
      'soon': <PantryItem>[],
      'week': <PantryItem>[],
      'later': <PantryItem>[],
    };

    for (final item in _items) {
      final d = item.daysUntilExpiry();
      if (d == null) {
        groups['later']!.add(item);
      } else if (d <= 3) {
        groups['soon']!.add(item);
      } else if (d <= 7) {
        groups['week']!.add(item);
      } else {
        groups['later']!.add(item);
      }
    }

    for (final key in groups.keys) {
      groups[key]!.sort((a, b) => (a.daysUntilExpiry() ?? 9999).compareTo(b.daysUntilExpiry() ?? 9999));
    }
    return groups;
  }

  void _setLoading(bool loading) {
    _loading = loading;
    notifyListeners();
  }

  void _updateExpiringSoonCount() {
    _expiringSoonCount = groupedByExpiry()['soon']!.length;
  }

  String _getErrorMessage(dynamic error) {
    if (error is ApiException) {
      return error.message;
    }
    if (error.toString().contains('SocketException')) {
      return 'Network error. Please check your connection.';
    }
    if (error.toString().contains('timeout')) {
      return 'Request timed out. Please try again.';
    }
    return error.toString();
  }

  @override
  void dispose() {
    _cancelUndoTimer();
    super.dispose();
  }
}
