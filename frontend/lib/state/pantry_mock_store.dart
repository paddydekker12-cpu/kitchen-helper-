import 'dart:math';

import 'package:flutter/foundation.dart';
import '../models/pantry_item.dart';

class PantryMockStore extends ChangeNotifier {
  final List<PantryItem> _items = <PantryItem>[];

  List<PantryItem> get items => List.unmodifiable(_items);

  int get expiringSoonCount => groupedByExpiry()['soon']!.length;

  void loadMockData() {
    _items
      ..clear()
      ..addAll([
        PantryItem(
          id: '1',
          name: 'Avocado',
          quantity: 2,
          unit: 'pcs',
          category: 'Produce',
          expiryDate: DateTime.now().add(const Duration(days: 2)),
        ),
        PantryItem(
          id: '2',
          name: 'Chicken Breast',
          quantity: 0.8,
          unit: 'kg',
          category: 'Meat',
          expiryDate: DateTime.now().add(const Duration(days: 6)),
        ),
        PantryItem(
          id: '3',
          name: 'Rice',
          quantity: 1.0,
          unit: 'kg',
          category: 'Grains',
        ),
        PantryItem(
          id: '4',
          name: 'Milk',
          quantity: 1.0,
          unit: 'L',
          category: 'Dairy',
          expiryDate: DateTime.now().add(const Duration(days: 1)),
        ),
      ]);
    notifyListeners();
  }

  void add(PantryItem item) {
    _items.add(item.copyWith(id: _randomId()));
    notifyListeners();
  }

  void update(String id, PantryItem updated) {
    final index = _items.indexWhere((e) => e.id == id);
    if (index == -1) return;
    _items[index] = updated.copyWith(id: id);
    notifyListeners();
  }

  void remove(String id) {
    _items.removeWhere((e) => e.id == id);
    notifyListeners();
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

  String _randomId() => DateTime.now().millisecondsSinceEpoch.toString() + Random().nextInt(1000).toString();
}



