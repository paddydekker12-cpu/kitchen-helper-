import 'package:freezed_annotation/freezed_annotation.dart';
import '../error/failures.dart' as failures;

part 'result.freezed.dart';

/// Result type for handling success/failure states
@freezed
class Result<T> with _$Result<T> {
  const factory Result.success(T data) = Success<T>;
  const factory Result.failure(failures.Failure failure) = Failure<T>;
}

/// Extension methods for Result
extension ResultExtension<T> on Result<T> {
  /// Returns true if the result is a success
  bool get isSuccess => this is Success<T>;
  
  /// Returns true if the result is a failure
  bool get isFailure => this is Failure<T>;
  
  /// Returns the data if success, null otherwise
  T? get data => isSuccess ? (this as Success<T>).data : null;
  
  /// Returns the failure if failure, null otherwise
  failures.Failure? get failure => isFailure ? (this as Failure<T>).failure : null;
  
  /// Maps the success data to another type
  Result<R> map<R>(R Function(T) mapper) {
    return when(
      success: (data) => Result.success(mapper(data)),
      failure: (failure) => Result.failure(failure),
    );
  }
  
  /// Maps the failure to another failure
  Result<T> mapFailure(failures.Failure Function(failures.Failure) mapper) {
    return when(
      success: (data) => Result.success(data),
      failure: (failure) => Result.failure(mapper(failure)),
    );
  }
  
  /// Executes a function based on the result type
  R when<R>({
    required R Function(T) success,
    required R Function(failures.Failure) failure,
  }) {
    if (isSuccess) {
      return success((this as Success<T>).data);
    } else {
      return failure((this as Failure<T>).failure);
    }
  }
  
  /// Executes a function if the result is a success
  Result<T> onSuccess(void Function(T) callback) {
    if (isSuccess) {
      callback((this as Success<T>).data);
    }
    return this;
  }
  
  /// Executes a function if the result is a failure
  Result<T> onFailure(void Function(failures.Failure) callback) {
    if (isFailure) {
      callback((this as Failure<T>).failure);
    }
    return this;
  }
}
