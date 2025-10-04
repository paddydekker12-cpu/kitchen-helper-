import { NextResponse } from 'next/server';

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: ApiError;
}

/**
 * Return successful JSON response with data
 */
export function ok<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json({ data }, { status });
}

/**
 * Return error response with consistent error shape
 */
export function errorResponse(
  code: string,
  message: string,
  status: number,
  details?: any
): NextResponse {
  return NextResponse.json(
    { error: { code, message, details } },
    { status }
  );
}

/**
 * 400 Bad Request - validation errors, malformed requests
 */
export function badRequest(message: string, details?: any): NextResponse {
  return errorResponse('BAD_REQUEST', message, 400, details);
}

/**
 * 401 Unauthorized - missing or invalid authentication
 */
export function unauthorized(message: string = 'Authentication required'): NextResponse {
  return errorResponse('UNAUTHORIZED', message, 401);
}

/**
 * 403 Forbidden - authenticated but insufficient permissions
 */
export function forbidden(message: string = 'Insufficient permissions'): NextResponse {
  return errorResponse('FORBIDDEN', message, 403);
}

/**
 * 404 Not Found - resource doesn't exist or not visible to user
 */
export function notFound(message: string = 'Resource not found'): NextResponse {
  return errorResponse('NOT_FOUND', message, 404);
}

/**
 * 409 Conflict - resource conflicts (duplicates, constraints)
 */
export function conflict(message: string, details?: any): NextResponse {
  return errorResponse('CONFLICT', message, 409, details);
}

/**
 * 500 Internal Server Error - unexpected server errors
 */
export function serverError(error: Error, message: string = 'Internal server error'): NextResponse {
  // Log the actual error for debugging (in production, use proper logging)
  console.error('Server error:', error);
  
  return errorResponse('INTERNAL_ERROR', message, 500);
}

/**
 * Handle async route handler errors consistently
 */
export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof Error) {
    if (error.message === 'UNAUTHORIZED') {
      return unauthorized();
    }
    return serverError(error);
  }
  
  return serverError(new Error('Unknown error'), 'An unexpected error occurred');
}
