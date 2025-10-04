import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/auth_provider.dart';
import '../screens/auth/login_screen.dart';
import '../screens/auth/signup_screen.dart';
import '../screens/onboarding/onboarding_screen.dart';
import '../screens/pantry/pantry_screen.dart';
import '../screens/recipes/recipes_screen.dart';
import '../screens/shopping/shopping_list_screen.dart';
import '../screens/splash/splash_screen.dart';

/// App router configuration
final appRouterProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authProvider);
  
  return GoRouter(
    initialLocation: '/splash',
    redirect: (context, state) {
      final isAuthenticated = authState.isAuthenticated;
      final isLoading = authState.isLoading;
      
      // Show splash while loading
      if (isLoading && state.uri.path != '/splash') {
        return '/splash';
      }
      
      // Redirect to login if not authenticated
      if (!isAuthenticated && !_isAuthRoute(state.uri.path)) {
        return '/login';
      }
      
      // Redirect to pantry if authenticated and on auth routes
      if (isAuthenticated && _isAuthRoute(state.uri.path)) {
        return '/pantry';
      }
      
      return null;
    },
    routes: [
      // Splash route
      GoRoute(
        path: '/splash',
        name: 'splash',
        builder: (context, state) => const SplashScreen(),
      ),
      
      // Auth routes
      GoRoute(
        path: '/login',
        name: 'login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/signup',
        name: 'signup',
        builder: (context, state) => const SignupScreen(),
      ),
      
      // Onboarding route
      GoRoute(
        path: '/onboarding',
        name: 'onboarding',
        builder: (context, state) => const OnboardingScreen(),
      ),
      
      // Main app routes
      GoRoute(
        path: '/pantry',
        name: 'pantry',
        builder: (context, state) => const PantryScreen(),
      ),
      GoRoute(
        path: '/recipes',
        name: 'recipes',
        builder: (context, state) => const RecipesScreen(),
      ),
      GoRoute(
        path: '/shopping',
        name: 'shopping',
        builder: (context, state) => const ShoppingListScreen(),
      ),
    ],
  );
});

/// Check if the current route is an authentication route
bool _isAuthRoute(String location) {
  return location == '/login' || location == '/signup' || location == '/splash';
}
