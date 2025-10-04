import { withSentryConfig } from "@sentry/nextjs";
import withPWA from "next-pwa";

const isDev = process.env.NODE_ENV !== "production";

const nextConfig = {
  reactStrictMode: true,
  experimental: { optimizePackageImports: ["@tanstack/react-query"] },
  images: {
    domains: ['localhost'],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:3001/api/:path*',
      },
    ];
  },
  // Expose a light CSP header later if you like; keep default for now
};

// Runtime caching configuration for PWA
const runtimeCaching = [
  {
    urlPattern: /^https:\/\/fonts\.(?:gstatic|googleapis)\.com\/.*/i,
    handler: "CacheFirst",
    options: { cacheName: "google-fonts", expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } },
  },
  {
    urlPattern: /\/_next\/static\/.*/i,
    handler: "CacheFirst",
    options: { cacheName: "next-static", expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 } },
  },
  {
    urlPattern: /\/_next\/image\?url=/i,
    handler: "StaleWhileRevalidate",
    options: { cacheName: "next-image" },
  },
  {
    urlPattern: /^https?:\/\/[^\/]+\/api\/.*/i,
    handler: "NetworkFirst",
    options: {
      cacheName: "api-cache",
      networkTimeoutSeconds: 3,
      matchOptions: { ignoreSearch: false },
      backgroundSync: { name: "api-queue", options: { maxRetentionTime: 24 * 60 } },
      expiration: { maxEntries: 100, maxAgeSeconds: 60 * 10 },
    },
  },
  {
    urlPattern: /.*/i,
    handler: "NetworkFirst",
    options: {
      cacheName: "pages",
      networkTimeoutSeconds: 2,
      expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 7 },
      fallbackToNetwork: true,
    },
  },
];

// PWA config first
const withPWAConfigured = withPWA({
  dest: "public",
  disable: isDev,            // Disable service worker in dev
  register: true,
  skipWaiting: true,
  buildExcludes: [/middleware-manifest\.json$/],
  runtimeCaching,
  fallbacks: {
    document: "/offline", // App Router offline page
  },
})(nextConfig);

// Then Sentry wrap (webpack plugin for sourcemaps & uploads)
const sentryWebpackPluginOptions = {
  silent: true,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  // Upload only in CI/prod builds when vars are set
  dryRun: !process.env.SENTRY_AUTH_TOKEN,
};

export default withSentryConfig(withPWAConfigured, sentryWebpackPluginOptions);
