# Google OAuth Setup Instructions

## Backend Setup

1. **Install Dependencies** (Already completed)
   ```bash
   npm install passport-google-oauth20 googleapis
   ```

2. **Google Cloud Console Setup**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable Google+ API
   - Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
   - Set application type to "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback` (development)
     - `https://yourdomain.com/api/auth/google/callback` (production)

3. **Environment Variables**
   Add these to your `.env` file:
   ```
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
   ```

## Frontend Setup

The Google OAuth integration is already implemented with:
- Google login button on login page
- Auto-completion of profile fields from Google account data
- User model updated to store Google account information

## Features Implemented

### Backend
- ✅ Google OAuth strategy in Passport configuration
- ✅ Google OAuth routes (`/api/auth/google` and `/api/auth/google/callback`)
- ✅ User model updated with Google account fields
- ✅ Automatic user creation/linking for Google accounts

### Frontend
- ✅ Google login button on login page
- ✅ Google account info auto-completion in settings
- ✅ AuthContext updated with Google login method
- ✅ AuthService updated with Google OAuth methods

## Usage

1. **Login with Google**: Users can click "Continue with Google" on the login page
2. **Auto-completion**: Users with Google accounts can auto-fill their profile information in Account settings
3. **Account Linking**: Existing users can link their Google accounts to their existing profiles

## Database Migration

Run a database migration to add the new Google OAuth fields:
```sql
ALTER TABLE users ADD COLUMN google_id VARCHAR(255) UNIQUE;
ALTER TABLE users ADD COLUMN google_email VARCHAR(255);
ALTER TABLE users ADD COLUMN google_name VARCHAR(255);
ALTER TABLE users ADD COLUMN google_picture TEXT;
```

## Testing

1. Set up Google OAuth credentials in Google Cloud Console
2. Add environment variables to `.env` file
3. Restart the server
4. Test Google login on the login page
5. Test auto-completion in Account settings
