import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

class SentryService {
  static bool _initialized = false;

  /// Initialize Sentry with environment-specific configuration
  static Future<void> init() async {
    if (_initialized) return;

    final dsn = _getSentryDsn();
    if (dsn == null) {
      debugPrint('Sentry DSN not configured, skipping initialization');
      return;
    }

    await SentryFlutter.init(
      (options) {
        options.dsn = dsn;
        options.environment = _getEnvironment();
        options.tracesSampleRate = _getTracesSampleRate();
        options.profilesSampleRate = _getProfilesSampleRate();
        
        // Platform-specific settings
        if (kIsWeb) {
          options.platform = SentryPlatform.web;
        } else if (Platform.isAndroid) {
          options.platform = SentryPlatform.android;
        } else if (Platform.isIOS) {
          options.platform = SentryPlatform.iOS;
        }

        // Performance monitoring
        options.enableAutoPerformanceTracing = true;
        options.enableUserInteractionTracing = true;
        
        // Error handling
        options.attachStacktrace = true;
        options.sendDefaultPii = false;
        
        // Debug settings
        if (kDebugMode) {
          options.debug = true;
          options.logger = SentryLogger();
        }
      },
      appRunner: () {
        _initialized = true;
        debugPrint('Sentry initialized successfully');
      },
    );
  }

  /// Capture an exception
  static Future<void> captureException(
    dynamic throwable, {
    dynamic stackTrace,
    String? hint,
    Map<String, dynamic>? extra,
  }) async {
    if (!_initialized) return;
    
    await Sentry.captureException(
      throwable,
      stackTrace: stackTrace,
      hint: hint,
      withScope: (scope) {
        if (extra != null) {
          scope.setExtras(extra);
        }
        scope.setTag('platform', _getPlatformTag());
        scope.setTag('environment', _getEnvironment());
      },
    );
  }

  /// Capture a message
  static Future<void> captureMessage(
    String message, {
    SentryLevel level = SentryLevel.info,
    Map<String, dynamic>? extra,
  }) async {
    if (!_initialized) return;
    
    await Sentry.captureMessage(
      message,
      level: level,
      withScope: (scope) {
        if (extra != null) {
          scope.setExtras(extra);
        }
        scope.setTag('platform', _getPlatformTag());
        scope.setTag('environment', _getEnvironment());
      },
    );
  }

  /// Add breadcrumb for debugging
  static void addBreadcrumb({
    required String message,
    String? category,
    SentryLevel level = SentryLevel.info,
    Map<String, dynamic>? data,
  }) {
    if (!_initialized) return;
    
    Sentry.addBreadcrumb(
      Breadcrumb(
        message: message,
        category: category,
        level: level,
        data: data,
      ),
    );
  }

  /// Set user context
  static void setUser({
    String? id,
    String? email,
    String? username,
    Map<String, dynamic>? extra,
  }) {
    if (!_initialized) return;
    
    Sentry.configureScope((scope) {
      scope.setUser(SentryUser(
        id: id,
        email: email,
        username: username,
        extras: extra,
      ));
    });
  }

  /// Set custom tags
  static void setTag(String key, String value) {
    if (!_initialized) return;
    
    Sentry.configureScope((scope) {
      scope.setTag(key, value);
    });
  }

  /// Set custom context
  static void setContext(String key, Map<String, dynamic> context) {
    if (!_initialized) return;
    
    Sentry.configureScope((scope) {
      scope.setContext(key, context);
    });
  }

  // Private helper methods
  static String? _getSentryDsn() {
    // Try environment-specific DSN first
    final env = _getEnvironment();
    final envDsn = dotenv.env['SENTRY_DSN_${env.toUpperCase()}'];
    if (envDsn != null && envDsn.isNotEmpty) {
      return envDsn;
    }
    
    // Fall back to general DSN
    return dotenv.env['SENTRY_DSN'];
  }

  static String _getEnvironment() {
    return dotenv.env['ENVIRONMENT'] ?? (kDebugMode ? 'development' : 'production');
  }

  static double _getTracesSampleRate() {
    final rate = dotenv.env['SENTRY_TRACES_SAMPLE_RATE'];
    return rate != null ? double.tryParse(rate) ?? 0.1 : 0.1;
  }

  static double _getProfilesSampleRate() {
    final rate = dotenv.env['SENTRY_PROFILES_SAMPLE_RATE'];
    return rate != null ? double.tryParse(rate) ?? 0.0 : 0.0;
  }

  static String _getPlatformTag() {
    if (kIsWeb) return 'web';
    if (Platform.isAndroid) return 'android';
    if (Platform.isIOS) return 'ios';
    return 'unknown';
  }
}
