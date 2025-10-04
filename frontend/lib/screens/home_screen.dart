import 'package:flutter/material.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final pages = <Widget>[
      const _PlaceholderPage(title: 'Inventory'),
      const _PlaceholderPage(title: 'Recipes'),
      const _PlaceholderPage(title: 'Meal Plans'),
      const _PlaceholderPage(title: 'Shopping List'),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('EcoFridge')),
      body: pages[_index],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        destinations: const [
          NavigationDestination(icon: Icon(Icons.kitchen_outlined), label: 'Items'),
          NavigationDestination(icon: Icon(Icons.restaurant_menu_outlined), label: 'Recipes'),
          NavigationDestination(icon: Icon(Icons.calendar_month_outlined), label: 'Plans'),
          NavigationDestination(icon: Icon(Icons.list_alt_outlined), label: 'List'),
        ],
        onDestinationSelected: (i) => setState(() => _index = i),
      ),
      floatingActionButton: _index == 0
          ? FloatingActionButton(
              onPressed: () {},
              child: const Icon(Icons.add),
            )
          : null,
    );
  }
}

class _PlaceholderPage extends StatelessWidget {
  const _PlaceholderPage({required this.title});
  final String title;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Text(
        title,
        style: Theme.of(context).textTheme.headlineMedium,
      ),
    );
  }
}
