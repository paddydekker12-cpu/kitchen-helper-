// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'pantry_item.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

PantryItem _$PantryItemFromJson(Map<String, dynamic> json) {
  return _PantryItem.fromJson(json);
}

/// @nodoc
mixin _$PantryItem {
  String get id => throw _privateConstructorUsedError;
  String get householdId => throw _privateConstructorUsedError;
  String? get ingredientId => throw _privateConstructorUsedError;
  String? get freeTextName => throw _privateConstructorUsedError;
  double get quantity => throw _privateConstructorUsedError;
  String get unit => throw _privateConstructorUsedError;
  String get location => throw _privateConstructorUsedError;
  DateTime? get expiryDate => throw _privateConstructorUsedError;
  String? get barcode => throw _privateConstructorUsedError;
  String? get notes => throw _privateConstructorUsedError;
  bool get isDeleted => throw _privateConstructorUsedError;
  DateTime get createdAt => throw _privateConstructorUsedError;
  DateTime get updatedAt => throw _privateConstructorUsedError;

  /// Serializes this PantryItem to a JSON map.
  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;

  /// Create a copy of PantryItem
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  $PantryItemCopyWith<PantryItem> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $PantryItemCopyWith<$Res> {
  factory $PantryItemCopyWith(
          PantryItem value, $Res Function(PantryItem) then) =
      _$PantryItemCopyWithImpl<$Res, PantryItem>;
  @useResult
  $Res call(
      {String id,
      String householdId,
      String? ingredientId,
      String? freeTextName,
      double quantity,
      String unit,
      String location,
      DateTime? expiryDate,
      String? barcode,
      String? notes,
      bool isDeleted,
      DateTime createdAt,
      DateTime updatedAt});
}

/// @nodoc
class _$PantryItemCopyWithImpl<$Res, $Val extends PantryItem>
    implements $PantryItemCopyWith<$Res> {
  _$PantryItemCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  /// Create a copy of PantryItem
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? householdId = null,
    Object? ingredientId = freezed,
    Object? freeTextName = freezed,
    Object? quantity = null,
    Object? unit = null,
    Object? location = null,
    Object? expiryDate = freezed,
    Object? barcode = freezed,
    Object? notes = freezed,
    Object? isDeleted = null,
    Object? createdAt = null,
    Object? updatedAt = null,
  }) {
    return _then(_value.copyWith(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      householdId: null == householdId
          ? _value.householdId
          : householdId // ignore: cast_nullable_to_non_nullable
              as String,
      ingredientId: freezed == ingredientId
          ? _value.ingredientId
          : ingredientId // ignore: cast_nullable_to_non_nullable
              as String?,
      freeTextName: freezed == freeTextName
          ? _value.freeTextName
          : freeTextName // ignore: cast_nullable_to_non_nullable
              as String?,
      quantity: null == quantity
          ? _value.quantity
          : quantity // ignore: cast_nullable_to_non_nullable
              as double,
      unit: null == unit
          ? _value.unit
          : unit // ignore: cast_nullable_to_non_nullable
              as String,
      location: null == location
          ? _value.location
          : location // ignore: cast_nullable_to_non_nullable
              as String,
      expiryDate: freezed == expiryDate
          ? _value.expiryDate
          : expiryDate // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      barcode: freezed == barcode
          ? _value.barcode
          : barcode // ignore: cast_nullable_to_non_nullable
              as String?,
      notes: freezed == notes
          ? _value.notes
          : notes // ignore: cast_nullable_to_non_nullable
              as String?,
      isDeleted: null == isDeleted
          ? _value.isDeleted
          : isDeleted // ignore: cast_nullable_to_non_nullable
              as bool,
      createdAt: null == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      updatedAt: null == updatedAt
          ? _value.updatedAt
          : updatedAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$PantryItemImplCopyWith<$Res>
    implements $PantryItemCopyWith<$Res> {
  factory _$$PantryItemImplCopyWith(
          _$PantryItemImpl value, $Res Function(_$PantryItemImpl) then) =
      __$$PantryItemImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String householdId,
      String? ingredientId,
      String? freeTextName,
      double quantity,
      String unit,
      String location,
      DateTime? expiryDate,
      String? barcode,
      String? notes,
      bool isDeleted,
      DateTime createdAt,
      DateTime updatedAt});
}

/// @nodoc
class __$$PantryItemImplCopyWithImpl<$Res>
    extends _$PantryItemCopyWithImpl<$Res, _$PantryItemImpl>
    implements _$$PantryItemImplCopyWith<$Res> {
  __$$PantryItemImplCopyWithImpl(
      _$PantryItemImpl _value, $Res Function(_$PantryItemImpl) _then)
      : super(_value, _then);

  /// Create a copy of PantryItem
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? householdId = null,
    Object? ingredientId = freezed,
    Object? freeTextName = freezed,
    Object? quantity = null,
    Object? unit = null,
    Object? location = null,
    Object? expiryDate = freezed,
    Object? barcode = freezed,
    Object? notes = freezed,
    Object? isDeleted = null,
    Object? createdAt = null,
    Object? updatedAt = null,
  }) {
    return _then(_$PantryItemImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      householdId: null == householdId
          ? _value.householdId
          : householdId // ignore: cast_nullable_to_non_nullable
              as String,
      ingredientId: freezed == ingredientId
          ? _value.ingredientId
          : ingredientId // ignore: cast_nullable_to_non_nullable
              as String?,
      freeTextName: freezed == freeTextName
          ? _value.freeTextName
          : freeTextName // ignore: cast_nullable_to_non_nullable
              as String?,
      quantity: null == quantity
          ? _value.quantity
          : quantity // ignore: cast_nullable_to_non_nullable
              as double,
      unit: null == unit
          ? _value.unit
          : unit // ignore: cast_nullable_to_non_nullable
              as String,
      location: null == location
          ? _value.location
          : location // ignore: cast_nullable_to_non_nullable
              as String,
      expiryDate: freezed == expiryDate
          ? _value.expiryDate
          : expiryDate // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      barcode: freezed == barcode
          ? _value.barcode
          : barcode // ignore: cast_nullable_to_non_nullable
              as String?,
      notes: freezed == notes
          ? _value.notes
          : notes // ignore: cast_nullable_to_non_nullable
              as String?,
      isDeleted: null == isDeleted
          ? _value.isDeleted
          : isDeleted // ignore: cast_nullable_to_non_nullable
              as bool,
      createdAt: null == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      updatedAt: null == updatedAt
          ? _value.updatedAt
          : updatedAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$PantryItemImpl implements _PantryItem {
  const _$PantryItemImpl(
      {required this.id,
      required this.householdId,
      this.ingredientId,
      this.freeTextName,
      required this.quantity,
      required this.unit,
      this.location = 'PANTRY',
      this.expiryDate,
      this.barcode,
      this.notes,
      this.isDeleted = false,
      required this.createdAt,
      required this.updatedAt});

  factory _$PantryItemImpl.fromJson(Map<String, dynamic> json) =>
      _$$PantryItemImplFromJson(json);

  @override
  final String id;
  @override
  final String householdId;
  @override
  final String? ingredientId;
  @override
  final String? freeTextName;
  @override
  final double quantity;
  @override
  final String unit;
  @override
  @JsonKey()
  final String location;
  @override
  final DateTime? expiryDate;
  @override
  final String? barcode;
  @override
  final String? notes;
  @override
  @JsonKey()
  final bool isDeleted;
  @override
  final DateTime createdAt;
  @override
  final DateTime updatedAt;

  @override
  String toString() {
    return 'PantryItem(id: $id, householdId: $householdId, ingredientId: $ingredientId, freeTextName: $freeTextName, quantity: $quantity, unit: $unit, location: $location, expiryDate: $expiryDate, barcode: $barcode, notes: $notes, isDeleted: $isDeleted, createdAt: $createdAt, updatedAt: $updatedAt)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$PantryItemImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.householdId, householdId) ||
                other.householdId == householdId) &&
            (identical(other.ingredientId, ingredientId) ||
                other.ingredientId == ingredientId) &&
            (identical(other.freeTextName, freeTextName) ||
                other.freeTextName == freeTextName) &&
            (identical(other.quantity, quantity) ||
                other.quantity == quantity) &&
            (identical(other.unit, unit) || other.unit == unit) &&
            (identical(other.location, location) ||
                other.location == location) &&
            (identical(other.expiryDate, expiryDate) ||
                other.expiryDate == expiryDate) &&
            (identical(other.barcode, barcode) || other.barcode == barcode) &&
            (identical(other.notes, notes) || other.notes == notes) &&
            (identical(other.isDeleted, isDeleted) ||
                other.isDeleted == isDeleted) &&
            (identical(other.createdAt, createdAt) ||
                other.createdAt == createdAt) &&
            (identical(other.updatedAt, updatedAt) ||
                other.updatedAt == updatedAt));
  }

  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  int get hashCode => Object.hash(
      runtimeType,
      id,
      householdId,
      ingredientId,
      freeTextName,
      quantity,
      unit,
      location,
      expiryDate,
      barcode,
      notes,
      isDeleted,
      createdAt,
      updatedAt);

  /// Create a copy of PantryItem
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  @pragma('vm:prefer-inline')
  _$$PantryItemImplCopyWith<_$PantryItemImpl> get copyWith =>
      __$$PantryItemImplCopyWithImpl<_$PantryItemImpl>(this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$PantryItemImplToJson(
      this,
    );
  }
}

