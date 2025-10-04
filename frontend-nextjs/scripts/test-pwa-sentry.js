#!/usr/bin/env node

/**
 * Test script for PWA and Sentry features
 * Run with: node scripts/test-pwa-sentry.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Kitchen Helper - PWA & Sentry Test Script\n');

// Check if we're in the right directory
const packageJsonPath = path.join(process.cwd(), 'package.json');
if (!fs.existsSync(packageJsonPath)) {
  console.error('❌ Error: Run this script from the frontend-nextjs directory');
  process.exit(1);
}

// Check environment file
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('⚠️  Warning: .env.local not found. Create it from env.example for full testing.');
} else {
  console.log('✅ Environment file found');
}

// Check manifest file
const manifestPath = path.join(process.cwd(), 'public', 'manifest.json');
if (fs.existsSync(manifestPath)) {
  console.log('✅ PWA manifest found');
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    console.log(`   App Name: ${manifest.name}`);
    console.log(`   Short Name: ${manifest.short_name}`);
  } catch (error) {
    console.log('⚠️  Warning: Could not parse manifest.json');
  }
} else {
  console.log('❌ PWA manifest not found');
}

// Check icons
const iconsDir = path.join(process.cwd(), 'public', 'icons');
if (fs.existsSync(iconsDir)) {
  const icons = fs.readdirSync(iconsDir);
  console.log(`✅ Icons directory found with ${icons.length} files`);
} else {
  console.log('❌ Icons directory not found');
}

// Check Sentry config files
const sentryFiles = [
  'sentry.client.config.ts',
  'sentry.server.config.ts',
  'sentry.edge.config.ts'
];

console.log('\n📊 Sentry Configuration:');
sentryFiles.forEach(file => {
  const filePath = path.join(process.cwd(), file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} found`);
  } else {
    console.log(`❌ ${file} missing`);
  }
});

// Check debug route
const debugRoutePath = path.join(process.cwd(), 'app', 'debug-sentry', 'page.tsx');
if (fs.existsSync(debugRoutePath)) {
  console.log('✅ Sentry debug route found');
} else {
  console.log('❌ Sentry debug route missing');
}

// Check offline page
const offlinePagePath = path.join(process.cwd(), 'app', 'offline', 'page.tsx');
if (fs.existsSync(offlinePagePath)) {
  console.log('✅ PWA offline page found');
} else {
  console.log('❌ PWA offline page missing');
}

console.log('\n🚀 Next Steps:');
console.log('1. Run "npm run dev" to start the development server');
console.log('2. Visit http://localhost:3000/debug-sentry to test Sentry');
console.log('3. Install the PWA and test offline functionality');
console.log('4. Run Lighthouse audit for PWA compliance');

console.log('\n📚 Documentation:');
console.log('- See README.dev.md for detailed testing instructions');
console.log('- Check /debug-sentry for Sentry error testing');
console.log('- Use Chrome DevTools to test offline functionality');

console.log('\n✨ Happy testing!');
