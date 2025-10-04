import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:shared_preferences/shared_preferences.dart';

class Env {
  static const String _apiBaseUrlOverrideKey = 'api_base_url_override';
  static bool _initialized = false;

  /// Initialize environment variables
  static Future<void> init() async {
    if (_initialized) return;
    
    try {
      await dotenv.load(fileName: '.env');
    } catch (e) {
      // .env file is optional, continue without it
      debugPrint('No .env file found, using defaults');
    }
    
    _initialized = true;
  }

  /// Get API base URL with platform-smart defaults and user override support
  static Future<String> apiBaseUrl() async {
    // 1. Check user override first
    final prefs = await SharedPreferences.getInstance();
    final userOverride = prefs.getString(_apiBaseUrlOverrideKey);
    if (userOverride != null && userOverride.isNotEmpty) {
      return userOverride;
    }

    // 2. Check dotenv variable
    final envUrl = dotenv.env['API_BASE_URL'];
    if (envUrl != null && envUrl.isNotEmpty) {
      return envUrl;
    }

    // 3. Platform-specific defaults
    if (kIsWeb) {
      return 'http://localhost:3000';
    } else if (Platform.isAndroid) {
      return 'http://10.0.2.2:3000'; // Android emulator host alias
    } else {
      return 'http://localhost:3000'; // iOS sim, desktop, etc.
    }
  }

  /// Set or remove user override for API base URL
  static Future<void> setUserOverride(String? url) async {
    final prefs = await SharedPreferences.getInstance();
    if (url == null || url.trim().isEmpty) {
      await prefs.remove(_apiBaseUrlOverrideKey);
    } else {
      await prefs.setString(_apiBaseUrlOverrideKey, url.trim());
    }
  }

  /// Get current user override (if any)
  static Future<String?> getUserOverride() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_apiBaseUrlOverrideKey);
  }
}