abstract class _PantryItem implements PantryItem {
  const factory _PantryItem(
      {required final String id,
      required final String householdId,
      final String? ingredientId,
      final String? freeTextName,
      required final double quantity,
      required final String unit,
      final String location,
      final DateTime? expiryDate,
      final String? barcode,
      final String? notes,
      final bool isDeleted,
      required final DateTime createdAt,
      required final DateTime updatedAt}) = _$PantryItemImpl;

  factory _PantryItem.fromJson(Map<String, dynamic> json) =
      _$PantryItemImpl.fromJson;

  @override
  String get id;
  @override
  String get householdId;
  @override
  String? get ingredientId;
  @override
  String? get freeTextName;
  @override
  double get quantity;
  @override
  String get unit;
  @override
  String get location;
  @override
  DateTime? get expiryDate;
  @override
  String? get barcode;
  @override
  String? get notes;
  @override
  bool get isDeleted;
  @override
  DateTime get createdAt;
  @override
  DateTime get updatedAt;

  /// Create a copy of PantryItem
  /// with the given fields replaced by the non-null parameter values.
  @override
  @JsonKey(includeFromJson: false, includeToJson: false)
  _$$PantryItemImplCopyWith<_$PantryItemImpl> get copyWith =>
      throw _privateConstructorUsedError;
}

