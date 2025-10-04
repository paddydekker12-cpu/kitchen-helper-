// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'pantry_item.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$PantryItemImpl _$$PantryItemImplFromJson(Map<String, dynamic> json) =>
    _$PantryItemImpl(
      id: json['id'] as String,
      householdId: json['householdId'] as String,
      ingredientId: json['ingredientId'] as String?,
      freeTextName: json['freeTextName'] as String?,
      quantity: (json['quantity'] as num).toDouble(),
      unit: json['unit'] as String,
      location: json['location'] as String? ?? 'PANTRY',
      expiryDate: json['expiryDate'] == null
          ? null
          : DateTime.parse(json['expiryDate'] as String),
      barcode: json['barcode'] as String?,
      notes: json['notes'] as String?,
      isDeleted: json['isDeleted'] as bool? ?? false,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );

Map<String, dynamic> _$$PantryItemImplToJson(_$PantryItemImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'householdId': instance.householdId,
      'ingredientId': instance.ingredientId,
      'freeTextName': instance.freeTextName,
      'quantity': instance.quantity,
      'unit': instance.unit,
      'location': instance.location,
      'expiryDate': instance.expiryDate?.toIso8601String(),
      'barcode': instance.barcode,
      'notes': instance.notes,
      'isDeleted': instance.isDeleted,
      'createdAt': instance.createdAt.toIso8601String(),
      'updatedAt': instance.updatedAt.toIso8601String(),
    };

_$IngredientMasterImpl _$$IngredientMasterImplFromJson(
        Map<String, dynamic> json) =>
    _$IngredientMasterImpl(
      id: json['id'] as String,
      name: json['name'] as String,
      defaultUnit: json['defaultUnit'] as String,
      category: json['category'] as String?,
      aliases: json['aliases'] as String?,
      barcode: json['barcode'] as String?,
      imageUrl: json['imageUrl'] as String?,
      shelfLifeDays: (json['shelfLifeDays'] as num?)?.toInt(),
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );

Map<String, dynamic> _$$IngredientMasterImplToJson(
        _$IngredientMasterImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'defaultUnit': instance.defaultUnit,
      'category': instance.category,
      'aliases': instance.aliases,
      'barcode': instance.barcode,
      'imageUrl': instance.imageUrl,
      'shelfLifeDays': instance.shelfLifeDays,
      'createdAt': instance.createdAt.toIso8601String(),
      'updatedAt': instance.updatedAt.toIso8601String(),
    };
