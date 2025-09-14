# Production-Ready Google OAuth 2.0 Implementation Guide

## Overview
This implementation follows Google OAuth 2.0 best practices for 2024, including security considerations, proper token handling, and production deployment strategies.

## Security Considerations

### 1. CSRF Protection
- Use `state` parameter to prevent CSRF attacks
- Generate cryptographically secure random state values
- Verify state parameter on callback

### 2. Token Security
- Use HTTPS in production
- Implement proper token validation
- Store tokens securely (httpOnly cookies recommended)
- Implement token refresh mechanism

### 3. Environment Security
- Never commit credentials to version control
- Use environment variables for all sensitive data
- Implement proper secret rotation

## Implementation Steps

### Step 1: Google Cloud Console Setup

1. **Create/Select Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create new project or select existing

2. **Configure OAuth Consent Screen**
   - Go to "APIs & Services" → "OAuth consent screen"
   - Choose "External" for public apps
   - Fill required fields:
     - App name: "Your App Name"
     - User support email: your email
     - Developer contact: your email
   - Add authorized domains (your production domain)
   - Add test users for development

3. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: "Web application"
   - Name: "Your App OAuth Client"
   - Authorized JavaScript origins:
     - `http://localhost:3000` (development)
     - `https://yourdomain.com` (production)
   - Authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback` (development)
     - `https://yourdomain.com/api/auth/google/callback` (production)

4. **Enable Required APIs**
   - Go to "APIs & Services" → "Library"
   - Enable "Google+ API" (for profile information)
   - Enable "People API" (for additional profile data)

### Step 2: Backend Implementation (Production-Ready)

#### Environment Variables (.env)
```env
# Database
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=your-db-name
DB_USER=your-db-user
DB_PASSWORD=your-secure-password

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-min-32-chars
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback

# Security
COOKIE_SECRET=your-cookie-secret-key
CSRF_SECRET=your-csrf-secret-key

# Application
NODE_ENV=production
PORT=5000
CLIENT_URL=https://yourdomain.com
FRONTEND_URL=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Enhanced Auth Routes with Security
```javascript
const express = require('express');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// CSRF protection middleware
const generateCSRFState = () => {
  return crypto.randomBytes(32).toString('hex');
};

const verifyCSRFState = (req, res, next) => {
  const { state } = req.query;
  const sessionState = req.session.oauthState;
  
  if (!state || !sessionState || state !== sessionState) {
    return res.status(400).json({ error: 'Invalid state parameter' });
  }
  
  delete req.session.oauthState;
  next();
};

// Enhanced Google Strategy with proper error handling
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL,
  passReqToCallback: true
}, async (req, accessToken, refreshToken, profile, done) => {
  try {
    // Validate profile data
    if (!profile.emails || !profile.emails[0]) {
      return done(new Error('No email found in Google profile'), null);
    }

    const email = profile.emails[0].value;
    const googleId = profile.id;
    const name = profile.displayName;
    const picture = profile.photos?.[0]?.value;

    // Check if user exists with Google ID
    let user = await User.findOne({ where: { googleId } });
    
    if (user) {
      // Update last login and refresh token if provided
      await user.update({ 
        lastLoginAt: new Date(),
        googleRefreshToken: refreshToken || user.googleRefreshToken
      });
      return done(null, user);
    }

    // Check if user exists with email
    user = await User.findOne({ where: { email } });
    
    if (user) {
      // Link Google account to existing user
      await user.update({
        googleId,
        googleEmail: email,
        googleName: name,
        googlePicture: picture,
        googleRefreshToken: refreshToken,
        emailVerified: true,
        lastLoginAt: new Date()
      });
      return done(null, user);
    }

    // Create new user
    const nameParts = name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    user = await User.create({
      email,
      firstName,
      lastName,
      googleId,
      googleEmail: email,
      googleName: name,
      googlePicture: picture,
      googleRefreshToken: refreshToken,
      emailVerified: true,
      password: '', // No password for OAuth users
      lastLoginAt: new Date()
    });

    return done(null, user);
  } catch (error) {
    console.error('Google OAuth error:', error);
    return done(error, null);
  }
}));

// Google OAuth initiation with CSRF protection
router.get('/google', authLimiter, (req, res, next) => {
  const state = generateCSRFState();
  req.session.oauthState = state;
  
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    state: state
  })(req, res, next);
});

