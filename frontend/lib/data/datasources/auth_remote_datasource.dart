import 'package:dio/dio.dart';
import '../../core/network/api_client.dart';
import '../../core/error/exceptions.dart';
import '../../domain/entities/user.dart';

/// Remote data source for authentication
abstract class AuthRemoteDataSource {
  Future<User> signIn({
    required String email,
    required String password,
  });
  
  Future<User> signUp({
    required String email,
    required String password,
    String? name,
  });
  
  Future<void> signOut();
  
  Future<User?> getCurrentUser();
  
  Future<String> refreshToken();
}

/// Implementation of AuthRemoteDataSource
class AuthRemoteDataSourceImpl implements AuthRemoteDataSource {
  final ApiClient _apiClient;
  
  AuthRemoteDataSourceImpl(this._apiClient);
  
  @override
  Future<User> signIn({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _apiClient.post('/auth/signin', data: {
        'email': email,
        'password': password,
      });
      
      if (response.statusCode == 200) {
        return User.fromJson(response.data['user']);
      } else {
        throw ServerException('Sign in failed');
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Sign in failed');
    }
  }
  
  @override
  Future<User> signUp({
    required String email,
    required String password,
    String? name,
  }) async {
    try {
      final response = await _apiClient.post('/auth/signup', data: {
        'email': email,
        'password': password,
        if (name != null) 'name': name,
      });
      
      if (response.statusCode == 201) {
        return User.fromJson(response.data['user']);
      } else {
        throw ServerException('Sign up failed');
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Sign up failed');
    }
  }
  
  @override
  Future<void> signOut() async {
    try {
      await _apiClient.post('/auth/signout');
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Sign out failed');
    }
  }
  
  @override
  Future<User?> getCurrentUser() async {
    try {
      final response = await _apiClient.get('/auth/me');
      
      if (response.statusCode == 200) {
        return User.fromJson(response.data);
      } else {
        return null;
      }
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return null;
      }
      throw ServerException(e.message ?? 'Failed to get current user');
    }
  }
  
  @override
  Future<String> refreshToken() async {
    try {
      final response = await _apiClient.post('/auth/refresh');
      
      if (response.statusCode == 200) {
        return response.data['token'];
      } else {
        throw ServerException('Token refresh failed');
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Token refresh failed');
    }
  }
}
