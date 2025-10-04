# Environment Variables Matrix

This document outlines all environment variables needed for different deployment environments.

## 🌐 Web Application (Next.js)

### Required Variables

| Variable | Development | Production | Description |
|----------|-------------|------------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `http://localhost:54321` | `https://your-project.supabase.co` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your_dev_anon_key` | `your_prod_anon_key` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | `your_dev_service_key` | `your_prod_service_key` | Supabase service role key (server-only) |
| `SENTRY_DSN` | `your_dev_sentry_dsn` | `your_prod_sentry_dsn` | Sentry DSN for error tracking |
| `SENTRY_ENV` | `development` | `production` | Sentry environment |
| `SENTRY_AUTH_TOKEN` | `your_sentry_auth_token` | `your_sentry_auth_token` | Sentry auth token for builds |
| `SENTRY_ORG` | `your_sentry_org` | `your_sentry_org` | Sentry organization |
| `SENTRY_PROJECT` | `your_sentry_project` | `your_sentry_project` | Sentry project name |
| `SENTRY_TRACES_SAMPLE_RATE` | `1.0` | `0.1` | Sentry performance sampling rate |
| `SENTRY_PROFILES_SAMPLE_RATE` | `0.0` | `0.0` | Sentry profiling sampling rate |
| `NEXT_PUBLIC_APP_NAME` | `Kitchen Helper Dev` | `Kitchen Helper` | Application name |
| `NEXT_PUBLIC_APP_DESCRIPTION` | `Dev version...` | `Save food waste...` | Application description |
| `NODE_ENV` | `development` | `production` | Node environment |

### Optional Variables

| Variable | Development | Production | Description |
|----------|-------------|------------|-------------|
| `VERCEL_URL` | - | `auto-set` | Vercel deployment URL |
| `VERCEL_GIT_COMMIT_SHA` | - | `auto-set` | Git commit SHA |
| `VERCEL_GIT_COMMIT_REF` | - | `auto-set` | Git branch/ref |

## 📱 Mobile Application (Flutter)

### Development Environment (`env.dev`)

```bash
# Development Environment Configuration
ENVIRONMENT=development
API_BASE_URL=http://localhost:3000
SENTRY_DSN=your_dev_sentry_dsn
SENTRY_TRACES_SAMPLE_RATE=1.0
SENTRY_PROFILES_SAMPLE_RATE=0.0

# App Configuration
APP_NAME=EcoFridge Dev
APP_VERSION=0.1.0-dev
DEBUG_MODE=true
```

### Production Environment (`env.prod`)

```bash
# Production Environment Configuration
ENVIRONMENT=production
API_BASE_URL=https://your-app.vercel.app
SENTRY_DSN=your_prod_sentry_dsn
SENTRY_TRACES_SAMPLE_RATE=0.1
SENTRY_PROFILES_SAMPLE_RATE=0.0

# App Configuration
APP_NAME=EcoFridge
APP_VERSION=1.0.0
DEBUG_MODE=false
```

## 🔧 Build Configuration

### Android Build Variables

| Variable | Development | Production | Description |
|----------|-------------|------------|-------------|
| `CM_KEYSTORE_PATH` | - | `path/to/keystore.jks` | Android keystore path |
| `CM_KEYSTORE_PASSWORD` | - | `your_keystore_password` | Keystore password |
| `CM_KEY_ALIAS` | - | `your_key_alias` | Key alias |
| `CM_KEY_PASSWORD` | - | `your_key_password` | Key password |

### iOS Build Variables

| Variable | Development | Production | Description |
|----------|-------------|------------|-------------|
| `DEVELOPMENT_TEAM` | `your_dev_team_id` | `your_prod_team_id` | Apple Developer Team ID |
| `PROVISIONING_PROFILE_SPECIFIER` | `dev_profile` | `prod_profile` | Provisioning profile |

## 🚨 Monitoring & Alerts

### GitHub Actions Secrets

| Secret | Value | Description |
|--------|-------|-------------|
| `APP_URL` | `https://your-app.vercel.app` | Application URL for uptime monitoring |
| `SENTRY_DSN` | `your_sentry_dsn` | Sentry DSN for alerting |

### Supabase Configuration

| Setting | Development | Production | Description |
|---------|-------------|------------|-------------|
| Database URL | `postgresql://...` | `postgresql://...` | Database connection string |
| API URL | `http://localhost:54321` | `https://your-project.supabase.co` | Supabase API URL |
| Anon Key | `your_dev_anon_key` | `your_prod_anon_key` | Anonymous access key |
| Service Role Key | `your_dev_service_key` | `your_prod_service_key` | Service role key |

## 🔐 Security Considerations

### Server-Only Variables (Vercel)
These variables should be marked as "Server-only" in Vercel:
- `SUPABASE_SERVICE_ROLE_KEY`
- `SENTRY_AUTH_TOKEN`
- `SENTRY_ORG`
- `SENTRY_PROJECT`

### Client-Safe Variables
These variables are safe to expose to the client:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_NAME`
- `NEXT_PUBLIC_APP_DESCRIPTION`

### Sensitive Variables (Never Commit)
- All Supabase keys
- Sentry DSNs and tokens
- Build signing keys and passwords
- Database connection strings

## 📋 Environment Setup Checklist

### Development Setup
- [ ] Copy `env.example` to `.env.local`
- [ ] Set up local Supabase instance
- [ ] Configure Sentry for development
- [ ] Set up Flutter development environment
- [ ] Configure Android/iOS development certificates

### Production Setup
- [ ] Set up Vercel project
- [ ] Configure all environment variables in Vercel
- [ ] Set up production Supabase project
- [ ] Configure Sentry for production
- [ ] Set up GitHub Actions secrets
- [ ] Configure mobile app signing
- [ ] Set up monitoring and alerts

### Testing Setup
- [ ] Test all environment variables are loaded
- [ ] Verify Sentry integration works
- [ ] Test health check endpoints
- [ ] Verify mobile app builds with correct environment
- [ ] Test uptime monitoring

## 🔄 Environment Switching

### Web Application
```bash
# Development
npm run dev

# Production build
npm run build
npm start
```

### Mobile Application
```bash
# Development build
flutter run --flavor dev

# Production build
flutter build appbundle --flavor prod
```

### Environment Validation
```bash
# Check environment variables are loaded
curl https://your-app.vercel.app/health

# Test Sentry integration
curl https://your-app.vercel.app/debug-sentry
```

## 📊 Monitoring Environment Health

### Health Check Endpoints
- **Web:** `GET /health`
- **API:** `GET /api/health`
- **Debug:** `GET /debug-sentry`

### Expected Responses
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.45,
  "environment": "production",
  "version": "abc123"
}
```

### Monitoring Metrics
- Response time < 2 seconds
- Error rate < 1%
- Uptime > 99.9%
- Sentry events being received
- Health checks passing

---

**Note:** Always test environment variables in a staging environment before deploying to production.
