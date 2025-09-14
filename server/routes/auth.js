const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const passport = require('passport');
const rateLimit = require('express-rate-limit');
const { User } = require('../models');
const emailService = require('../services/emailService');

const router = express.Router();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per window
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// CSRF protection for OAuth
const generateCSRFState = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Helper function to generate JWT token with refresh token support
const generateToken = (userId, expiresIn = '24h') => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn }
  );
};

// Helper function to generate random token
const generateRandomToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Register endpoint
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const { email, password, firstName, lastName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Generate verification token
    const verificationToken = generateRandomToken();

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      verificationToken
    });

    // Send verification email
    const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
    await emailService.sendEmailVerification(email, verificationToken, verificationUrl);

    // Generate JWT token
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'User created successfully. Please check your email to verify your account.',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
        emailVerified: false
      },
      token
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login endpoint using Passport local strategy
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed',
      details: errors.array() 
    });
  }

  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) {
      return res.status(500).json({ error: 'Internal server error' });
    }
    
    if (!user) {
      return res.status(401).json({ error: info.message || 'Invalid credentials' });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      user,
      token
    });
  })(req, res, next);
});

// Logout endpoint
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Error during logout' });
    }
    res.json({ message: 'Logout successful' });
  });
});

// Forgot password endpoint
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const { email } = req.body;

    // Check if user exists
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({ message: 'If an account with that email exists, a password reset link has been sent.' });
    }

    // Generate reset token
    const resetToken = generateRandomToken();
    const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Save reset token to database
    await user.update({
      resetToken,
      resetTokenExpires
    });

    // Send password reset email
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    await emailService.sendPasswordResetEmail(email, resetToken, resetUrl);

    res.json({ message: 'If an account with that email exists, a password reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset password endpoint
router.post('/reset-password', [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const { token, password } = req.body;

    // Find user with valid reset token
    const user = await User.findOne({
      where: {
        resetToken: token,
        resetTokenExpires: { [require('sequelize').Op.gt]: new Date() }
      }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password and clear reset token
    await user.update({
      password: hashedPassword,
      resetToken: null,
      resetTokenExpires: null
    });

    res.json({ message: 'Password reset successful. You can now login with your new password.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Verify email endpoint
router.post('/verify-email', [
  body('token').notEmpty().withMessage('Verification token is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const { token } = req.body;

    // Find user with verification token
    const user = await User.findOne({
      where: { verificationToken: token }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid verification token' });
    }

    // Mark email as verified
    await user.update({
      emailVerified: true,
      verificationToken: null
    });

    res.json({ message: 'Email verified successfully. You can now login to your account.' });
  } catch (err) {
    console.error('Email verification error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Resend verification email
router.post('/resend-verification', [
  body('email').isEmail().normalizeEmail()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const { email } = req.body;

    // Check if user exists and needs verification
    const user = await User.findOne({
      where: { 
        email,
        emailVerified: false
      }
    });

    if (!user) {
      return res.status(400).json({ error: 'User not found or already verified' });
    }

    // Generate new verification token
    const verificationToken = generateRandomToken();
    
    await user.update({
      verificationToken
    });

    // Send verification email
    const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
    await emailService.sendEmailVerification(email, verificationToken, verificationUrl);

    res.json({ message: 'Verification email sent successfully.' });
  } catch (err) {
    console.error('Resend verification error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Google OAuth routes with enhanced security
router.get('/google', authLimiter, (req, res, next) => {
  // Check if Google OAuth is configured
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    // Mock Google OAuth for development
    const mockUser = {
      id: 'mock-google-id-123',
      emails: [{ value: 'test@example.com' }],
      displayName: 'Test User',
      photos: [{ value: 'https://via.placeholder.com/150' }]
    };
    
    // Simulate Google OAuth callback
    req.user = mockUser;
    return next();
  }
  
  // Generate CSRF state for production
  const state = generateCSRFState();
  req.session = req.session || {};
  req.session.oauthState = state;
  
  // Real Google OAuth with CSRF protection
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    state: state
  })(req, res, next);
});

router.get('/google/callback', authLimiter, async (req, res) => {
  try {
    let user = req.user;
    
    // If no user from passport (mock mode), create mock user
    if (!user && !process.env.GOOGLE_CLIENT_ID) {
      user = {
        id: 'mock-google-id-123',
        emails: [{ value: 'test@example.com' }],
        displayName: 'Test User',
        photos: [{ value: 'https://via.placeholder.com/150' }]
      };
    }
    
    // If we have a mock user, process it directly
    if (user && user.id === 'mock-google-id-123') {
      const { id: googleId, emails, displayName, photos } = user;
      const email = emails[0].value;
      const name = displayName;
      const picture = photos[0]?.value;

      // Check if user already exists with this Google ID
      let existingUser = await User.findOne({ where: { googleId } });
      
      if (existingUser) {
        // Update last login
        await existingUser.update({ lastLoginAt: new Date() });
        user = existingUser;
      } else {
        // Check if user exists with this email
        existingUser = await User.findOne({ where: { email } });
        
        if (existingUser) {
          // Link Google account to existing user
          await existingUser.update({
            googleId,
            googleEmail: email,
            googleName: name,
            googlePicture: picture,
            emailVerified: true,
            lastLoginAt: new Date()
          });
          user = existingUser;
        } else {
          // Create new user with Google account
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
            emailVerified: true,
            password: '', // No password needed for Google OAuth users
            lastLoginAt: new Date()
          });
        }
      }
    }
    
    // Generate JWT tokens
    const accessToken = generateToken(user.id, '24h');
    const refreshToken = generateToken(user.id, '7d');
    
    // Store refresh token in database
    await user.update({ refreshToken });

    // Set secure cookies for production
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    };
    
    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Return user data and token
    res.json({
      message: 'Google login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        emailVerified: user.emailVerified,
        googleId: user.googleId,
        googleEmail: user.googleEmail,
        googleName: user.googleName,
        googlePicture: user.googlePicture,
        createdAt: user.createdAt
      },
      token: accessToken,
      refreshToken: refreshToken
    });
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    res.status(500).json({ error: 'Internal server error' });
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
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findByPk(decoded.userId);
    
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }
    
    // Generate new access token
    const newAccessToken = generateToken(user.id, '24h');
    
    // Set secure cookie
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

// Validate token endpoint (used by client to check if token is still valid)
router.get('/validate', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Token is valid',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        emailVerified: user.emailVerified,
        googleId: user.googleId,
        googleEmail: user.googleEmail,
        googleName: user.googleName,
        googlePicture: user.googlePicture,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error('Token validation error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
