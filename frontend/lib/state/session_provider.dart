import 'package:flutter/foundation.dart';
import '../http_client.dart';
import '../services/user_prefs.dart';

class SessionProvider extends ChangeNotifier {
  String? _userId;
  
  String? get userId => _userId;

  Future<void> load() async {
    _userId = await UserPrefs.getUserId();
    if (_userId != null) {
      httpClient.userId = _userId;
    }
    notifyListeners();
  }

  Future<void> setUserId(String id) async {
    await UserPrefs.setUserId(id);
    _userId = id;
    httpClient.userId = id;
    notifyListeners();
  }
}
