import 'package:freezed_annotation/freezed_annotation.dart';

part 'failures.freezed.dart';

/// Base failure class for the application
@freezed
class Failure with _$Failure {
  const Failure._();
  
  const factory Failure.server({
    required String message,
    int? statusCode,
  }) = ServerFailure;
  
  const factory Failure.network({
    required String message,
  }) = NetworkFailure;
  
  const factory Failure.cache({
    required String message,
  }) = CacheFailure;
  
  const factory Failure.validation({
    required String message,
    Map<String, List<String>>? errors,
  }) = ValidationFailure;
  
  const factory Failure.authentication({
    required String message,
  }) = AuthenticationFailure;
  
  const factory Failure.authorization({
    required String message,
  }) = AuthorizationFailure;
  
  const factory Failure.notFound({
    required String message,
  }) = NotFoundFailure;
  
  const factory Failure.unknown({
    required String message,
  }) = UnknownFailure;
  
  /// Get the error message from any failure type
  String get message => when(
    server: (message, _) => message,
    network: (message) => message,
    cache: (message) => message,
    validation: (message, _) => message,
    authentication: (message) => message,
    authorization: (message) => message,
    notFound: (message) => message,
    unknown: (message) => message,
  );
}
