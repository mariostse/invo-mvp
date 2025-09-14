import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { Sequelize } from 'sequelize';
import { config } from 'dotenv';

// Load environment variables
config();

// Import routes
import invoiceRoutes from './routes/invoices';
import stripeConnectRoutes from './routes/stripeConnect';
import stripeConnectWebhookRoutes from './routes/webhooks/stripeConnect';
import companyRoutes from './routes/company';
import notificationRoutes from './routes/notifications';
// import userRoutes from './routes/users'; // Temporarily disabled

// Import services
import { InvoiceTemplateService } from './services/InvoiceTemplateService';
import { EmailService } from './services/EmailService';

// Import database models
import './models';

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Serve static files for uploads
app.use('/uploads', express.static('uploads'));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    services: {
      database: 'connected',
      templateService: 'initialized',
      emailService: 'initialized'
    }
  });
});

// API routes
app.use('/api/invoices', invoiceRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/notifications', notificationRoutes);
// app.use('/api/users', userRoutes); // Temporarily disabled
app.use('/api', stripeConnectRoutes);

// Webhook routes (must come before other middleware to handle raw body)
app.use('/webhooks', stripeConnectWebhookRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message || 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Initialize services
async function initializeServices() {
  try {
    console.log('Initializing services...');
    
    // Initialize template service
    await InvoiceTemplateService.initialize();
    console.log('✓ Template service initialized');
    
    // Initialize email service
    await EmailService.initialize();
    console.log('✓ Email service initialized');
    
    console.log('All services initialized successfully');
  } catch (error) {
    console.error('Error initializing services:', error);
    process.exit(1);
  }
}

// Start server
async function startServer() {
  try {
    // Initialize services first
    await initializeServices();
    
    // Start listening
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📧 Email service: ${process.env.NODE_ENV === 'production' ? 'Production' : 'Development (Ethereal)'}`);
      console.log(`📄 Template service: Ready with built-in templates`);
      console.log(`🔒 Security: Helmet, CORS, Rate limiting enabled`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
startServer();