IngredientMaster _$IngredientMasterFromJson(Map<String, dynamic> json) {
  return _IngredientMaster.fromJson(json);
}

/// @nodoc
mixin _$IngredientMaster {
  String get id => throw _privateConstructorUsedError;
  String get name => throw _privateConstructorUsedError;
  String get defaultUnit => throw _privateConstructorUsedError;
  String? get category => throw _privateConstructorUsedError;
  String? get aliases => throw _privateConstructorUsedError;
  String? get barcode => throw _privateConstructorUsedError;
  String? get imageUrl => throw _privateConstructorUsedError;
  int? get shelfLifeDays => throw _privateConstructorUsedError;
  DateTime get createdAt => throw _privateConstructorUsedError;
  DateTime get updatedAt => throw _privateConstructorUsedError;

  /// Serializes this IngredientMaster to a JSON map.
  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;

  /// Create a copy of IngredientMaster
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  $IngredientMasterCopyWith<IngredientMaster> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $IngredientMasterCopyWith<$Res> {
  factory $IngredientMasterCopyWith(
          IngredientMaster value, $Res Function(IngredientMaster) then) =
      _$IngredientMasterCopyWithImpl<$Res, IngredientMaster>;
  @useResult
  $Res call(
      {String id,
      String name,
      String defaultUnit,
      String? category,
      String? aliases,
      String? barcode,
      String? imageUrl,
      int? shelfLifeDays,
      DateTime createdAt,
      DateTime updatedAt});
}

/// @nodoc
class _$IngredientMasterCopyWithImpl<$Res, $Val extends IngredientMaster>
    implements $IngredientMasterCopyWith<$Res> {
  _$IngredientMasterCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  /// Create a copy of IngredientMaster
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? name = null,
    Object? defaultUnit = null,
    Object? category = freezed,
    Object? aliases = freezed,
    Object? barcode = freezed,
    Object? imageUrl = freezed,
    Object? shelfLifeDays = freezed,
    Object? createdAt = null,
    Object? updatedAt = null,
  }) {
    return _then(_value.copyWith(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      name: null == name
          ? _value.name
          : name // ignore: cast_nullable_to_non_nullable
              as String,
      defaultUnit: null == defaultUnit
          ? _value.defaultUnit
          : defaultUnit // ignore: cast_nullable_to_non_nullable
              as String,
      category: freezed == category
          ? _value.category
          : category // ignore: cast_nullable_to_non_nullable
              as String?,
      aliases: freezed == aliases
          ? _value.aliases
          : aliases // ignore: cast_nullable_to_non_nullable
              as String?,
      barcode: freezed == barcode
          ? _value.barcode
          : barcode // ignore: cast_nullable_to_non_nullable
              as String?,
      imageUrl: freezed == imageUrl
          ? _value.imageUrl
          : imageUrl // ignore: cast_nullable_to_non_nullable
              as String?,
      shelfLifeDays: freezed == shelfLifeDays
          ? _value.shelfLifeDays
          : shelfLifeDays // ignore: cast_nullable_to_non_nullable
              as int?,
      createdAt: null == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      updatedAt: null == updatedAt
          ? _value.updatedAt
          : updatedAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$IngredientMasterImplCopyWith<$Res>
    implements $IngredientMasterCopyWith<$Res> {
  factory _$$IngredientMasterImplCopyWith(_$IngredientMasterImpl value,
          $Res Function(_$IngredientMasterImpl) then) =
      __$$IngredientMasterImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String name,
      String defaultUnit,
      String? category,
      String? aliases,
      String? barcode,
      String? imageUrl,
      int? shelfLifeDays,
      DateTime createdAt,
      DateTime updatedAt});
}

/// @nodoc
class __$$IngredientMasterImplCopyWithImpl<$Res>
    extends _$IngredientMasterCopyWithImpl<$Res, _$IngredientMasterImpl>
    implements _$$IngredientMasterImplCopyWith<$Res> {
  __$$IngredientMasterImplCopyWithImpl(_$IngredientMasterImpl _value,
      $Res Function(_$IngredientMasterImpl) _then)
      : super(_value, _then);

  /// Create a copy of IngredientMaster
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? name = null,
    Object? defaultUnit = null,
    Object? category = freezed,
    Object? aliases = freezed,
    Object? barcode = freezed,
    Object? imageUrl = freezed,
    Object? shelfLifeDays = freezed,
    Object? createdAt = null,
    Object? updatedAt = null,
  }) {
    return _then(_$IngredientMasterImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      name: null == name
          ? _value.name
          : name // ignore: cast_nullable_to_non_nullable
              as String,
      defaultUnit: null == defaultUnit
          ? _value.defaultUnit
          : defaultUnit // ignore: cast_nullable_to_non_nullable
              as String,
      category: freezed == category
          ? _value.category
          : category // ignore: cast_nullable_to_non_nullable
              as String?,
      aliases: freezed == aliases
          ? _value.aliases
          : aliases // ignore: cast_nullable_to_non_nullable
              as String?,
      barcode: freezed == barcode
          ? _value.barcode
          : barcode // ignore: cast_nullable_to_non_nullable
              as String?,
      imageUrl: freezed == imageUrl
          ? _value.imageUrl
          : imageUrl // ignore: cast_nullable_to_non_nullable
              as String?,
      shelfLifeDays: freezed == shelfLifeDays
          ? _value.shelfLifeDays
          : shelfLifeDays // ignore: cast_nullable_to_non_nullable
              as int?,
      createdAt: null == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
      updatedAt: null == updatedAt
          ? _value.updatedAt
          : updatedAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$IngredientMasterImpl implements _IngredientMaster {
  const _$IngredientMasterImpl(
      {required this.id,
      required this.name,
      required this.defaultUnit,
      this.category,
      this.aliases,
      this.barcode,
      this.imageUrl,
      this.shelfLifeDays,
      required this.createdAt,
      required this.updatedAt});

  factory _$IngredientMasterImpl.fromJson(Map<String, dynamic> json) =>
      _$$IngredientMasterImplFromJson(json);

  @override
  final String id;
  @override
  final String name;
  @override
  final String defaultUnit;
  @override
  final String? category;
  @override
  final String? aliases;
  @override
  final String? barcode;
  @override
  final String? imageUrl;
  @override
  final int? shelfLifeDays;
  @override
  final DateTime createdAt;
  @override
  final DateTime updatedAt;

  @override
  String toString() {
    return 'IngredientMaster(id: $id, name: $name, defaultUnit: $defaultUnit, category: $category, aliases: $aliases, barcode: $barcode, imageUrl: $imageUrl, shelfLifeDays: $shelfLifeDays, createdAt: $createdAt, updatedAt: $updatedAt)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$IngredientMasterImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.name, name) || other.name == name) &&
            (identical(other.defaultUnit, defaultUnit) ||
                other.defaultUnit == defaultUnit) &&
            (identical(other.category, category) ||
                other.category == category) &&
            (identical(other.aliases, aliases) || other.aliases == aliases) &&
            (identical(other.barcode, barcode) || other.barcode == barcode) &&
            (identical(other.imageUrl, imageUrl) ||
                other.imageUrl == imageUrl) &&
            (identical(other.shelfLifeDays, shelfLifeDays) ||
                other.shelfLifeDays == shelfLifeDays) &&
            (identical(other.createdAt, createdAt) ||
                other.createdAt == createdAt) &&
            (identical(other.updatedAt, updatedAt) ||
                other.updatedAt == updatedAt));
  }

  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  int get hashCode => Object.hash(runtimeType, id, name, defaultUnit, category,
      aliases, barcode, imageUrl, shelfLifeDays, createdAt, updatedAt);

  /// Create a copy of IngredientMaster
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  @pragma('vm:prefer-inline')
  _$$IngredientMasterImplCopyWith<_$IngredientMasterImpl> get copyWith =>
      __$$IngredientMasterImplCopyWithImpl<_$IngredientMasterImpl>(
          this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$IngredientMasterImplToJson(
      this,
    );
  }
}

abstract class _IngredientMaster implements IngredientMaster {
  const factory _IngredientMaster(
      {required final String id,
      required final String name,
      required final String defaultUnit,
      final String? category,
      final String? aliases,
      final String? barcode,
      final String? imageUrl,
      final int? shelfLifeDays,
      required final DateTime createdAt,
      required final DateTime updatedAt}) = _$IngredientMasterImpl;

  factory _IngredientMaster.fromJson(Map<String, dynamic> json) =
      _$IngredientMasterImpl.fromJson;

  @override
  String get id;
  @override
  String get name;
  @override
  String get defaultUnit;
  @override
  String? get category;
  @override
  String? get aliases;
  @override
  String? get barcode;
  @override
  String? get imageUrl;
  @override
  int? get shelfLifeDays;
  @override
  DateTime get createdAt;
  @override
  DateTime get updatedAt;

  /// Create a copy of IngredientMaster
  /// with the given fields replaced by the non-null parameter values.
  @override
  @JsonKey(includeFromJson: false, includeToJson: false)
  _$$IngredientMasterImplCopyWith<_$IngredientMasterImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
