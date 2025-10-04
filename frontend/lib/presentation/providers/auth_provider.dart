import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../../core/network/api_client.dart';
import '../../core/network/network_info.dart';
import '../../data/datasources/auth_local_datasource.dart';
import '../../data/datasources/auth_remote_datasource.dart';
import '../../data/repositories/auth_repository_impl.dart';
import '../../domain/entities/user.dart';
import '../../domain/repositories/auth_repository.dart';

/// API Client Provider
final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

/// Network Info Provider
final networkInfoProvider = Provider<NetworkInfo>((ref) => NetworkInfoImpl());

/// Auth Local Data Source Provider
final authLocalDataSourceProvider = Provider<AuthLocalDataSource>((ref) {
  return AuthLocalDataSourceImpl(const FlutterSecureStorage());
});

/// Auth Remote Data Source Provider
final authRemoteDataSourceProvider = Provider<AuthRemoteDataSource>((ref) {
  final apiClient = ref.watch(apiClientProvider);
  return AuthRemoteDataSourceImpl(apiClient);
});

/// Auth Repository Provider
final authRepositoryProvider = Provider<AuthRepository>((ref) {
  final remoteDataSource = ref.watch(authRemoteDataSourceProvider);
  final localDataSource = ref.watch(authLocalDataSourceProvider);
  final networkInfo = ref.watch(networkInfoProvider);
  
  return AuthRepositoryImpl(remoteDataSource, localDataSource, networkInfo);
});

/// Auth State
class AuthState {
  final User? user;
  final bool isLoading;
  final String? error;
  final bool isAuthenticated;
  
  const AuthState({
    this.user,
    this.isLoading = false,
    this.error,
    this.isAuthenticated = false,
  });
  
  AuthState copyWith({
    User? user,
    bool? isLoading,
    String? error,
    bool? isAuthenticated,
  }) {
    return AuthState(
      user: user ?? this.user,
      isLoading: isLoading ?? this.isLoading,
      error: error,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
    );
  }
}

/// Auth Notifier
class AuthNotifier extends StateNotifier<AuthState> {
  final AuthRepository _authRepository;
  
  AuthNotifier(this._authRepository) : super(const AuthState()) {
    _checkAuthStatus();
  }
  
  Future<void> _checkAuthStatus() async {
    state = state.copyWith(isLoading: true);
    
    final isAuthenticated = await _authRepository.isAuthenticated();
    if (isAuthenticated) {
      final userResult = await _authRepository.getCurrentUser();
      userResult.when(
        success: (user) {
          state = state.copyWith(
            user: user,
            isAuthenticated: user != null,
            isLoading: false,
          );
        },
        failure: (failure) {
          state = state.copyWith(
            error: failure.message,
            isLoading: false,
            isAuthenticated: false,
          );
        },
      );
    } else {
      state = state.copyWith(
        isLoading: false,
        isAuthenticated: false,
      );
    }
  }
  
  Future<void> signIn({
    required String email,
    required String password,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    
    final result = await _authRepository.signIn(
      email: email,
      password: password,
    );
    
    result.when(
      success: (user) {
        state = state.copyWith(
          user: user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        );
      },
      failure: (failure) {
        state = state.copyWith(
          error: failure.message,
          isLoading: false,
          isAuthenticated: false,
        );
      },
    );
  }
  
  Future<void> signUp({
    required String email,
    required String password,
    String? name,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    
    final result = await _authRepository.signUp(
      email: email,
      password: password,
      name: name,
    );
    
    result.when(
      success: (user) {
        state = state.copyWith(
          user: user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        );
      },
      failure: (failure) {
        state = state.copyWith(
          error: failure.message,
          isLoading: false,
          isAuthenticated: false,
        );
      },
    );
  }
  
  Future<void> signOut() async {
    state = state.copyWith(isLoading: true);
    
    final result = await _authRepository.signOut();
    
    result.when(
      success: (_) {
        state = const AuthState();
      },
      failure: (failure) {
        state = state.copyWith(
          error: failure.message,
          isLoading: false,
        );
      },
    );
  }
  
  void clearError() {
    state = state.copyWith(error: null);
  }
}

/// Auth Provider
final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  final authRepository = ref.watch(authRepositoryProvider);
  return AuthNotifier(authRepository);
});
