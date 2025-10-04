'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Bug, Zap, CheckCircle } from 'lucide-react';

export default function TestSentryPage() {
  const [testResults, setTestResults] = useState<Array<{ type: string; success: boolean; message: string }>>([]);

  const addTestResult = (type: string, success: boolean, message: string) => {
    setTestResults(prev => [...prev, { type, success, message }]);
  };

  const testClientError = () => {
    try {
      // This will throw a client-side error
      throw new Error('Test client-side error from Sentry test page');
    } catch (error) {
      addTestResult('Client Error', true, 'Client error thrown and should appear in Sentry dashboard');
    }
  };

  const testUnhandledPromiseRejection = () => {
    // This will create an unhandled promise rejection
    Promise.reject(new Error('Test unhandled promise rejection from Sentry test page'));
    addTestResult('Promise Rejection', true, 'Unhandled promise rejection sent to Sentry');
  };

  const testServerError = async () => {
    try {
      const response = await fetch('/api/test-sentry-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test: true }),
      });
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      addTestResult('Server Error', true, 'Server error endpoint called successfully');
    } catch (error) {
      addTestResult('Server Error', false, `Failed to call server error endpoint: ${error}`);
    }
  };

  const testPerformanceTransaction = () => {
    // This will create a performance transaction
    const transaction = performance.mark('test-transaction-start');
    setTimeout(() => {
      performance.mark('test-transaction-end');
      performance.measure('test-transaction', 'test-transaction-start', 'test-transaction-end');
      addTestResult('Performance', true, 'Performance transaction created and sent to Sentry');
    }, 100);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Sentry Error Tracking Test</h1>
        <p className="text-muted-foreground">
          Test various error scenarios to verify Sentry integration is working correctly.
          Check your Sentry dashboard to see if errors are being captured.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bug className="h-5 w-5" />
              Error Tests
            </CardTitle>
            <CardDescription>
              Test different types of errors that should appear in Sentry
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={testClientError}
              variant="destructive"
              className="w-full"
            >
              Test Client Error
            </Button>
            
            <Button 
              onClick={testUnhandledPromiseRejection}
              variant="destructive"
              className="w-full"
            >
              Test Promise Rejection
            </Button>
            
            <Button 
              onClick={testServerError}
              variant="destructive"
              className="w-full"
            >
              Test Server Error
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Performance Tests
            </CardTitle>
            <CardDescription>
              Test performance monitoring features
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={testPerformanceTransaction}
              variant="outline"
              className="w-full"
            >
              Test Performance Transaction
            </Button>
          </CardContent>
        </Card>
      </div>

      {testResults.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Test Results
              </span>
              <Button onClick={clearResults} variant="outline" size="sm">
                Clear Results
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <Alert key={index} className={result.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>{result.type}:</strong> {result.message}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>How to Verify in Sentry Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">1. Check Issues Tab</h4>
              <p className="text-sm text-muted-foreground">
                Go to your Sentry project dashboard → Issues tab. You should see new issues created for each error test.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">2. Check Performance Tab</h4>
              <p className="text-sm text-muted-foreground">
                Go to Performance tab to see the performance transaction created by the performance test.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">3. Check Session Replay</h4>
              <p className="text-sm text-muted-foreground">
                If session replay is enabled, you should see user interactions and errors in the Replays tab.
              </p>
            </div>
            
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Note:</strong> Make sure your <code>SENTRY_DSN</code> environment variable is set correctly 
                in your <code>.env.local</code> file for errors to be sent to Sentry.
              </AlertDescription>
            </Alert>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
