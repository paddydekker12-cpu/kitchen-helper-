# Dynamic Pantry Scanner - Kitchen Helper App

A production-ready pantry management system with advanced scanning capabilities including barcode scanning, receipt OCR, and AI photo recognition.

## 🚀 Features

### Core Scanning Capabilities
- **📱 Barcode Scanner**: Real-time camera-based barcode scanning using ZXing
- **🧾 Receipt OCR**: Upload receipt images with Tesseract.js text extraction
- **📸 Photo Recognition**: AI-powered item identification (mock implementation ready for real APIs)
- **📊 Progress Tracking**: Real-time pantry completion percentage with visual progress ring
- **⚡ Optimistic UI**: Instant feedback with SWR caching and optimistic updates

### Smart Features
- **🗓️ Expiry Estimation**: Intelligent shelf-life prediction based on item categories and brands
- **🔄 Bulk Operations**: Import multiple items at once with duplicate merging
- **📝 Item Editing**: Full CRUD operations on scanned items before import
- **🎯 Category Detection**: Automatic categorization with manual override options
- **📈 Analytics**: Scan history and purchase pattern tracking

## 🏗️ Architecture

### Backend (Node.js + Express + Prisma)
```
backend/
├── prisma/
│   ├── schema.prisma          # Database schema with new models
│   └── seed.ts               # Sample data for testing
├── src/
│   ├── lib/
│   │   ├── expiryEstimator.ts # Smart expiry date calculation
│   │   └── normalizers.ts     # Data normalization utilities
│   └── routes/
│       ├── scan.ts           # Barcode, receipt, photo APIs
│       └── inventory.ts      # Bulk upsert and progress APIs
```

### Frontend (Next.js 14 + React + TypeScript)
```
frontend-nextjs/
├── app/
│   └── pantry/
│       └── scanner/
│           ├── page.tsx              # Main scanner interface
│           ├── components/
│           │   ├── ProgressRing.tsx  # Visual progress indicator
│           │   ├── ScannerTabs.tsx   # Tab navigation
│           │   ├── BarcodeScanner.tsx # Camera-based scanning
│           │   ├── ReceiptUpload.tsx  # OCR processing
│           │   ├── PhotoClassifier.tsx # AI recognition
│           │   ├── ParsedList.tsx     # Item staging/editing
│           │   └── Toast.tsx          # User feedback
│           └── hooks/
│               └── useProgress.ts     # Progress state management
└── types/
    └── scanner.ts            # TypeScript definitions
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up database:**
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed with sample data
npm run prisma:seed
```

4. **Start development server:**
```bash
npm run dev
```

The backend will be available at `http://localhost:3001`

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend-nextjs
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start development server:**
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 🧪 Quick Testing Guide (2 minutes)

### 1. Barcode Scanning
- Go to `http://localhost:3000/pantry/scanner`
- Click "Barcode" tab
- Click "Start Camera" (allow camera permissions)
- Try scanning: `123456789012` (Organic Valley Milk)
- Or use "Manual Entry" button for testing

### 2. Receipt OCR
- Click "Receipt" tab
- Click "Try Sample Receipt" for instant testing
- Or upload any receipt image
- Watch items get parsed automatically

### 3. Photo Recognition
- Click "Photo" tab
- Click "Try Sample Recognition" for instant testing
- Or upload any food image
- See AI-powered item identification

### 4. Import Items
- Review parsed items in the right panel
- Edit quantities, categories, or expiry dates
- Click "Confirm Import" to add to pantry
- Watch the progress ring update instantly!

## 📊 Database Schema

### New Models Added

