import '../../core/error/failures.dart' as failures;
import '../../core/error/exceptions.dart';
import '../../core/network/network_info.dart';
import '../../core/utils/result.dart';
import '../../domain/entities/user.dart';
import '../../domain/repositories/auth_repository.dart';
import '../datasources/auth_local_datasource.dart';
import '../datasources/auth_remote_datasource.dart';

/// Implementation of AuthRepository
class AuthRepositoryImpl implements AuthRepository {
  final AuthRemoteDataSource _remoteDataSource;
  final AuthLocalDataSource _localDataSource;
  final NetworkInfo _networkInfo;
  
  AuthRepositoryImpl(
    this._remoteDataSource,
    this._localDataSource,
    this._networkInfo,
  );
  
  @override
  Future<Result<User>> signIn({
    required String email,
    required String password,
  }) async {
    if (await _networkInfo.isConnected) {
      try {
        final user = await _remoteDataSource.signIn(
          email: email,
          password: password,
        );
        
        // Save user data locally
        await _localDataSource.saveUser(user);
        await _localDataSource.saveUserId(user.id);
        
        return Result.success(user);
      } catch (e) {
        return Result.failure(_mapExceptionToFailure(e));
      }
    } else {
      return const Result.failure(failures.NetworkFailure(message: 'No internet connection'));
    }
  }
  
  @override
  Future<Result<User>> signUp({
    required String email,
    required String password,
    String? name,
  }) async {
    if (await _networkInfo.isConnected) {
      try {
        final user = await _remoteDataSource.signUp(
          email: email,
          password: password,
          name: name,
        );
        
        // Save user data locally
        await _localDataSource.saveUser(user);
        await _localDataSource.saveUserId(user.id);
        
        return Result.success(user);
      } catch (e) {
        return Result.failure(_mapExceptionToFailure(e));
      }
    } else {
      return const Result.failure(failures.NetworkFailure(message: 'No internet connection'));
    }
  }
  
  @override
  Future<Result<void>> signOut() async {
    try {
      // Sign out from remote
      if (await _networkInfo.isConnected) {
        await _remoteDataSource.signOut();
      }
      
      // Clear local data
      await _localDataSource.deleteUser();
      await _localDataSource.deleteToken();
      await _localDataSource.deleteUserId();
      await _localDataSource.deleteHouseholdId();
      
      return const Result.success(null);
    } catch (e) {
      return Result.failure(_mapExceptionToFailure(e));
    }
  }
  
  @override
  Future<Result<User?>> getCurrentUser() async {
    try {
      // Try to get from local storage first
      final localUser = await _localDataSource.getUser();
      if (localUser != null) {
        return Result.success(localUser);
      }
      
      // If not in local storage, try remote
      if (await _networkInfo.isConnected) {
        final remoteUser = await _remoteDataSource.getCurrentUser();
        if (remoteUser != null) {
          await _localDataSource.saveUser(remoteUser);
          await _localDataSource.saveUserId(remoteUser.id);
        }
        return Result.success(remoteUser);
      }
      
      return const Result.success(null);
    } catch (e) {
      return Result.failure(_mapExceptionToFailure(e));
    }
  }
  
  @override
  Future<bool> isAuthenticated() async {
    try {
      final token = await _localDataSource.getToken();
      return token != null && token.isNotEmpty;
    } catch (e) {
      return false;
    }
  }
  
  @override
  Future<Result<String>> refreshToken() async {
    if (await _networkInfo.isConnected) {
      try {
        final token = await _remoteDataSource.refreshToken();
        await _localDataSource.saveToken(token);
        return Result.success(token);
      } catch (e) {
        return Result.failure(_mapExceptionToFailure(e));
      }
    } else {
      return const Result.failure(failures.NetworkFailure(message: 'No internet connection'));
    }
  }
  
  failures.Failure _mapExceptionToFailure(dynamic exception) {
    if (exception is ServerException) {
      return failures.Failure.server(
        message: exception.message,
        statusCode: exception.statusCode,
      );
    } else if (exception is NetworkException) {
      return failures.Failure.network(message: exception.message);
    } else if (exception is CacheException) {
      return failures.Failure.cache(message: exception.message);
    } else if (exception is AuthenticationException) {
      return failures.Failure.authentication(message: exception.message);
    } else if (exception is ValidationException) {
      return failures.Failure.validation(
        message: exception.message,
        errors: exception.errors,
      );
    } else {
      return failures.Failure.unknown(message: exception.toString());
    }
  }
}
