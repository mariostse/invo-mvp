const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { ExtractJwt } = require('passport-jwt');
const bcrypt = require('bcryptjs');
const { User } = require('../models');

// Local Strategy for username/password authentication
passport.use(new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password'
}, async (email, password, done) => {
  try {
    // Check if database is available
    let user;
    try {
      // Find user by email
      user = await User.findOne({ where: { email } });
    } catch (dbError) {
      console.log('⚠️  Database not available, using mock authentication');
      
      // Mock authentication for development
      if (email === 'admin@invo.com' && password === 'password123') {
        const mockUser = {
          id: 1,
          email: 'admin@invo.com',
          firstName: 'Admin',
          lastName: 'User',
          emailVerified: true,
          role: 'admin',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        return done(null, mockUser);
      } else {
        return done(null, false, { message: 'Invalid credentials' });
      }
    }
    
    if (!user) {
      return done(null, false, { message: 'Invalid credentials' });
    }

    // Check if password is correct
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return done(null, false, { message: 'Invalid credentials' });
    }

    // Check if email is verified
    if (!user.emailVerified) {
      return done(null, false, { message: 'Please verify your email before logging in' });
    }

    // Return user object (without password)
    const userWithoutPassword = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    return done(null, userWithoutPassword);
  } catch (error) {
    return done(error);
  }
}));

// JWT Strategy for token-based authentication
passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET || 'your-secret-key'
}, async (payload, done) => {
  try {
    // Check if database is available
    let user;
    try {
      // Find user by ID from JWT payload
      user = await User.findByPk(payload.userId);
    } catch (dbError) {
      console.log('⚠️  Database not available, using mock JWT authentication');
      
      // Mock user for development
      if (payload.userId === 1) {
        const mockUser = {
          id: 1,
          email: 'admin@invo.com',
          firstName: 'Admin',
          lastName: 'User',
          emailVerified: true,
          role: 'admin',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        return done(null, mockUser);
      } else {
        return done(null, false);
      }
    }
    
    if (!user) {
      return done(null, false);
    }

    // Return user object (without password)
    const userWithoutPassword = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    return done(null, userWithoutPassword);
  } catch (error) {
    return done(error);
  }
}));

// Google OAuth Strategy (only if credentials are configured)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
  try {
    // Extract user information from Google profile
    const { id: googleId, emails, displayName, photos } = profile;
    const email = emails[0].value;
    const name = displayName;
    const picture = photos[0]?.value;

    // Check if user already exists with this Google ID
    let user = await User.findOne({ where: { googleId } });
    
    if (user) {
      // Update last login
      await user.update({ lastLoginAt: new Date() });
      return done(null, user);
    }

    // Check if user exists with this email
    user = await User.findOne({ where: { email } });
    
    if (user) {
      // Link Google account to existing user
      await user.update({
        googleId,
        googleEmail: email,
        googleName: name,
        googlePicture: picture,
        emailVerified: true, // Google emails are pre-verified
        lastLoginAt: new Date()
      });
      return done(null, user);
    }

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
      emailVerified: true, // Google emails are pre-verified
      password: '', // No password needed for Google OAuth users
      lastLoginAt: new Date()
    });

    return done(null, user);
  } catch (error) {
    return done(error);
  }
}));
} else {
  console.log('⚠️  Google OAuth not configured - using mock mode');
}

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findByPk(id);
    
    if (!user) {
      return done(null, false);
    }

    const userWithoutPassword = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    done(null, userWithoutPassword);
  } catch (error) {
    done(error);
  }
});

module.exports = passport;
