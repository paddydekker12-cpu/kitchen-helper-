import 'package:flutter/material.dart';

class AppTheme {
  static ThemeData light() {
    const primary = Color(0xFF2E7D32); // green
    final colorScheme = ColorScheme.fromSeed(seedColor: primary, brightness: Brightness.light);

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      appBarTheme: AppBarTheme(backgroundColor: colorScheme.surface, foregroundColor: colorScheme.onSurface),
      cardTheme: const CardTheme(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.all(Radius.circular(16))),
        elevation: 0,
        margin: EdgeInsets.all(8),
      ),
      inputDecorationTheme: const InputDecorationTheme(border: OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(12)))),
      chipTheme: const ChipThemeData(shape: StadiumBorder()),
    );
  }
}

class AppSpacing {
  static const gap4 = SizedBox(height: 4, width: 4);
  static const gap8 = SizedBox(height: 8, width: 8);
  static const gap12 = SizedBox(height: 12, width: 12);
  static const gap16 = SizedBox(height: 16, width: 16);
  static const gap24 = SizedBox(height: 24, width: 24);
  static const p8 = EdgeInsets.all(8);
  static const p12 = EdgeInsets.all(12);
  static const p16 = EdgeInsets.all(16);
}


