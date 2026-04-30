#!/bin/bash

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║       CRIMINAL DATA DETECTOR SETUP        ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install Node.js from https://nodejs.org"
  exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd "$(dirname "$0")/backend"
npm install
echo ""

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd "../frontend"
npm install
echo ""

echo "🚀 Starting servers..."
echo ""

# Start backend in background
cd "../backend"
npm start &
BACKEND_PID=$!

sleep 2

# Start frontend
cd "../frontend"
npm start &
FRONTEND_PID=$!

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║           SERVERS ARE RUNNING             ║"
echo "╠══════════════════════════════════════════╣"
echo "║  Backend  : http://localhost:5001          ║"
echo "║  Frontend : http://localhost:3000          ║"
echo "╠══════════════════════════════════════════╣"
echo "║  Admin Email    : admin@criminaldetector.com ║"
echo "║  Admin Password : Admin@123                ║"
echo "╚══════════════════════════════════════════╝"
echo ""
echo "Press Ctrl+C to stop all servers."

# Wait and handle shutdown
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo ''; echo 'Servers stopped.'; exit 0" INT TERM
wait
