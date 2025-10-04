import 'dart:convert';
import 'package:http/http.dart' as http;
import '../core/config/env.dart';
import '../models/notification.dart';

class NotificationService {
  static const String _baseUrl = '${Env.apiBaseUrl}/api/notifications';

  /// Get notifications for a user in a household
  Future<NotificationPagination> getNotifications({
    required String householdId,
    required String userId,
    int limit = 50,
    int offset = 0,
    bool unreadOnly = false,
  }) async {
    final uri = Uri.parse(_baseUrl).replace(
      queryParameters: {
        'householdId': householdId,
        'userId': userId,
        'limit': limit.toString(),
        'offset': offset.toString(),
        'unreadOnly': unreadOnly.toString(),
      },
    );

    final response = await http.get(uri);

    if (response.statusCode == 200) {
      final jsonData = json.decode(response.body) as Map<String, dynamic>;
      return NotificationPagination.fromJson(jsonData);
    } else {
      throw Exception('Failed to load notifications: ${response.statusCode}');
    }
  }

  /// Mark a specific notification as read
  Future<Notification> markAsRead(String notificationId) async {
    final uri = Uri.parse('$_baseUrl/$notificationId/read');
    
    final response = await http.patch(uri);

    if (response.statusCode == 200) {
      final jsonData = json.decode(response.body) as Map<String, dynamic>;
      return Notification.fromJson(jsonData['notification']);
    } else {
      throw Exception('Failed to mark notification as read: ${response.statusCode}');
    }
  }

  /// Mark all notifications as read for a user in a household
  Future<int> markAllAsRead({
    required String householdId,
    required String userId,
  }) async {
    final uri = Uri.parse('$_baseUrl/read-all');
    
    final response = await http.patch(
      uri,
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'householdId': householdId,
        'userId': userId,
      }),
    );

    if (response.statusCode == 200) {
      final jsonData = json.decode(response.body) as Map<String, dynamic>;
      return jsonData['updatedCount'] as int;
    } else {
      throw Exception('Failed to mark all notifications as read: ${response.statusCode}');
    }
  }

  /// Get count of unread notifications
  Future<int> getUnreadCount({
    required String householdId,
    required String userId,
  }) async {
    final uri = Uri.parse('$_baseUrl/unread-count').replace(
      queryParameters: {
        'householdId': householdId,
        'userId': userId,
      },
    );

    final response = await http.get(uri);

    if (response.statusCode == 200) {
      final jsonData = json.decode(response.body) as Map<String, dynamic>;
      return jsonData['unreadCount'] as int;
    } else {
      throw Exception('Failed to get unread count: ${response.statusCode}');
    }
  }

  /// Poll for new notifications (for real-time updates)
  Future<List<Notification>> pollForNewNotifications({
    required String householdId,
    required String userId,
    DateTime? since,
  }) async {
    final pagination = await getNotifications(
      householdId: householdId,
      userId: userId,
      limit: 50,
      offset: 0,
    );

    if (since != null) {
      return pagination.notifications
          .where((notification) => notification.createdAt.isAfter(since))
          .toList();
    }

    return pagination.notifications;
  }
}
