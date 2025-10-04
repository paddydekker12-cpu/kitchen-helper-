import 'package:flutter/material.dart';
import '../models/pantry_item.dart';

class PantryItemTile extends StatelessWidget {
  const PantryItemTile({super.key, required this.item, this.onTap, this.onDelete});

  final PantryItem item;
  final VoidCallback? onTap;
  final VoidCallback? onDelete;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final days = item.daysUntilExpiry();

    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 0),
      elevation: 1,
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        onTap: onTap,
        title: Text(
          item.name,
          style: theme.textTheme.titleMedium?.copyWith(
            fontWeight: FontWeight.w600,
            fontSize: 16,
          ),
        ),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 4),
          child: Text(
            _quantityText(item),
            style: theme.textTheme.bodyMedium?.copyWith(
              color: theme.colorScheme.onSurfaceVariant,
            ),
          ),
        ),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            _buildExpiryChip(context, days),
            if (onDelete != null) ...[
              const SizedBox(width: 8),
              IconButton(
                onPressed: onDelete,
                icon: const Icon(Icons.delete_outline),
                color: theme.colorScheme.error,
                tooltip: 'Delete item',
                style: IconButton.styleFrom(
                  backgroundColor: theme.colorScheme.errorContainer.withAlpha(25),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildExpiryChip(BuildContext context, int? days) {
    final theme = Theme.of(context);
    
    Color chipColor;
    Color textColor;
    IconData icon;
    String label;

    if (days == null) {
      chipColor = theme.colorScheme.outline.withAlpha(25);
      textColor = theme.colorScheme.outline;
      icon = Icons.schedule;
      label = 'No date';
    } else if (days < 0) {
      chipColor = theme.colorScheme.errorContainer;
      textColor = theme.colorScheme.onErrorContainer;
      icon = Icons.warning;
      label = 'Expired';
    } else if (days == 0) {
      chipColor = theme.colorScheme.errorContainer;
      textColor = theme.colorScheme.onErrorContainer;
      icon = Icons.today;
      label = 'Today';
    } else if (days <= 3) {
      chipColor = theme.colorScheme.errorContainer.withAlpha(204);
      textColor = theme.colorScheme.onErrorContainer;
      icon = Icons.priority_high;
      label = '${days}d';
    } else if (days <= 7) {
      chipColor = theme.colorScheme.tertiaryContainer;
      textColor = theme.colorScheme.onTertiaryContainer;
      icon = Icons.schedule;
      label = '${days}d';
    } else {
      chipColor = theme.colorScheme.primaryContainer;
      textColor = theme.colorScheme.onPrimaryContainer;
      icon = Icons.check_circle_outline;
      label = '${days}d';
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: chipColor,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14, color: textColor),
          const SizedBox(width: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: textColor,
            ),
          ),
        ],
      ),
    );
  }

  String _quantityText(PantryItem item) {
    final unit = item.unit == null || item.unit!.isEmpty ? '' : ' ${item.unit}';
    final quantity = item.quantity.toStringAsFixed(item.quantity % 1 == 0 ? 0 : 2);
    return '$quantity$unit';
  }
}



