'use client';

import { useState } from 'react';
import * as Sentry from '@sentry/nextjs';

export default function DebugSentryPage() {
  const [error, setError] = useState<string | null>(null);

  const throwError = () => {
    try {
      throw new Error('Test error from debug-sentry page');
    } catch (err) {
      Sentry.captureException(err);
      setError('Error captured and sent to Sentry!');
    }
  };

  const throwAsyncError = async () => {
    try {
      await new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Async test error')), 100);
      });
    } catch (err) {
      Sentry.captureException(err);
      setError('Async error captured and sent to Sentry!');
    }
  };

  const captureMessage = () => {
    Sentry.captureMessage('Test message from debug-sentry page', 'info');
    setError('Message captured and sent to Sentry!');
  };

  const addBreadcrumb = () => {
    Sentry.addBreadcrumb({
      message: 'User clicked debug button',
      level: 'info',
      category: 'user-action',
    });
    setError('Breadcrumb added to Sentry!');
  };

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Sentry Debug Page</h1>
      
      <div className="space-y-4">
        <div className="p-4 bg-blue-50 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Test Sentry Integration</h2>
          <p className="text-gray-600 mb-4">
            Use these buttons to test Sentry error tracking and monitoring.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={throwError}
            className="p-4 bg-red-100 hover:bg-red-200 rounded-lg border border-red-300 transition-colors"
          >
            <h3 className="font-semibold text-red-800">Throw Error</h3>
            <p className="text-sm text-red-600">Capture a synchronous error</p>
          </button>

          <button
            onClick={throwAsyncError}
            className="p-4 bg-orange-100 hover:bg-orange-200 rounded-lg border border-orange-300 transition-colors"
          >
            <h3 className="font-semibold text-orange-800">Throw Async Error</h3>
            <p className="text-sm text-orange-600">Capture an asynchronous error</p>
          </button>

          <button
            onClick={captureMessage}
            className="p-4 bg-green-100 hover:bg-green-200 rounded-lg border border-green-300 transition-colors"
          >
            <h3 className="font-semibold text-green-800">Capture Message</h3>
            <p className="text-sm text-green-600">Send an info message</p>
          </button>

          <button
            onClick={addBreadcrumb}
            className="p-4 bg-purple-100 hover:bg-purple-200 rounded-lg border border-purple-300 transition-colors"
          >
            <h3 className="font-semibold text-purple-800">Add Breadcrumb</h3>
            <p className="text-sm text-purple-600">Add context to error tracking</p>
          </button>
        </div>

        {error && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800">{error}</p>
          </div>
        )}

        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">Environment Info</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Environment:</strong> {process.env.NODE_ENV}</p>
            <p><strong>Sentry DSN:</strong> {process.env.NEXT_PUBLIC_SENTRY_DSN ? 'Configured' : 'Not configured'}</p>
            <p><strong>Build Time:</strong> {new Date().toISOString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}