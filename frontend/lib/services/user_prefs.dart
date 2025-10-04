import 'package:shared_preferences/shared_preferences.dart';

class UserPrefs {
  static const _kUserId = 'user_id';
  static const _kApiBaseUrlOverride = 'api_base_url_override';

  // User ID methods
  static Future<void> setUserId(String id) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kUserId, id);
  }

  static Future<String?> getUserId() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_kUserId);
  }

  // API Base URL override methods
  static Future<void> setApiBaseUrlOverride(String? url) async {
    final prefs = await SharedPreferences.getInstance();
    if (url == null || url.trim().isEmpty) {
      await prefs.remove(_kApiBaseUrlOverride);
    } else {
      await prefs.setString(_kApiBaseUrlOverride, url.trim());
    }
  }

  static Future<String?> getApiBaseUrlOverride() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_kApiBaseUrlOverride);
  }
}
