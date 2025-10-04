# Dynamic Pantry Scanner - Windows PowerShell Setup Commands

## 🚀 Complete Setup Instructions (Copy-Paste Ready)

### Backend Setup

```powershell
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database with sample data
npm run prisma:seed

# Start backend development server
npm run dev
```

### Frontend Setup (New Terminal)

```powershell
# Navigate to frontend directory
cd frontend-nextjs

# Install dependencies
npm install

# Start frontend development server
npm run dev
```

## 🧪 Quick Test Commands

### Test Backend APIs
```powershell
# Test barcode scanning
curl -X POST http://localhost:3001/api/scan/barcode -H "Content-Type: application/json" -d '{"barcode": "123456789012", "quantity": 1}'

# Test receipt OCR
curl -X POST http://localhost:3001/api/scan/receipt -H "Content-Type: application/json" -d '{"ocrText": "Organic Valley Whole Milk 1x $4.99"}'

# Test progress endpoint
curl http://localhost:3001/api/inventory/progress
```

### Test Frontend
```powershell
# Open in browser
Start-Process "http://localhost:3000"
Start-Process "http://localhost:3000/pantry/scanner"
```

## 🔧 Troubleshooting Commands

### Database Issues
```powershell
# Reset database
cd backend
Remove-Item prisma/dev.db -ErrorAction SilentlyContinue
npm run prisma:migrate
npm run prisma:seed

# View database in Prisma Studio
npm run prisma:studio
```

### Port Conflicts
```powershell
# Check if ports are in use
netstat -ano | findstr :3000
netstat -ano | findstr :3001

# Kill process on specific port (replace PID)
taskkill /PID <PID> /F
```

### Node Modules Issues
```powershell
# Clear npm cache
npm cache clean --force

# Remove node_modules and reinstall
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json -Force
npm install
```

## 📊 Verification Commands

### Check Backend Health
```powershell
# Test ping endpoint
curl http://localhost:3001/api/ping

# Test database health
curl http://localhost:3001/api/health/db
```

### Check Frontend Build
```powershell
cd frontend-nextjs
npm run build
npm run type-check
```

## 🎯 Development Workflow

### Start Both Servers
```powershell
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend-nextjs
npm run dev
```

### Database Management
```powershell
# Generate new migration
cd backend
npm run prisma:migrate

# Reset and reseed
npm run prisma:migrate -- --force-reset
npm run prisma:seed

# View database
npm run prisma:studio
```

## 🔍 Debug Commands

### Check Logs
```powershell
# Backend logs (if using PM2)
pm2 logs

# Frontend build logs
cd frontend-nextjs
npm run build 2>&1 | Tee-Object -FilePath build.log
```

### Environment Check
```powershell
# Check Node version
node --version

# Check npm version
npm --version

# Check if ports are available
Test-NetConnection -ComputerName localhost -Port 3000
Test-NetConnection -ComputerName localhost -Port 3001
```

## 🚀 Production Commands

### Build for Production
```powershell
# Backend
cd backend
npm run build

# Frontend
cd frontend-nextjs
npm run build
```

### Environment Setup
```powershell
# Create production .env
cd backend
Copy-Item .env.example .env
# Edit .env with production values
```

## 📝 Notes

- All commands assume you're in the project root directory
- Use PowerShell 5.1+ or PowerShell Core 6+
- Ensure Node.js 18+ is installed
- Camera permissions require HTTPS in production
- For camera testing, use "Manual Entry" in development

## 🆘 Common Issues

### Camera Not Working
- Ensure you're on HTTPS in production
- Check browser permissions
- Use "Manual Entry" for testing

### Database Connection Issues
- Verify SQLite file exists: `Test-Path backend/prisma/dev.db`
- Check file permissions
- Reset database if corrupted

### Port Already in Use
- Use different ports in package.json
- Kill existing processes
- Check for other development servers

---

**Ready to scan! 🎉**
