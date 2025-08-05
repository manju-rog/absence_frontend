#!/bin/bash

echo "========================================"
echo "  ABSENCE MANAGEMENT SYSTEM SETUP"
echo "  Frontend Auto-Setup and Launch"
echo "========================================"
echo

# Colors for better output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
echo "[1/5] Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed!${NC}"
    echo
    echo "Please install Node.js first:"
    echo "1. Go to https://nodejs.org/"
    echo "2. Download and install the LTS version"
    echo "3. Restart this script"
    echo
    echo "Or install via package manager:"
    echo "  macOS: brew install node"
    echo "  Ubuntu: sudo apt install nodejs npm"
    echo "  CentOS: sudo yum install nodejs npm"
    echo
    read -p "Press Enter to exit..."
    exit 1
fi

echo -e "${GREEN}✅ Node.js is installed${NC}"
echo "Node version: $(node --version)"
echo "NPM version: $(npm --version)"
echo

# Check if we're in the right directory
echo "[2/5] Checking project structure..."
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json not found!${NC}"
    echo "Make sure you're running this script from the absence-management-system folder"
    echo
    read -p "Press Enter to exit..."
    exit 1
fi

echo -e "${GREEN}✅ Project structure looks good${NC}"
echo

# Install dependencies
echo "[3/5] Installing dependencies..."
echo "This might take a few minutes..."
echo

if ! npm install; then
    echo -e "${YELLOW}⚠️ Standard install failed, trying alternative method...${NC}"
    if ! npm install --legacy-peer-deps; then
        echo -e "${RED}❌ Failed to install dependencies${NC}"
        echo "Please check your internet connection and try again."
        read -p "Press Enter to exit..."
        exit 1
    fi
fi

echo -e "${GREEN}✅ Dependencies installed successfully${NC}"
echo

# Clear npm cache (just in case)
echo "[4/5] Optimizing setup..."
npm cache clean --force > /dev/null 2>&1
echo -e "${GREEN}✅ Cache cleared${NC}"
echo

# Start the development server
echo "[5/5] Starting the frontend..."
echo
echo "========================================"
echo -e "  ${BLUE}🚀 LAUNCHING ABSENCE MANAGEMENT SYSTEM${NC}"
echo "========================================"
echo
echo "The application will open in your browser at:"
echo -e "${BLUE}http://localhost:3000${NC}"
echo
echo "Features available:"
echo -e "${GREEN}✅ Dashboard with KPIs${NC}"
echo -e "${GREEN}✅ Employee Management (5 demo employees)${NC}"
echo -e "${GREEN}✅ Absence Grid with Excel export${NC}"
echo -e "${GREEN}✅ Beautiful glassmorphism buttons${NC}"
echo -e "${GREEN}✅ Reports section${NC}"
echo
echo -e "${YELLOW}Press Ctrl+C to stop the server when done${NC}"
echo

# Start the React development server
npm start

# If we get here, the server was stopped
echo
echo "========================================"
echo "  SERVER STOPPED"
echo "========================================"
echo
echo "The development server has been stopped."
echo "To restart, just run this script again!"
echo
read -p "Press Enter to exit..."