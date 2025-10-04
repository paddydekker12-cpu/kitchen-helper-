import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:provider/provider.dart';

import '../state/pantry_provider.dart';
import '../widgets/metric_card.dart';
import '../widgets/notification_bell.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final soon = context.watch<PantryProvider>().expiringSoonCount;
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('EcoFridge'),
        actions: [
          IconButton(
            onPressed: () => Navigator.pushNamed(context, '/pantry'),
            icon: Stack(
              clipBehavior: Clip.none,
              children: [
                const Icon(Icons.kitchen_outlined),
                if (soon > 0)
                  Positioned(
                    right: -2,
                    top: -2,
                    child: CircleAvatar(
                      radius: 8,
                      backgroundColor: theme.colorScheme.error,
                      child: Text(
                        '$soon',
                        style: const TextStyle(
                          fontSize: 10,
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            tooltip: 'Pantry',
          ),
          const NotificationBell(),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: LayoutBuilder(
          builder: (context, constraints) {
            final isWide = constraints.maxWidth >= 600;
            final cards = [
              const MetricCard(
                title: 'Waste Avoided',
                value: '1.2 kg',
                subtitle: 'Last 7 days',
                icon: Icons.delete_outline,
                color: Colors.green,
              ),
              const MetricCard(
                title: 'Money Saved',
                value: '\$4.50',
                subtitle: 'This week',
                icon: Icons.attach_money,
                color: Colors.blue,
              ),
              const MetricCard(
                title: 'CO₂ Saved',
                value: '3.1 kg',
                subtitle: 'This month',
                icon: Icons.cloud_outlined,
                color: Colors.teal,
              ),
              const MetricCard(
                title: 'Streak',
                value: '5 days',
                subtitle: 'Keep it up!',
                icon: Icons.local_fire_department_outlined,
                color: Colors.orange,
              ),
            ];
            
            if (isWide) {
              return GridView.count(
                crossAxisCount: 2,
                childAspectRatio: 1.4,
                crossAxisSpacing: 16,
                mainAxisSpacing: 16,
                children: cards,
              );
            }
            
            return ListView(
              children: cards.map((card) => Padding(
                padding: const EdgeInsets.only(bottom: 16),
                child: SizedBox(height: 140, child: card),
              )).toList(),
            );
          },
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Navigator.pushNamed(context, '/pantry'),
        icon: const Icon(Icons.kitchen_outlined),
        label: const Text('Open Pantry'),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: 0,
        onDestinationSelected: (i) {
          switch (i) {
            case 0:
              break;
            case 1:
              Navigator.pushNamed(context, '/pantry');
              break;
            case 2:
              Navigator.pushNamed(context, '/meal-planner');
              break;
            case 3:
              Navigator.pushNamed(context, '/settings');
              break;
          }
        },
        destinations: const [
          NavigationDestination(icon: Icon(Icons.dashboard_outlined), label: 'Dashboard'),
          NavigationDestination(icon: Icon(Icons.kitchen_outlined), label: 'Pantry'),
          NavigationDestination(icon: Icon(Icons.calendar_month_outlined), label: 'Planner'),
          NavigationDestination(icon: Icon(Icons.settings_outlined), label: 'Settings'),
        ],
      ),
    );
  }
}


