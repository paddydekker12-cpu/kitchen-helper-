import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/notification.dart';
import '../services/notification_service.dart';

final notificationServiceProvider = Provider<NotificationService>((ref) {
  return NotificationService();
});

final notificationProvider = StateNotifierProvider<NotificationNotifier, NotificationState>((ref) {
  final service = ref.watch(notificationServiceProvider);
  return NotificationNotifier(service);
});

class NotificationState {
  final List<Notification> notifications;
  final int unreadCount;
  final bool isLoading;
  final String? error;
  final DateTime? lastPollTime;

  NotificationState({
    this.notifications = const [],
    this.unreadCount = 0,
    this.isLoading = false,
    this.error,
    this.lastPollTime,
  });

  NotificationState copyWith({
    List<Notification>? notifications,
    int? unreadCount,
    bool? isLoading,
    String? error,
    DateTime? lastPollTime,
  }) {
    return NotificationState(
      notifications: notifications ?? this.notifications,
      unreadCount: unreadCount ?? this.unreadCount,
      isLoading: isLoading ?? this.isLoading,
      error: error,
      lastPollTime: lastPollTime ?? this.lastPollTime,
    );
  }
}

class NotificationNotifier extends StateNotifier<NotificationState> {
  final NotificationService _service;
  Timer? _pollingTimer;
  String? _currentHouseholdId;
  String? _currentUserId;

  NotificationNotifier(this._service) : super(NotificationState());

  /// Load notifications for a user in a household
  Future<void> loadNotifications({
    required String householdId,
    required String userId,
    bool unreadOnly = false,
  }) async {
    if (_currentHouseholdId != householdId || _currentUserId != userId) {
      _currentHouseholdId = householdId;
      _currentUserId = userId;
      _stopPolling();
      _startPolling();
    }

    state = state.copyWith(isLoading: true, error: null);

    try {
      final pagination = await _service.getNotifications(
        householdId: householdId,
        userId: userId,
        unreadOnly: unreadOnly,
      );

      final unreadCount = await _service.getUnreadCount(
        householdId: householdId,
        userId: userId,
      );

      state = state.copyWith(
        notifications: pagination.notifications,
        unreadCount: unreadCount,
        isLoading: false,
        lastPollTime: DateTime.now(),
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Mark a notification as read
  Future<void> markAsRead(String notificationId) async {
    if (_currentHouseholdId == null || _currentUserId == null) return;

    try {
      final updatedNotification = await _service.markAsRead(notificationId);
      
      final updatedNotifications = state.notifications.map((notification) {
        return notification.id == notificationId 
            ? updatedNotification 
            : notification;
      }).toList();

      state = state.copyWith(
        notifications: updatedNotifications,
        unreadCount: state.unreadCount > 0 ? state.unreadCount - 1 : 0,
      );
    } catch (e) {
      state = state.copyWith(error: e.toString());
    }
  }

  /// Mark all notifications as read
  Future<void> markAllAsRead() async {
    if (_currentHouseholdId == null || _currentUserId == null) return;

    try {
      await _service.markAllAsRead(
        householdId: _currentHouseholdId!,
        userId: _currentUserId!,
      );

      final updatedNotifications = state.notifications.map((notification) {
        return notification.copyWith(isRead: true);
      }).toList();

      state = state.copyWith(
        notifications: updatedNotifications,
        unreadCount: 0,
      );
    } catch (e) {
      state = state.copyWith(error: e.toString());
    }
  }

  /// Refresh notifications
  Future<void> refresh() async {
    if (_currentHouseholdId == null || _currentUserId == null) return;
    
    await loadNotifications(
      householdId: _currentHouseholdId!,
      userId: _currentUserId!,
    );
  }

  /// Start polling for new notifications
  void _startPolling() {
    _stopPolling();
    _pollingTimer = Timer.periodic(const Duration(seconds: 30), (timer) {
      _pollForUpdates();
    });
  }

  /// Stop polling
  void _stopPolling() {
    _pollingTimer?.cancel();
    _pollingTimer = null;
  }

  /// Poll for new notifications
  Future<void> _pollForUpdates() async {
    if (_currentHouseholdId == null || _currentUserId == null) return;

    try {
      final newNotifications = await _service.pollForNewNotifications(
        householdId: _currentHouseholdId!,
        userId: _currentUserId!,
        since: state.lastPollTime,
      );

      if (newNotifications.isNotEmpty) {
        final updatedNotifications = [...newNotifications, ...state.notifications];
        
        // Remove duplicates and sort by creation date
        final uniqueNotifications = <String, Notification>{};
        for (final notification in updatedNotifications) {
          uniqueNotifications[notification.id] = notification;
        }
        
        final sortedNotifications = uniqueNotifications.values
            .toList()
            ..sort((a, b) => b.createdAt.compareTo(a.createdAt));

        final unreadCount = await _service.getUnreadCount(
          householdId: _currentHouseholdId!,
          userId: _currentUserId!,
        );

        state = state.copyWith(
          notifications: sortedNotifications,
          unreadCount: unreadCount,
          lastPollTime: DateTime.now(),
        );
      }
    } catch (e) {
      // Silently handle polling errors to avoid disrupting the UI
      debugPrint('Polling error: $e');
    }
  }

  /// Dispose resources
  @override
  void dispose() {
    _stopPolling();
    super.dispose();
  }

  /// Clear notifications (useful for logout)
  void clear() {
    _stopPolling();
    _currentHouseholdId = null;
    _currentUserId = null;
    state = NotificationState();
  }
}
