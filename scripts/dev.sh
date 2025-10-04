#!/bin/bash
# EcoFridge Development Launcher for macOS/Linux
# Opens backend and frontend in separate terminal tabs/windows for easy development

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}🚀 $1${NC}"
}

print_info() {
    echo -e "${CYAN}📋 $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Help function
show_help() {
    echo "EcoFridge Development Launcher"
    echo ""
    echo "Usage: ./scripts/dev.sh"
    echo ""
    echo "This script will:"
    echo "1. Start the backend server (npm run dev) in one terminal tab/window"
    echo "2. Start Flutter web (flutter run -d chrome) in another terminal tab/window"
    echo "3. Handle dependencies installation automatically"
    echo ""
    echo "Requirements:"
    echo "- Node.js and npm installed"
    echo "- Flutter SDK installed"
    echo "- PostgreSQL running"
    echo "- Chrome browser installed"
    echo ""
    echo "API will be available at: http://localhost:3000"
    echo "Flutter web will be available at: http://localhost:8080"
    echo ""
    echo "Make executable: chmod +x scripts/dev.sh"
}

# Check for help flag
if [[ "$1" == "--help" || "$1" == "-h" ]]; then
    show_help
    exit 0
fi

# Get the project root directory (parent of scripts folder)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
BACKEND_PATH="$PROJECT_ROOT/backend"
FRONTEND_PATH="$PROJECT_ROOT/frontend"

print_status "Starting EcoFridge Development Environment..."
print_info "Project Root: $PROJECT_ROOT"
print_info "Backend Path: $BACKEND_PATH"
print_info "Frontend Path: $FRONTEND_PATH"
echo ""

# Check if required tools are available
print_warning "Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js not found. Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check Flutter
if ! command -v flutter &> /dev/null; then
    print_error "Flutter not found. Please install Flutter from https://docs.flutter.dev/get-started/install/"
    exit 1
fi

# Check if directories exist
if [ ! -d "$BACKEND_PATH" ]; then
    print_error "Backend directory not found: $BACKEND_PATH"
    exit 1
fi

if [ ! -d "$FRONTEND_PATH" ]; then
    print_error "Frontend directory not found: $FRONTEND_PATH"
    exit 1
fi

print_status "Prerequisites check passed"
echo ""

# Function to start backend
start_backend() {
    print_warning "Setting up Backend..."
    cd "$BACKEND_PATH" || exit 1
    print_info "Installing dependencies..."
    npm install
    print_info "Running database migrations..."
    npx prisma migrate dev
    print_status "Starting backend server..."
    print_info "API will be available at: http://localhost:3000"
    npm run dev
}

# Function to start frontend
start_frontend() {
    print_warning "Setting up Frontend..."
    cd "$FRONTEND_PATH" || exit 1
    print_info "Getting Flutter dependencies..."
    flutter pub get
    print_status "Starting Flutter web..."
    print_info "Web app will be available at: http://localhost:8080"
    flutter run -d chrome
}

# Try to detect terminal application and use appropriate method
TERMINAL_APP=""
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    if command -v osascript &> /dev/null; then
        # Try to use Terminal.app with tabs
        if osascript -e 'tell application "Terminal" to count windows' &> /dev/null; then
            TERMINAL_APP="terminal"
        fi
    fi
    # Check for iTerm2
    if command -v osascript &> /dev/null; then
        if osascript -e 'tell application "iTerm2" to count windows' &> /dev/null; then
            TERMINAL_APP="iterm2"
        fi
    fi
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux - try common terminal emulators
    if command -v gnome-terminal &> /dev/null; then
        TERMINAL_APP="gnome-terminal"
    elif command -v konsole &> /dev/null; then
        TERMINAL_APP="konsole"
    elif command -v xterm &> /dev/null; then
        TERMINAL_APP="xterm"
    fi
fi

if [ -n "$TERMINAL_APP" ]; then
    print_status "Using $TERMINAL_APP with tabs/windows"
    
    case $TERMINAL_APP in
        "terminal")
            # macOS Terminal.app
            print_status "Launching macOS Terminal with tabs..."
            osascript <<EOF
tell application "Terminal"
    activate
    tell application "System Events" to tell process "Terminal" to keystroke "t" using command down
    delay 0.5
    do script "cd '$BACKEND_PATH' && npm install && npx prisma migrate dev && npm run dev" in selected tab of front window
    tell application "System Events" to tell process "Terminal" to keystroke "t" using command down
    delay 0.5
    do script "cd '$FRONTEND_PATH' && flutter pub get && flutter run -d chrome" in selected tab of front window
end tell
EOF
            ;;
        "iterm2")
            # iTerm2
            print_status "Launching iTerm2 with tabs..."
            osascript <<EOF
tell application "iTerm2"
    activate
    create window with default profile
    tell current window
        create tab with default profile
        tell current session
            write text "cd '$BACKEND_PATH' && npm install && npx prisma migrate dev && npm run dev"
        end tell
        tell second session
            write text "cd '$FRONTEND_PATH' && flutter pub get && flutter run -d chrome"
        end tell
    end tell
end tell
EOF
            ;;
        "gnome-terminal")
            # GNOME Terminal
            print_status "Launching GNOME Terminal with tabs..."
            gnome-terminal --tab --title="EcoFridge Backend" -- bash -c "cd '$BACKEND_PATH' && npm install && npx prisma migrate dev && npm run dev; exec bash" \
                          --tab --title="EcoFridge Frontend" -- bash -c "cd '$FRONTEND_PATH' && flutter pub get && flutter run -d chrome; exec bash"
            ;;
        "konsole")
            # KDE Konsole
            print_status "Launching KDE Konsole with tabs..."
            konsole --new-tab --title "EcoFridge Backend" -e bash -c "cd '$BACKEND_PATH' && npm install && npx prisma migrate dev && npm run dev; exec bash" \
                   --new-tab --title "EcoFridge Frontend" -e bash -c "cd '$FRONTEND_PATH' && flutter pub get && flutter run -d chrome; exec bash"
            ;;
        "xterm")
            # XTerm
            print_status "Launching XTerm windows..."
            xterm -title "EcoFridge Backend" -e bash -c "cd '$BACKEND_PATH' && npm install && npx prisma migrate dev && npm run dev; exec bash" &
            xterm -title "EcoFridge Frontend" -e bash -c "cd '$FRONTEND_PATH' && flutter pub get && flutter run -d chrome; exec bash" &
            ;;
    esac
    
    print_status "Development environment launched in $TERMINAL_APP!"
    print_info "Backend API: http://localhost:3000"
    print_info "Frontend Web: http://localhost:8080"
    print_warning "Press Ctrl+C in either tab to stop that service"
    
else
    # Fallback: run backend in background and frontend in current terminal
    print_warning "No supported terminal detected. Running backend in background..."
    print_status "Starting backend in background..."
    
    # Start backend in background
    (start_backend) &
    BACKEND_PID=$!
    
    # Wait a moment for backend to start
    sleep 3
    
    print_status "Starting frontend in current terminal..."
    print_info "Backend API: http://localhost:3000"
    print_info "Frontend Web: http://localhost:8080"
    print_warning "Press Ctrl+C to stop frontend (backend will continue in background)"
    print_warning "To stop backend: kill $BACKEND_PID"
    
    # Start frontend in current terminal
    start_frontend
    
    # Clean up backend when frontend stops
    kill $BACKEND_PID 2>/dev/null
fi

echo ""
print_status "EcoFridge development environment is ready!"
print_info "Check the README.md for more information"
