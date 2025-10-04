import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_constants.dart';

/// Card widget for displaying pantry items
class PantryItemCard extends StatelessWidget {
  final dynamic item; // TODO: Replace with proper PantryItem type
  final VoidCallback? onEdit;
  final VoidCallback? onDelete;
  
  const PantryItemCard({
    super.key,
    required this.item,
    this.onEdit,
    this.onDelete,
  });
  
  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(AppConstants.defaultPadding),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item['freeTextName'] ?? 'Unknown Item',
                        style: Theme.of(context).textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${item['quantity']} ${item['unit']}',
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
                        ),
                      ),
                    ],
                  ),
                ),
                _buildExpiryBadge(context),
                PopupMenuButton<String>(
                  onSelected: (value) {
                    switch (value) {
                      case 'edit':
                        onEdit?.call();
                        break;
                      case 'delete':
                        onDelete?.call();
                        break;
                    }
                  },
                  itemBuilder: (context) => [
                    const PopupMenuItem(
                      value: 'edit',
                      child: Row(
                        children: [
                          Icon(Icons.edit),
                          SizedBox(width: 8),
                          Text('Edit'),
                        ],
                      ),
                    ),
                    const PopupMenuItem(
                      value: 'delete',
                      child: Row(
                        children: [
                          Icon(Icons.delete),
                          SizedBox(width: 8),
                          Text('Delete'),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
            if (item['notes'] != null && item['notes'].isNotEmpty) ...[
              const SizedBox(height: 8),
              Text(
                item['notes'],
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
  
  Widget _buildExpiryBadge(BuildContext context) {
    final expiryDate = item['expiryDate'];
    if (expiryDate == null) {
      return const SizedBox.shrink();
    }
    
    final expiry = DateTime.tryParse(expiryDate);
    if (expiry == null) {
      return const SizedBox.shrink();
    }
    
    final now = DateTime.now();
    final daysUntilExpiry = expiry.difference(now).inDays;
    
    Color badgeColor;
    String badgeText;
    
    if (daysUntilExpiry < 0) {
      badgeColor = Colors.red;
      badgeText = 'Expired';
    } else if (daysUntilExpiry == 0) {
      badgeColor = Colors.orange;
      badgeText = 'Expires today';
    } else if (daysUntilExpiry <= 3) {
      badgeColor = Colors.orange;
      badgeText = 'Expires in $daysUntilExpiry days';
    } else if (daysUntilExpiry <= 7) {
      badgeColor = Colors.yellow.shade700;
      badgeText = 'Expires in $daysUntilExpiry days';
    } else {
      badgeColor = Colors.green;
      badgeText = 'Expires ${DateFormat('MMM d').format(expiry)}';
    }
    
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: badgeColor.withOpacity(0.1),
        borderRadius: BorderRadius.circular(AppConstants.smallBorderRadius),
        border: Border.all(color: badgeColor.withOpacity(0.3)),
      ),
      child: Text(
        badgeText,
        style: TextStyle(
          color: badgeColor,
          fontSize: 12,
          fontWeight: FontWeight.w500,
        ),
      ),
    );
  }
}
