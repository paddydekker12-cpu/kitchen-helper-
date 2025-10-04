# EcoFridge Flutter App

A production-ready Flutter application for managing kitchen inventory, reducing food waste, and generating smart shopping lists. Built with Clean Architecture principles and modern Flutter best practices.

## 🏗️ Architecture

This app follows **Clean Architecture** with clear separation of concerns:

```
lib/
├── core/                    # Core utilities and configurations
│   ├── constants/          # App constants
│   ├── config/             # Environment configuration
│   ├── error/              # Error handling (failures, exceptions)
│   ├── network/            # HTTP client and network utilities
│   ├── theme/              # App theming
│   └── utils/              # Utility functions and Result type
├── data/                   # Data layer
│   ├── datasources/        # Remote and local data sources
│   └── repositories/       # Repository implementations
├── domain/                 # Domain layer
│   ├── entities/           # Business entities/models
│   └── repositories/       # Repository interfaces
└── presentation/           # Presentation layer
    ├── providers/          # Riverpod state management
    ├── router/             # Navigation configuration
    ├── screens/            # UI screens
    └── widgets/            # Reusable UI components
```

## 🚀 Features

### ✅ Implemented
- **Authentication**: Email/password sign in and sign up
- **Session Management**: Secure token storage and persistence
- **Household Onboarding**: Create or join household flows
- **Pantry Management**: Add, edit, delete pantry items with expiry tracking
- **Clean Architecture**: Proper separation of concerns
- **State Management**: Riverpod for reactive state management
- **Navigation**: GoRouter for type-safe navigation
- **Theming**: Light/dark theme support
- **Error Handling**: Comprehensive error handling with user feedback

### 🚧 Coming Soon
- **Recipe Management**: Browse and create recipes
- **Shopping Lists**: Generate smart shopping lists
- **Barcode Scanning**: Scan products to add to pantry
- **Meal Planning**: Plan meals and track consumption
- **Analytics**: Food waste tracking and insights

## 🛠️ Tech Stack

- **Framework**: Flutter 3.0+
- **State Management**: Riverpod
- **Navigation**: GoRouter
- **HTTP Client**: Dio
- **Storage**: Flutter Secure Storage
- **Models**: Freezed + JSON Serialization
- **UI**: Material Design 3
- **Architecture**: Clean Architecture

## 📱 Supported Platforms

- ✅ Android
- ✅ iOS  
- ✅ Web

## 🚀 Getting Started

### Prerequisites

- Flutter SDK 3.0 or higher
- Dart SDK 3.0 or higher
- Android Studio / VS Code
- Backend server running on `http://localhost:3001`

### Installation

1. **Clone and navigate to the Flutter project:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   flutter pub get
   ```

3. **Generate code (models, etc.):**
   ```bash
   flutter packages pub run build_runner build
   ```

4. **Create environment file:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` to match your backend configuration:
   ```env
   API_BASE_URL=http://localhost:3001/api
   APP_NAME=EcoFridge
   APP_VERSION=1.0.0
   DEBUG=true
   ```

5. **Run the app:**
   ```bash
   # For development
   flutter run
   
   # For specific platform
   flutter run -d chrome          # Web
   flutter run -d android         # Android
   flutter run -d ios             # iOS
   ```

### Development Commands

```bash
# Install dependencies
flutter pub get

# Generate code
flutter packages pub run build_runner build

# Watch for changes and regenerate
flutter packages pub run build_runner watch

# Clean and rebuild
flutter clean
flutter pub get
flutter packages pub run build_runner build

# Run tests
flutter test

# Build for production
flutter build apk --release        # Android
flutter build ios --release        # iOS
flutter build web --release        # Web
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `frontend` directory:

```env
# API Configuration
API_BASE_URL=http://localhost:3001/api

# App Configuration
APP_NAME=EcoFridge
APP_VERSION=1.0.0

# Development
DEBUG=true
```

### Backend Integration

The app expects your backend to be running on `http://localhost:3001` with the following endpoints:

#### Authentication
- `POST /auth/signin` - Sign in
- `POST /auth/signup` - Sign up
- `POST /auth/signout` - Sign out
- `GET /auth/me` - Get current user
- `POST /auth/refresh` - Refresh token

#### Pantry
- `GET /pantry` - Get pantry items
- `POST /pantry` - Add pantry item
- `PATCH /pantry/:id` - Update pantry item
- `DELETE /pantry/:id` - Delete pantry item

## 🧪 Testing

### Running Tests

```bash
# Run all tests
flutter test

# Run tests with coverage
flutter test --coverage

# Run specific test file
flutter test test/unit/auth_test.dart
```

### Test Structure

```
test/
├── unit/                   # Unit tests
├── widget/                 # Widget tests
└── integration/            # Integration tests
```

## 📦 Building for Production

### Android

```bash
# Build APK
flutter build apk --release

# Build App Bundle (recommended for Play Store)
flutter build appbundle --release
```

### iOS

```bash
# Build for iOS
flutter build ios --release

# Archive for App Store
flutter build ipa --release
```

### Web

```bash
# Build for web
flutter build web --release
```

## 🔐 Security

- **Token Storage**: Uses Flutter Secure Storage for sensitive data
- **HTTPS**: All API calls should use HTTPS in production
- **Input Validation**: Client-side validation with server-side verification
- **Error Handling**: No sensitive information exposed in error messages

## 🎨 UI/UX Features

- **Material Design 3**: Modern, accessible design system
- **Dark/Light Theme**: Automatic theme switching based on system preference
- **Responsive Design**: Works on phones, tablets, and web
- **Loading States**: Proper loading indicators and skeleton screens
- **Error States**: User-friendly error messages and retry mechanisms
- **Empty States**: Helpful empty state screens with call-to-action buttons

## 🚀 Deployment

### Web Deployment

1. Build the web app:
   ```bash
   flutter build web --release
   ```

2. Deploy the `build/web` folder to your hosting service (Vercel, Netlify, etc.)

### Mobile Deployment

1. **Android**: Upload the generated APK/AAB to Google Play Store
2. **iOS**: Upload the IPA to App Store Connect

## 🤝 Contributing

1. Follow the existing code structure and patterns
2. Write tests for new features
3. Update documentation as needed
4. Follow Flutter/Dart style guidelines

## 📄 License

This project is part of the EcoFridge application suite.

## 🆘 Troubleshooting

### Common Issues

1. **Build Runner Issues**:
   ```bash
   flutter clean
   flutter pub get
   flutter packages pub run build_runner clean
   flutter packages pub run build_runner build --delete-conflicting-outputs
   ```

2. **Dependency Issues**:
   ```bash
   flutter pub deps
   flutter pub upgrade
   ```

3. **Backend Connection Issues**:
   - Ensure backend is running on `http://localhost:3001`
   - Check `.env` file configuration
   - Verify network connectivity

### Getting Help

- Check the Flutter documentation
- Review the backend API documentation
- Check existing issues in the project repository

---

**Happy coding! 🎉**
