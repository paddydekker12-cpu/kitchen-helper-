# Production Deployment Guide

This guide covers deploying the Kitchen Helper / EcoFridge app to production with monitoring and observability.

## 🚀 Quick Start

### Prerequisites
- Vercel account
- Sentry account
- GitHub repository
- Flutter development environment (for mobile builds)

## 📱 Web/Backend Deployment (Vercel)

### 1. Environment Variables Setup

Create a `.env.production` file with the following variables:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Sentry Configuration
SENTRY_DSN=your_sentry_dsn
SENTRY_ENV=production
SENTRY_AUTH_TOKEN=your_sentry_auth_token
SENTRY_ORG=your_sentry_org
SENTRY_PROJECT=your_sentry_project
SENTRY_TRACES_SAMPLE_RATE=0.1
SENTRY_PROFILES_SAMPLE_RATE=0.0

# PWA Configuration
NEXT_PUBLIC_APP_NAME=Kitchen Helper
NEXT_PUBLIC_APP_DESCRIPTION=Save food waste with smart pantry, shopping lists, and recipes.

# App Configuration
NODE_ENV=production
```

### 2. Vercel Deployment

1. **Connect Repository to Vercel:**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Login to Vercel
   vercel login
   
   # Deploy from frontend-nextjs directory
   cd frontend-nextjs
   vercel --prod
   ```

2. **Set Environment Variables in Vercel Dashboard:**
   - Go to your project settings
   - Navigate to "Environment Variables"
   - Add all variables from `.env.production`
   - **Important:** Mark `SUPABASE_SERVICE_ROLE_KEY` as "Server-only"

3. **Configure Build Settings:**
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm ci`

### 3. Verify Deployment

1. **Health Check:**
   ```bash
   curl https://your-app.vercel.app/health
   ```

2. **Test Sentry Integration:**
   - Visit: `https://your-app.vercel.app/debug-sentry`
   - Click "Throw Error" button
   - Check Sentry dashboard for the error

## 📱 Mobile App Deployment

### Flutter Environment Setup

1. **Install Dependencies:**
   ```bash
   cd frontend
   flutter pub get
   ```

2. **Configure Environment Files:**
   - Copy `env.dev` to `.env` for development
   - Copy `env.prod` to `.env` for production builds

### Android App Bundle (AAB)

1. **Development Build:**
   ```bash
   flutter build appbundle --flavor dev --target lib/main.dart
   ```

2. **Production Build:**
   ```bash
   flutter build appbundle --flavor prod --target lib/main.dart
   ```

3. **Signing Configuration:**
   - Set up keystore for release builds
   - Configure signing in `android/app/build.gradle`
   - Use environment variables for CI/CD:
     ```bash
     CM_KEYSTORE_PATH=path/to/keystore.jks
     CM_KEYSTORE_PASSWORD=your_keystore_password
     CM_KEY_ALIAS=your_key_alias
     CM_KEY_PASSWORD=your_key_password
     ```

### iOS Build

1. **Development Build:**
   ```bash
   flutter build ios --flavor dev --target lib/main.dart
   ```

2. **Production Build:**
   ```bash
   flutter build ios --flavor prod --target lib/main.dart
   ```

3. **Xcode Configuration:**
   - Open `ios/Runner.xcworkspace` in Xcode
   - Configure signing certificates
   - Set up provisioning profiles
   - Build and archive for App Store

## 🔍 Monitoring & Observability

### Sentry Setup

1. **Web Application:**
   - Already configured in `sentry.client.config.ts` and `sentry.server.config.ts`
   - Test with `/debug-sentry` endpoint

2. **Flutter Application:**
   - Configured in `lib/core/sentry_service.dart`
   - Initialize in `main.dart`
   - Test with debug buttons in the app

### Uptime Monitoring

1. **GitHub Actions Workflow:**
   - Located in `.github/workflows/uptime-monitor.yml`
   - Runs every 5 minutes
   - Checks `/health` endpoint
   - Sends alerts to Sentry on failures

2. **Setup Secrets in GitHub:**
   ```bash
   APP_URL=https://your-app.vercel.app
   SENTRY_DSN=your_sentry_dsn
   ```

### Performance Monitoring

1. **Web Performance:**
   - Use `lib/monitoring.ts` utilities
   - Automatic performance tracking with Sentry
   - Custom performance measurements

2. **Database Monitoring:**
   - Supabase built-in monitoring
   - Custom queries in Supabase dashboard
   - Set up alerts for high error rates

## 🛠️ Development vs Production

### Environment Matrix

| Environment | API URL | Sentry Sample Rate | Debug Mode |
|-------------|---------|-------------------|------------|
| Development | `http://localhost:3000` | 1.0 (100%) | true |
| Production | `https://your-app.vercel.app` | 0.1 (10%) | false |

### Flutter Flavors

| Flavor | App ID | App Name | API URL |
|--------|--------|----------|---------|
| dev | `com.ecofridge.app.dev` | EcoFridge Dev | `http://10.0.2.2:3000` |
| prod | `com.ecofridge.app` | EcoFridge | `https://your-app.vercel.app` |

## 🚨 Troubleshooting

### Common Issues

1. **Vercel Build Fails:**
   ```bash
   # Check build logs
   vercel logs your-deployment-url
   
   # Test build locally
   cd frontend-nextjs
   npm run build
   ```

2. **Sentry Not Receiving Events:**
   - Verify `SENTRY_DSN` is set correctly
   - Check network connectivity
   - Test with `/debug-sentry` endpoint

3. **Flutter Build Issues:**
   ```bash
   # Clean and rebuild
   flutter clean
   flutter pub get
   flutter build appbundle --flavor prod
   ```

4. **Environment Variables Not Loading:**
   - Check `.env` file exists in correct location
   - Verify variable names match exactly
   - Restart development server

### Health Check Endpoints

- **Web:** `https://your-app.vercel.app/health`
- **API:** `https://your-app.vercel.app/api/health`
- **Debug:** `https://your-app.vercel.app/debug-sentry`

## 📊 Monitoring Dashboard

### Key Metrics to Monitor

1. **Application Health:**
   - Response time < 2 seconds
   - Error rate < 1%
   - Uptime > 99.9%

2. **User Experience:**
   - Page load times
   - API response times
   - Error frequency by feature

3. **Infrastructure:**
   - Vercel function execution time
   - Supabase query performance
   - Sentry error volume

### Alerting Rules

Set up alerts in Sentry for:
- Error rate > 5% in 5 minutes
- Response time > 5 seconds
- New error types
- High memory usage

## 🔐 Security Checklist

- [ ] Service keys marked as server-only in Vercel
- [ ] HTTPS enforced for all endpoints
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] Input validation on all API endpoints
- [ ] Secure headers configured in `vercel.json`

## 📈 Performance Optimization

1. **Web Application:**
   - PWA caching configured
   - Image optimization enabled
   - Code splitting implemented
   - Bundle size monitoring

2. **Mobile Application:**
   - Flutter flavors for different environments
   - Optimized build configurations
   - Sentry performance monitoring
   - Offline capability with caching

## 🎯 Next Steps

1. Set up CI/CD pipeline for automated deployments
2. Implement database backups and disaster recovery
3. Add comprehensive end-to-end testing
4. Set up staging environment for testing
5. Implement feature flags for gradual rollouts

---

**Need Help?** Check the troubleshooting section or create an issue in the repository.
