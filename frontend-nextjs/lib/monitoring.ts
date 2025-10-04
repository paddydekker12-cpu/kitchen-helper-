import * as Sentry from '@sentry/nextjs';

// Performance monitoring utilities
export class PerformanceMonitor {
  private static timers = new Map<string, number>();

  static startTimer(name: string): void {
    this.timers.set(name, performance.now());
  }

  static endTimer(name: string, tags?: Record<string, string>): number {
    const startTime = this.timers.get(name);
    if (!startTime) {
      console.warn(`Timer '${name}' was not started`);
      return 0;
    }

    const duration = performance.now() - startTime;
    this.timers.delete(name);

    // Send performance data to Sentry
    Sentry.addBreadcrumb({
      message: `Performance: ${name}`,
      category: 'performance',
      level: 'info',
      data: {
        duration_ms: Math.round(duration),
        ...tags,
      },
    });

    // Create performance transaction
    const transaction = Sentry.startTransaction({
      name: `Performance: ${name}`,
      op: 'performance',
      tags,
    });

    transaction.setData('duration_ms', Math.round(duration));
    transaction.finish();

    return duration;
  }

  static measureAsync<T>(
    name: string,
    fn: () => Promise<T>,
    tags?: Record<string, string>
  ): Promise<T> {
    this.startTimer(name);
    return fn().finally(() => {
      this.endTimer(name, tags);
    });
  }
}

// Error boundary for React components
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ComponentType<{ error: Error }> },
  { hasError: boolean; error?: Error }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    Sentry.captureException(error, {
      contexts: {
        react: {
          componentStack: errorInfo.componentStack,
        },
      },
    });
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback;
      if (FallbackComponent) {
        return <FallbackComponent error={this.state.error!} />;
      }
      return (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <h2 className="text-lg font-semibold text-red-800">Something went wrong</h2>
          <p className="text-red-600">An error occurred and has been reported.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

// API monitoring utilities
export const apiMonitor = {
  async request<T>(
    url: string,
    options: RequestInit = {},
    tags?: Record<string, string>
  ): Promise<T> {
    const startTime = performance.now();
    
    try {
      const response = await fetch(url, options);
      const duration = performance.now() - startTime;

      // Log successful requests
      Sentry.addBreadcrumb({
        message: `API Request: ${options.method || 'GET'} ${url}`,
        category: 'http',
        level: 'info',
        data: {
          url,
          method: options.method || 'GET',
          status: response.status,
          duration_ms: Math.round(duration),
          ...tags,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      const duration = performance.now() - startTime;
      
      // Capture API errors
      Sentry.captureException(error, {
        tags: {
          service: 'api',
          url,
          method: options.method || 'GET',
          ...tags,
        },
        extra: {
          url,
          method: options.method || 'GET',
          duration_ms: Math.round(duration),
        },
      });

      throw error;
    }
  },
};

// User interaction tracking
export const trackUserAction = (action: string, properties?: Record<string, any>) => {
  Sentry.addBreadcrumb({
    message: `User Action: ${action}`,
    category: 'user-action',
    level: 'info',
    data: properties,
  });

  // You can also send to analytics services here
  console.log('User action:', action, properties);
};

// Database operation monitoring
export const dbMonitor = {
  async operation<T>(
    operation: string,
    fn: () => Promise<T>,
    tags?: Record<string, string>
  ): Promise<T> {
    return PerformanceMonitor.measureAsync(
      `DB: ${operation}`,
      fn,
      { operation, ...tags }
    );
  },
};

// Export Sentry for direct use
export { Sentry };