import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../env.dart';
import '../http_client.dart';
import '../state/session_provider.dart';
import '../core/snackbar.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final _userIdController = TextEditingController();
  final _apiOverrideController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  final _apiFormKey = GlobalKey<FormState>();
  String _currentApiUrl = '';
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadSettings();
    });
  }

  @override
  void dispose() {
    _userIdController.dispose();
    _apiOverrideController.dispose();
    super.dispose();
  }

  Future<void> _loadSettings() async {
    final sessionProvider = context.read<SessionProvider>();
    _userIdController.text = sessionProvider.userId ?? '';
    
    // Load current API URL and override
    final currentUrl = await Env.apiBaseUrl();
    final override = await Env.getUserOverride();
    
    setState(() {
      _currentApiUrl = currentUrl;
      _apiOverrideController.text = override ?? '';
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Settings'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // API Server Section
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'API Server',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: 16),
                  Form(
                    key: _apiFormKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Current API URL display
                        TextFormField(
                          enabled: false,
                          decoration: const InputDecoration(
                            labelText: 'Current API Base URL',
                            helperText: 'This is the resolved URL being used for API calls',
                          ),
                          controller: TextEditingController(text: _currentApiUrl),
                        ),
                        const SizedBox(height: 16),
                        // Override input
                        TextFormField(
                          controller: _apiOverrideController,
                          decoration: const InputDecoration(
                            labelText: 'Override API Base URL (Optional)',
                            hintText: 'e.g., http://192.168.1.23:3000',
                            helperText: 'Leave empty to use platform defaults',
                          ),
                          validator: (value) {
                            if (value != null && value.isNotEmpty) {
                              try {
                                Uri.parse(value);
                              } catch (e) {
                                return 'Please enter a valid URL';
                              }
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 16),
                        Row(
                          children: [
                            Expanded(
                              child: ElevatedButton(
                                onPressed: _isLoading ? null : _saveApiOverride,
                                child: const Text('Save'),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: OutlinedButton(
                                onPressed: _isLoading ? null : _testConnection,
                                child: const Text('Test Connection'),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          // User Settings Section (existing)
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'User Settings',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: 16),
                  Form(
                    key: _formKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        TextFormField(
                          controller: _userIdController,
                          decoration: const InputDecoration(
                            labelText: 'User ID',
                            hintText: 'demo-user',
                            helperText: 'This populates the x-user-id header for API calls',
                          ),
                          validator: (value) {
                            if (value == null || value.trim().isEmpty) {
                              return 'User ID is required';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 16),
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton(
                            onPressed: _saveUserId,
                            child: const Text('Save User ID'),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          // App Information Section (existing)
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'App Information',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: 16),
                  const ListTile(
                    leading: Icon(Icons.info_outline),
                    title: Text('Version'),
                    subtitle: Text('0.1.0'),
                  ),
                  const ListTile(
                    leading: Icon(Icons.description_outlined),
                    title: Text('About'),
                    subtitle: Text('EcoFridge - Reduce food waste with smart inventory management'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _saveUserId() async {
    if (!_formKey.currentState!.validate()) return;

    final userId = _userIdController.text.trim();
    final sessionProvider = context.read<SessionProvider>();
    
    try {
      await sessionProvider.setUserId(userId);
      if (mounted) {
        SnackBarHelper.showSuccess(context, 'User ID saved successfully');
      }
    } catch (e) {
      if (mounted) {
        SnackBarHelper.showError(context, 'Failed to save User ID: ${e.toString()}');
      }
    }
  }

  void _saveApiOverride() async {
    if (!_apiFormKey.currentState!.validate()) return;

    setState(() => _isLoading = true);
    
    try {
      final override = _apiOverrideController.text.trim();
      await Env.setUserOverride(override.isEmpty ? null : override);
      await httpClient.refreshBaseUrl();
      
      // Reload settings to show updated current URL
      await _loadSettings();
      
      if (mounted) {
        SnackBarHelper.showSuccess(context, 'API override saved successfully');
      }
    } catch (e) {
      if (mounted) {
        SnackBarHelper.showError(context, 'Failed to save API override: ${e.toString()}');
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  void _testConnection() async {
    setState(() => _isLoading = true);
    
    try {
      await httpClient.get('/api/ping');
      if (mounted) {
        SnackBarHelper.showSuccess(context, 'Connection successful!');
      }
    } catch (e) {
      if (mounted) {
        SnackBarHelper.showError(context, 'Connection failed: ${e.toString()}');
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }
}



