# Google OAuth Setup - Complete Implementation Guide

## The Error You're Seeing
The `ERR_EMPTY_RESPONSE` error occurs because:
1. Google OAuth credentials are not configured
2. The server can't authenticate with Google's servers
3. Missing environment variables

## Step-by-Step Setup

### 1. Create Google OAuth Credentials

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Create a new project** or select existing one
3. **Enable Google+ API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API" and enable it
4. **Create OAuth 2.0 Credentials**:
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Application type: "Web application"
   - Name: "Invo App"
   - Authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback` (development)
     - `https://yourdomain.com/api/auth/google/callback` (production)

### 2. Set Up Environment Variables

Create a `.env` file in the `server` directory with:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=invo_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Client URL
CLIENT_URL=http://localhost:3000

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id-from-step-1
GOOGLE_CLIENT_SECRET=your-google-client-secret-from-step-1
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Server Configuration
PORT=5000
NODE_ENV=development
```

### 3. Database Migration

Run this SQL to add Google OAuth fields to your users table:

```sql
ALTER TABLE users ADD COLUMN google_id VARCHAR(255) UNIQUE;
ALTER TABLE users ADD COLUMN google_email VARCHAR(255);
ALTER TABLE users ADD COLUMN google_name VARCHAR(255);
ALTER TABLE users ADD COLUMN google_picture TEXT;
```

### 4. Restart the Server

After setting up the environment variables:
```bash
cd server
npm start
```

## Testing the Implementation

1. **Test Google OAuth**: Click "Continue with Google" on login page
2. **Should redirect to Google**: You'll be taken to Google's OAuth consent screen
3. **After authorization**: You'll be redirected back to your app and logged in

## Troubleshooting

### If you still get ERR_EMPTY_RESPONSE:
1. Check that `.env` file exists in `server` directory
2. Verify Google Client ID and Secret are correct
3. Ensure redirect URI matches exactly: `http://localhost:5000/api/auth/google/callback`
4. Check server logs for error messages

### If Google OAuth works but user creation fails:
1. Check database connection
2. Verify user table has Google OAuth columns
3. Check server logs for database errors

## Alternative: Mock Google OAuth for Development

If you want to test without setting up Google OAuth, I can create a mock version that simulates the Google login flow for development purposes.

Would you like me to:
1. Help you set up the real Google OAuth credentials?
2. Create a mock Google OAuth for development testing?
3. Both?
