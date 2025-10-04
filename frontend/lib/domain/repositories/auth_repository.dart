import '../entities/user.dart';
import '../../core/utils/result.dart';

/// Authentication repository interface
abstract class AuthRepository {
  /// Sign in with email and password
  Future<Result<User>> signIn({
    required String email,
    required String password,
  });
  
  /// Sign up with email and password
  Future<Result<User>> signUp({
    required String email,
    required String password,
    String? name,
  });
  
  /// Sign out the current user
  Future<Result<void>> signOut();
  
  /// Get the current user
  Future<Result<User?>> getCurrentUser();
  
  /// Check if user is authenticated
  Future<bool> isAuthenticated();
  
  /// Refresh authentication token
  Future<Result<String>> refreshToken();
}
