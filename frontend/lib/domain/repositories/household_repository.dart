import '../entities/household.dart';
import '../../core/utils/result.dart';

/// Household repository interface
abstract class HouseholdRepository {
  /// Get user's households
  Future<Result<List<Household>>> getHouseholds();
  
  /// Create a new household
  Future<Result<Household>> createHousehold({
    required String name,
    String? description,
  });
  
  /// Join a household with invite code
  Future<Result<Household>> joinHousehold({
    required String inviteCode,
  });
  
  /// Get household by ID
  Future<Result<Household>> getHousehold(String id);
  
  /// Update household
  Future<Result<Household>> updateHousehold({
    required String id,
    String? name,
    String? description,
  });
  
  /// Leave household
  Future<Result<void>> leaveHousehold(String id);
}
