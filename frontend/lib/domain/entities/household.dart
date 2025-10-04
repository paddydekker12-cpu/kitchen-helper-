import 'package:freezed_annotation/freezed_annotation.dart';

part 'household.freezed.dart';
part 'household.g.dart';

/// Household entity
@freezed
class Household with _$Household {
  const factory Household({
    required String id,
    required String name,
    String? description,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _Household;
  
  factory Household.fromJson(Map<String, dynamic> json) => _$HouseholdFromJson(json);
}

/// Household member entity
@freezed
class HouseholdMember with _$HouseholdMember {
  const factory HouseholdMember({
    required String id,
    required String householdId,
    required String userId,
    required String role,
    required DateTime joinedAt,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _HouseholdMember;
  
  factory HouseholdMember.fromJson(Map<String, dynamic> json) => _$HouseholdMemberFromJson(json);
}