```prisma
model Item {
  id          String    @id @default(cuid())
  name        String
  barcode     String?   @unique
  quantity    Float     @default(1)
  unit        String?
  category    String?
  imageUrl    String?
  expiryDate  DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model ScanEvent {
  id          String    @id @default(cuid())
  type        String    // 'BARCODE' | 'RECEIPT' | 'PHOTO'
  rawPayload  String    // JSON string of raw scan data
  parsedItems String    // JSON string of parsed items
  userId      String?
  user        User?     @relation(fields: [userId], references: [id])
  createdAt   DateTime  @default(now())
}

model PurchaseHint {
  id              String    @id @default(cuid())
  itemName        String
  avgShelfLifeDays Int?
  lastSeenAt      DateTime  @default(now())
  userId          String?
  user            User?     @relation(fields: [userId], references: [id])
}
```

## 🔌 API Endpoints

### Scan APIs
- `POST /api/scan/barcode` - Process barcode scans
- `POST /api/scan/receipt` - Process OCR text from receipts
- `POST /api/scan/photo` - Process photo recognition
- `GET /api/scan/history` - Get recent scan events

### Inventory APIs
- `POST /api/inventory/bulk-upsert` - Import multiple items
- `GET /api/inventory/progress` - Get pantry completion percentage
- `GET /api/inventory/items` - List pantry items
- `DELETE /api/inventory/items/:id` - Remove item

## 🎯 Integration Points

### Real API Replacements

#### Barcode Database
Replace mock barcode lookup in `backend/src/lib/normalizers.ts`:
```typescript
// Replace MOCK_BARCODE_DB with real UPC/EAN API
// Options: UPC Database, Open Food Facts, GS1
```

#### Photo Recognition
Replace mock classifier in `backend/src/lib/normalizers.ts`:
```typescript
// Replace normalizePhotoRecognition with real vision API
// Options: Google Vision, Azure Computer Vision, AWS Rekognition
```

#### OCR Processing
Current implementation uses client-side Tesseract.js. For production:
```typescript
// Consider server-side OCR for better accuracy
// Options: Google Vision OCR, Azure Computer Vision, AWS Textract
```

## 🎨 UI/UX Features

### Responsive Design
- Mobile-first approach with desktop scaling
- Touch-friendly controls and gestures
- Keyboard accessibility throughout

### Visual Feedback
- Real-time progress ring updates
- Toast notifications for all actions
- Loading states and error handling
- Smooth animations and transitions

### User Experience
- Intuitive tab-based navigation
- Drag-and-drop file uploads
- Inline item editing
- Bulk operations with confirmation

## 🔧 Configuration

### Environment Variables
Create `.env` file in backend directory:
```env
DATABASE_URL="file:./dev.db"
PORT=3001
NODE_ENV=development
```

### Camera Permissions
For barcode scanning, ensure HTTPS in production:
```bash
# Development (localhost works)
# Production requires HTTPS for camera access
```

## 🧪 Testing

### Sample Data
The seed script provides:
- 15 sample barcodes for testing
- 4 pantry items for demo user
- Sample scan events and purchase hints

### Test Barcodes
```
123456789012 - Organic Valley Whole Milk
123456789013 - Chobani Greek Yogurt
123456789014 - Tillamook Cheddar Cheese
123456789015 - Driscoll Strawberries
... and more!
```

## 🚀 Production Deployment

### Backend Deployment
1. Set up production database (PostgreSQL recommended)
2. Configure environment variables
3. Run migrations: `npm run prisma:migrate`
4. Build and deploy with PM2 or similar

### Frontend Deployment
1. Build for production: `npm run build`
2. Deploy to Vercel, Netlify, or similar
3. Configure API proxy for backend communication

### Security Considerations
- Implement proper authentication
- Add rate limiting to scan APIs
- Validate file uploads
- Use HTTPS in production
- Implement CORS properly

## 📈 Performance Optimizations

### Frontend
- SWR caching for API responses
- Optimistic UI updates
- Lazy loading of heavy components
- Image optimization

### Backend
- Database indexing on frequently queried fields
- Connection pooling
- Request validation with Zod
- Error handling and logging

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
1. Check the troubleshooting section
2. Review API documentation
3. Open an issue on GitHub

---

**Built with ❤️ using Next.js, React, TypeScript, TailwindCSS, and Prisma**