// Google OAuth callback with security checks
router.get('/google/callback', [
  authLimiter,
  verifyCSRFState
], passport.authenticate('google', { 
  session: false,
  failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth_failed`
}), async (req, res) => {
  try {
    const user = req.user;
    
    // Generate JWT tokens
    const accessToken = generateToken(user.id, '24h');
    const refreshToken = generateToken(user.id, '7d');
    
    // Store refresh token in database
    await user.update({ refreshToken });
    
    // Set secure cookies
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });
    
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
    
    // Redirect to frontend with success
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?login=success`);
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=server_error`);
  }
});

// Token refresh endpoint
router.post('/refresh', [
  authLimiter,
  body('refreshToken').notEmpty().withMessage('Refresh token is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const { refreshToken } = req.body;
    
    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.userId);
    
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }
    
    // Generate new access token
    const newAccessToken = generateToken(user.id, '24h');
    
    res.cookie('accessToken', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000
    });
    
    res.json({ 
      message: 'Token refreshed successfully',
      accessToken: newAccessToken 
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

module.exports = router;
```

### Step 3: Frontend Implementation (React)

#### Google OAuth Provider Setup
```javascript
// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID}>
    <App />
  </GoogleOAuthProvider>
);
```

#### Enhanced Google Login Component
```javascript
// src/components/GoogleLoginButton.jsx
import React, { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const GoogleLoginButton = () => {
  const [loading, setLoading] = useState(false);
  const { setUser, setToken } = useAuth();
  const navigate = useNavigate();

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        // Send token to backend for verification
        const response = await fetch('/api/auth/google/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            accessToken: tokenResponse.access_token 
          }),
          credentials: 'include' // Include cookies
        });

        const data = await response.json();

        if (data.success) {
          setUser(data.user);
          setToken(data.accessToken);
          navigate('/dashboard');
        } else {
          throw new Error(data.error);
        }
      } catch (error) {
        console.error('Google login error:', error);
        // Handle error (show notification, etc.)
      } finally {
        setLoading(false);
      }
    },
    onError: (error) => {
      console.error('Google login failed:', error);
      setLoading(false);
    },
    scope: 'openid email profile'
  });

  return (
    <button
      onClick={() => handleGoogleLogin()}
      disabled={loading}
      className="btn btn-secondary w-full flex items-center justify-center space-x-3"
    >
      {loading ? (
        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
      ) : (
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          {/* Google logo SVG */}
        </svg>
      )}
      <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
    </button>
  );
};

export default GoogleLoginButton;
```

### Step 4: Database Schema Updates

```sql
-- Add Google OAuth fields to users table
ALTER TABLE users ADD COLUMN google_id VARCHAR(255) UNIQUE;
ALTER TABLE users ADD COLUMN google_email VARCHAR(255);
ALTER TABLE users ADD COLUMN google_name VARCHAR(255);
ALTER TABLE users ADD COLUMN google_picture TEXT;
ALTER TABLE users ADD COLUMN google_refresh_token TEXT;
ALTER TABLE users ADD COLUMN refresh_token TEXT;
ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP;

-- Add indexes for performance
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_refresh_token ON users(refresh_token);
```

### Step 5: Production Deployment Checklist

#### Security Checklist
- [ ] HTTPS enabled in production
- [ ] Environment variables secured
- [ ] Rate limiting configured
- [ ] CSRF protection implemented
- [ ] Secure cookie settings
- [ ] Input validation on all endpoints
- [ ] Error handling without information leakage
- [ ] Logging and monitoring setup

#### Performance Checklist
- [ ] Database indexes optimized
- [ ] Connection pooling configured
- [ ] Caching strategy implemented
- [ ] CDN setup for static assets
- [ ] Load balancing configured

#### Monitoring Checklist
- [ ] Error tracking (Sentry, etc.)
- [ ] Performance monitoring
- [ ] Security monitoring
- [ ] Uptime monitoring
- [ ] Log aggregation

## Testing Strategy

### Unit Tests
- Test OAuth flow components
- Test token generation/validation
- Test user creation/linking logic

### Integration Tests
- Test complete OAuth flow
- Test error scenarios
- Test token refresh mechanism

### Security Tests
- Test CSRF protection
- Test rate limiting
- Test token validation
- Test session management

## Monitoring and Maintenance

### Key Metrics to Monitor
- OAuth success/failure rates
- Token refresh frequency
- User creation/linking rates
- Error rates by endpoint
- Response times

### Regular Maintenance
- Rotate secrets regularly
- Update dependencies
- Review access logs
- Monitor for suspicious activity
- Update OAuth scopes as needed

This implementation provides a production-ready, secure Google OAuth 2.0 solution that follows current best practices and security standards.
