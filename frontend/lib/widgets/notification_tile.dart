import 'package:flutter/material.dart';
import '../models/notification.dart';

class NotificationTile extends StatelessWidget {
  final Notification notification;
  final VoidCallback? onTap;
  final VoidCallback? onMarkAsRead;

  const NotificationTile({
    super.key,
    required this.notification,
    this.onTap,
    this.onMarkAsRead,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      elevation: notification.isRead ? 1 : 2,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Notification icon
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: _getPriorityColor(colorScheme),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Icon(
                  _getNotificationIcon(),
                  color: Colors.white,
                  size: 20,
                ),
              ),
              
              const SizedBox(width: 12),
              
              // Notification content
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Title and timestamp
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(
                          child: Text(
                            notification.title,
                            style: theme.textTheme.titleMedium?.copyWith(
                              fontWeight: notification.isRead 
                                  ? FontWeight.normal 
                                  : FontWeight.w600,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          _formatTimeAgo(notification.createdAt),
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: colorScheme.outline,
                          ),
                        ),
                      ],
                    ),
                    
                    const SizedBox(height: 4),
                    
                    // Message
                    Text(
                      notification.message,
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: colorScheme.onSurfaceVariant,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    
                    // Priority badge and read status
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        // Priority badge
                        if (notification.priority != NotificationPriority.normal)
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 6,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: _getPriorityColor(colorScheme).withOpacity(0.1),
                              borderRadius: BorderRadius.circular(4),
                              border: Border.all(
                                color: _getPriorityColor(colorScheme).withOpacity(0.3),
                                width: 1,
                              ),
                            ),
                            child: Text(
                              notification.priority.value.toUpperCase(),
                              style: theme.textTheme.labelSmall?.copyWith(
                                color: _getPriorityColor(colorScheme),
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        
                        if (notification.priority != NotificationPriority.normal)
                          const SizedBox(width: 8),
                        
                        // Read status indicator
                        if (!notification.isRead)
                          Container(
                            width: 8,
                            height: 8,
                            decoration: BoxDecoration(
                              color: colorScheme.primary,
                              borderRadius: BorderRadius.circular(4),
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              
              // Mark as read button
              if (!notification.isRead && onMarkAsRead != null)
                IconButton(
                  onPressed: onMarkAsRead,
                  icon: Icon(
                    Icons.check_circle_outline,
                    color: colorScheme.outline,
                  ),
                  tooltip: 'Mark as read',
                ),
            ],
          ),
        ),
      ),
    );
  }

  Color _getPriorityColor(ColorScheme colorScheme) {
    switch (notification.priority) {
      case NotificationPriority.urgent:
        return colorScheme.error;
      case NotificationPriority.high:
        return colorScheme.error.withOpacity(0.8);
      case NotificationPriority.normal:
        return colorScheme.primary;
      case NotificationPriority.low:
        return colorScheme.outline;
    }
  }

  IconData _getNotificationIcon() {
    switch (notification.type) {
      case 'EXPIRY_WARNING':
      case 'ITEM_EXPIRED':
        return Icons.schedule;
      case 'SHOPPING_LIST_UPDATED':
        return Icons.shopping_cart;
      case 'LOW_STOCK_WARNING':
        return Icons.inventory_2;
      default:
        return Icons.notifications;
    }
  }

  String _formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inDays > 0) {
      return '${difference.inDays}d';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m';
    } else {
      return 'now';
    }
  }
}
