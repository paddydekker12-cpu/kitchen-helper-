import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import 'env.dart';

class ApiException implements Exception {
  final int status;
  final String message;

  ApiException(this.status, this.message);

  @override
  String toString() => 'ApiException: $message (Status: $status)';
}

class HttpClient {
  static HttpClient? _instance;
  String? _baseUrl;
  String? userId;

  HttpClient._();

  static HttpClient get instance {
    _instance ??= HttpClient._();
    return _instance!;
  }

  /// Get the current base URL, resolving it if not already set
  Future<String> get baseUrl async {
    _baseUrl ??= await Env.apiBaseUrl();
    return _baseUrl!;
  }

  /// Refresh the base URL (useful after user changes override)
  Future<void> refreshBaseUrl() async {
    _baseUrl = null; // Force re-resolution
    await baseUrl; // Pre-load the new URL
  }

  Map<String, String> get _defaultHeaders {
    final headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (userId != null) {
      headers['x-user-id'] = userId!;
    }
    return headers;
  }

  Future<dynamic> get(String path, {int retry = 1}) async {
    final url = await baseUrl;
    return _makeRequest(() => http.get(
      Uri.parse('$url$path'),
      headers: _defaultHeaders,
    ), retry);
  }

  Future<dynamic> post(String path, Map<String, dynamic> body, {int retry = 1}) async {
    final url = await baseUrl;
    return _makeRequest(() => http.post(
      Uri.parse('$url$path'),
      headers: _defaultHeaders,
      body: jsonEncode(body),
    ), retry);
  }

  Future<dynamic> patch(String path, Map<String, dynamic> body, {int retry = 1}) async {
    final url = await baseUrl;
    return _makeRequest(() => http.patch(
      Uri.parse('$url$path'),
      headers: _defaultHeaders,
      body: jsonEncode(body),
    ), retry);
  }

  Future<void> delete(String path, {int retry = 1}) async {
    final url = await baseUrl;
    await _makeRequest(() => http.delete(
      Uri.parse('$url$path'),
      headers: _defaultHeaders,
    ), retry);
  }

  Future<dynamic> _makeRequest(Future<http.Response> Function() request, int retry) async {
    int attempts = 0;
    while (attempts < retry) {
      try {
        final response = await request();
        return _handleResponse(response);
      } catch (e) {
        attempts++;
        if (attempts >= retry) {
          rethrow;
        }
        
        // Retry on network errors
        if (e is SocketException || e.toString().contains('timeout')) {
          await Future.delayed(Duration(milliseconds: 500 * attempts));
          continue;
        }
        
        rethrow;
      }
    }
  }

  dynamic _handleResponse(http.Response response) {
    if (response.statusCode >= 200 && response.statusCode < 300) {
      if (response.body.isEmpty) return {};
      return jsonDecode(response.body);
    }
    
    String message = 'Request failed';
    try {
      final errorBody = jsonDecode(response.body);
      message = errorBody['error'] ?? errorBody['message'] ?? message;
    } catch (_) {
      message = response.reasonPhrase ?? message;
    }
    
    throw ApiException(response.statusCode, message);
  }
}

// Export singleton instance
final httpClient = HttpClient.instance;
