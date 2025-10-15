#!/bin/bash

# Password protection script for invo-mvp
# This script builds the app and encrypts it with StaticCrypt

echo "🔐 Setting up password protection for invo-mvp..."

# Build the React app
echo "📦 Building React app..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

echo "✅ Build completed successfully!"

# Navigate to build directory
cd build

# Encrypt the index.html file
echo "🔒 Encrypting index.html with StaticCrypt..."
echo "invo2024" | staticrypt index.html invo2024 -o index.html

if [ $? -ne 0 ]; then
    echo "❌ Encryption failed!"
    exit 1
fi

echo "✅ Password protection applied successfully!"
echo "🔑 Password: invo2024"
echo "🌐 Your site is now password protected!"
echo ""
echo "📁 Encrypted files are in the build/ directory"
echo "🚀 Ready to deploy to Netlify!"
