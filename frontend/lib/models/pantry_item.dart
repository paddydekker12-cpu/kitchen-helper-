import 'package:intl/intl.dart';

class PantryItem {
  PantryItem({required this.id, required this.name, required this.quantity, this.unit, this.category, this.expiryDate});

  final String id;
  final String name;
  final double quantity;
  final String? unit;
  final String? category;
  final DateTime? expiryDate;

  int? daysUntilExpiry() {
    if (expiryDate == null) return null;
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final target = DateTime(expiryDate!.year, expiryDate!.month, expiryDate!.day);
    return target.difference(today).inDays;
  }

  String? formattedDate() {
    if (expiryDate == null) return null;
    return DateFormat.yMMMd().format(expiryDate!);
  }

  PantryItem copyWith({String? id, String? name, double? quantity, String? unit, String? category, DateTime? expiryDate}) {
    return PantryItem(
      id: id ?? this.id,
      name: name ?? this.name,
      quantity: quantity ?? this.quantity,
      unit: unit ?? this.unit,
      category: category ?? this.category,
      expiryDate: expiryDate ?? this.expiryDate,
    );
  }

  factory PantryItem.fromJson(Map<String, dynamic> json) {
    return PantryItem(
      id: json['id'] as String,
      name: json['name'] as String,
      quantity: (json['quantity'] as num).toDouble(),
      unit: json['unit'] as String?,
      category: json['category'] as String?,
      expiryDate: json['expiryDate'] != null ? DateTime.parse(json['expiryDate'] as String) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'quantity': quantity,
      'unit': unit,
      'category': category,
      'expiryDate': expiryDate?.toIso8601String(),
    };
  }
}



