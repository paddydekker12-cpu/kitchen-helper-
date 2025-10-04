import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../../core/constants/app_constants.dart';
import '../../core/error/exceptions.dart';
import '../../domain/entities/user.dart';

/// Local data source for authentication
abstract class AuthLocalDataSource {
  Future<void> saveUser(User user);
  Future<User?> getUser();
  Future<void> deleteUser();
  
  Future<void> saveToken(String token);
  Future<String?> getToken();
  Future<void> deleteToken();
  
  Future<void> saveUserId(String userId);
  Future<String?> getUserId();
  Future<void> deleteUserId();
  
  Future<void> saveHouseholdId(String householdId);
  Future<String?> getHouseholdId();
  Future<void> deleteHouseholdId();
}

/// Implementation of AuthLocalDataSource
class AuthLocalDataSourceImpl implements AuthLocalDataSource {
  final FlutterSecureStorage _storage;
  
  AuthLocalDataSourceImpl(this._storage);
  
  @override
  Future<void> saveUser(User user) async {
    try {
      await _storage.write(
        key: 'user_data',
        value: user.toJson().toString(),
      );
    } catch (e) {
      throw CacheException('Failed to save user data');
    }
  }
  
  @override
  Future<User?> getUser() async {
    try {
      final userData = await _storage.read(key: 'user_data');
      if (userData != null) {
        // Note: In a real app, you'd parse the JSON properly
        // This is simplified for the example
        return null; // Would parse from userData
      }
      return null;
    } catch (e) {
      throw CacheException('Failed to get user data');
    }
  }
  
  @override
  Future<void> deleteUser() async {
    try {
      await _storage.delete(key: 'user_data');
    } catch (e) {
      throw CacheException('Failed to delete user data');
    }
  }
  
  @override
  Future<void> saveToken(String token) async {
    try {
      await _storage.write(key: AppConstants.authTokenKey, value: token);
    } catch (e) {
      throw CacheException('Failed to save token');
    }
  }
  
  @override
  Future<String?> getToken() async {
    try {
      return await _storage.read(key: AppConstants.authTokenKey);
    } catch (e) {
      throw CacheException('Failed to get token');
    }
  }
  
  @override
  Future<void> deleteToken() async {
    try {
      await _storage.delete(key: AppConstants.authTokenKey);
    } catch (e) {
      throw CacheException('Failed to delete token');
    }
  }
  
  @override
  Future<void> saveUserId(String userId) async {
    try {
      await _storage.write(key: AppConstants.userIdKey, value: userId);
    } catch (e) {
      throw CacheException('Failed to save user ID');
    }
  }
  
  @override
  Future<String?> getUserId() async {
    try {
      return await _storage.read(key: AppConstants.userIdKey);
    } catch (e) {
      throw CacheException('Failed to get user ID');
    }
  }
  
  @override
  Future<void> deleteUserId() async {
    try {
      await _storage.delete(key: AppConstants.userIdKey);
    } catch (e) {
      throw CacheException('Failed to delete user ID');
    }
  }
  
  @override
  Future<void> saveHouseholdId(String householdId) async {
    try {
      await _storage.write(key: AppConstants.householdIdKey, value: householdId);
    } catch (e) {
      throw CacheException('Failed to save household ID');
    }
  }
  
  @override
  Future<String?> getHouseholdId() async {
    try {
      return await _storage.read(key: AppConstants.householdIdKey);
    } catch (e) {
      throw CacheException('Failed to get household ID');
    }
  }
  
  @override
  Future<void> deleteHouseholdId() async {
    try {
      await _storage.delete(key: AppConstants.householdIdKey);
    } catch (e) {
      throw CacheException('Failed to delete household ID');
    }
  }
}
