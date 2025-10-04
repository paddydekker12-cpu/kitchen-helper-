/// Base exception class for the application
abstract class AppException implements Exception {
  final String message;
  final int? statusCode;
  
  const AppException(this.message, [this.statusCode]);
  
  @override
  String toString() => message;
}

/// Server-related exceptions
class ServerException extends AppException {
  const ServerException(super.message, [super.statusCode]);
}

/// Network-related exceptions
class NetworkException extends AppException {
  const NetworkException(super.message);
}

/// Cache-related exceptions
class CacheException extends AppException {
  const CacheException(super.message);
}

/// Authentication-related exceptions
class AuthenticationException extends AppException {
  const AuthenticationException(super.message, [super.statusCode]);
}

/// Authorization-related exceptions
class AuthorizationException extends AppException {
  const AuthorizationException(super.message, [super.statusCode]);
}

/// Validation-related exceptions
class ValidationException extends AppException {
  final Map<String, List<String>>? errors;
  
  const ValidationException(super.message, [this.errors]);
}

/// Not found exceptions
class NotFoundException extends AppException {
  const NotFoundException(super.message);
}
