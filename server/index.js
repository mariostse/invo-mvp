const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
require('dotenv').config();

const sequelize = require('./config/sequelize');
const passport = require('./config/passport');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const customerRoutes = require('./routes/customers');
const invoiceRoutes = require('./routes/invoices');
const emailRoutes = require('./routes/email');
const paymentRoutes = require('./routes/payments');
const reportRoutes = require('./routes/reports');
const companyRoutes = require('./routes/company');
// const templateRoutes = require('./routes/templates'); // TypeScript file - not available in JS server
const { initializeReminderSchedules } = require('./services/reminderService');
// Email service import (robust across TS/JS)
let EmailService;
try {
  // Prefer TS service if compiled/run via ts-node
  EmailService = require('./services/EmailService').EmailService;
  console.log('✅ Using TypeScript EmailService');
} catch (e1) {
  try {
    // Fallback to JS email service (functions)
    EmailService = require('./services/emailService');
    console.log('✅ Using JavaScript emailService');
  } catch (e2) {
    console.warn('⚠️  Email service not available, continuing without email initialization');
    EmailService = null;
  }
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('combined'));
// Accept both JSON and urlencoded payloads from the client
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Serve static files for uploads
app.use('/uploads', express.static('uploads'));

// Session configuration with safe fallback to MemoryStore
let sessionStore;
try {
  const hasDbEnv = process.env.DB_USER && process.env.DB_PASSWORD && process.env.DB_HOST && process.env.DB_PORT && process.env.DB_NAME;
  if (!hasDbEnv) {
    throw new Error('Missing DB env vars for session store');
  }
  sessionStore = new pgSession({
    conObject: {
      connectionString: `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    },
    tableName: 'sessions'
  });
  console.log('✅ Using PostgreSQL-backed session store');
} catch (e) {
  console.warn('⚠️  Falling back to in-memory session store:', e.message);
  const MemoryStore = session.MemoryStore;
  sessionStore = new MemoryStore();
}

app.use(session({
  store: sessionStore,
  secret: process.env.SESSION_SECRET || 'your-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Database connection test
sequelize.authenticate()
  .then(() => {
    console.log('✅ Connected to PostgreSQL database');
  })
  .catch((err) => {
    console.error('❌ Database connection failed:', err);
    console.log('⚠️  Server will continue running without database connection');
    // process.exit(1); // Commented out to allow server to run without DB
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/company', companyRoutes);
// app.use('/api/templates', templateRoutes); // TypeScript routes not available

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    authenticated: req.isAuthenticated()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  try {
    // Initialize email service if available
    if (EmailService && typeof EmailService.initialize === 'function') {
      await EmailService.initialize();
      console.log('✅ Email service initialized successfully');
    } else {
      console.log('ℹ️  Email service initialization skipped');
    }
    
    // Initialize reminder schedules after server starts
    initializeReminderSchedules();
  } catch (error) {
    console.error('❌ Failed to initialize services:', error);
  }
});
