@echo off
echo 🔐 Setting up password protection for invo-mvp...

REM Build the React app
echo 📦 Building React app...
call npm run build

if %errorlevel% neq 0 (
    echo ❌ Build failed!
    exit /b 1
)

echo ✅ Build completed successfully!

REM Navigate to build directory
cd build

REM Encrypt the index.html file
echo 🔒 Encrypting index.html with StaticCrypt...
staticrypt index.html --password invo2024Secure! --directory . --short

if %errorlevel% neq 0 (
    echo ❌ Encryption failed!
    exit /b 1
)

echo ✅ Password protection applied successfully!
echo 🔑 Password: invo2024Secure!
echo 🌐 Your site is now password protected!
echo.
echo 📁 Encrypted files are in the build/ directory
echo 🚀 Ready to deploy to Netlify!
