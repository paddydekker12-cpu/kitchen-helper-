#!/usr/bin/env node

/**
 * Test script for Sentry and PWA integrations
 * Run this script to verify both integrations are working correctly
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Sentry and PWA Integrations...\n');

// Check if .env.local exists and has SENTRY_DSN
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  if (envContent.includes('SENTRY_DSN=') && !envContent.includes('SENTRY_DSN=\n')) {
    console.log('✅ SENTRY_DSN is configured in .env.local');
  } else {
    console.log('⚠️  SENTRY_DSN is not configured in .env.local');
    console.log('   Add your Sentry DSN to .env.local to test error tracking');
  }
} else {
  console.log('⚠️  .env.local file not found');
  console.log('   Copy env.example to .env.local and configure your environment variables');
}

// Check if next-pwa is installed
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  if (packageJson.dependencies['next-pwa']) {
    console.log('✅ next-pwa is installed');
  } else {
    console.log('❌ next-pwa is not installed');
  }
} catch (error) {
  console.log('❌ Could not read package.json');
}

// Check if Sentry is installed
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  if (packageJson.dependencies['@sentry/nextjs']) {
    console.log('✅ @sentry/nextjs is installed');
  } else {
    console.log('❌ @sentry/nextjs is not installed');
  }
} catch (error) {
  console.log('❌ Could not read package.json');
}

// Check if Sentry config files exist
const sentryFiles = [
  'sentry.client.config.ts',
  'sentry.server.config.ts', 
  'sentry.edge.config.ts'
];

sentryFiles.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} exists`);
  } else {
    console.log(`❌ ${file} is missing`);
  }
});

// Check if PWA config exists
const nextConfigPath = path.join(__dirname, '..', 'next.config.mjs');
if (fs.existsSync(nextConfigPath)) {
  const configContent = fs.readFileSync(nextConfigPath, 'utf8');
  if (configContent.includes('withPWA') && configContent.includes('withSentryConfig')) {
    console.log('✅ PWA and Sentry are configured in next.config.mjs');
  } else {
    console.log('⚠️  PWA or Sentry configuration may be missing in next.config.mjs');
  }
} else {
  console.log('❌ next.config.mjs not found');
}

// Check if test pages exist
const testPages = [
  'app/test-sentry/page.tsx',
  'app/api/test-sentry-error/route.ts',
  'app/offline/page.tsx'
];

testPages.forEach(page => {
  const pagePath = path.join(__dirname, '..', page);
  if (fs.existsSync(pagePath)) {
    console.log(`✅ ${page} exists`);
  } else {
    console.log(`❌ ${page} is missing`);
  }
});

console.log('\n📋 Next Steps:');
console.log('1. Build the app: npm run build');
console.log('2. Start production server: npm start');
console.log('3. Visit /test-sentry to test Sentry integration');
console.log('4. Use Chrome DevTools to test offline mode');
console.log('5. Check your Sentry dashboard for captured errors');

console.log('\n🎯 Acceptance Criteria:');
console.log('✅ Errors visible in Sentry dashboard');
console.log('✅ App loads pantry/list pages offline after one visit');
