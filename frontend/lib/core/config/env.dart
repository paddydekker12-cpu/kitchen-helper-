import 'package:flutter_dotenv/flutter_dotenv.dart';
import '../constants/app_constants.dart';

/// Environment configuration
class Env {
  static String get apiBaseUrl => dotenv.env['API_BASE_URL'] ?? AppConstants.defaultApiBaseUrl;
  static String get appName => dotenv.env['APP_NAME'] ?? 'EcoFridge';
  static String get appVersion => dotenv.env['APP_VERSION'] ?? '1.0.0';
  
  /// Initialize environment variables
  static Future<void> init() async {
    try {
      await dotenv.load(fileName: '.env');
    } catch (e) {
      // .env file not found, use defaults
      print('Warning: .env file not found, using default values');
    }
  }
}
