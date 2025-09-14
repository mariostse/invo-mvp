const express = require('express');
const { body, validationResult } = require('express-validator');
const passport = require('passport');
const { CompanyProfile } = require('../models');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

const router = express.Router();

// NOTE: Auth temporarily disabled for live preview
// const authenticateToken = passport.authenticate('jwt', { session: false });
const authenticateToken = (req, res, next) => {
  // For now, use a default userId (1) since auth is disabled
  req.user = { id: 1 };
  next();
};

// Configure multer for logo uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/logos');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `logo-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml'];
    if (allowedTypes.includes(file.mimetype)) {
      return cb(null, true);
    } else {
      cb(new Error('Only PNG, JPG, and SVG files are allowed'));
    }
  }
});

// Get company profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    let companyProfile = await CompanyProfile.findOne({
      where: { userId }
    });

    // If no company profile exists, create a default one
    if (!companyProfile) {
      companyProfile = await CompanyProfile.create({
        userId,
        name: 'Your Company Name',
        email: 'contact@yourcompany.com',
        phone: '+1 (555) 123-4567',
        website: 'https://yourcompany.com',
        addressLine1: '123 Business Street',
        addressLine2: 'Suite 100',
        city: 'Business City',
        state: 'BC',
        postalCode: '12345',
        country: 'United States',
        logoUrl: '/uploads/logos/invo-default-logo.png',
        primaryColor: '#3B82F6',
        secondaryColor: '#6B7280',
        fontFamily: 'Inter',
        defaultCurrency: 'USD',
        defaultPaymentTerms: 30,
        invoiceNumberFormat: 'INV-{YYYY}-{NNNN}',
        nextInvoiceNumber: 1
      });
    }

    res.json({ data: companyProfile });
  } catch (error) {
    console.error('Error fetching company profile:', error);
    res.status(500).json({
      error: 'Failed to fetch company profile'
    });
  }
});

// Update company profile
router.put('/profile', 
  authenticateToken,
  [
    body('name').optional().trim().notEmpty().withMessage('Company name cannot be empty'),
    body('email').optional().isEmail().withMessage('Valid email is required'),
    body('phone').optional().trim(),
    body('website').optional().custom(value => {
      // Allow empty website
      if (!value || value.trim() === '') {
        return true;
      }
      // If not empty, must be a valid URL
      if (!/^https?:\/\//i.test(value)) {
        value = 'https://' + value;
      }
      return true;
    }),
    body('taxNumber').optional().trim(),
    body('addressLine1').optional().trim().notEmpty().withMessage('Address line 1 cannot be empty'),
    body('addressLine2').optional().trim(),
    body('city').optional().trim().notEmpty().withMessage('City cannot be empty'),
    body('state').optional().trim().notEmpty().withMessage('State cannot be empty'),
    body('postalCode').optional().trim().notEmpty().withMessage('Postal code cannot be empty'),
    body('country').optional().trim().notEmpty().withMessage('Country cannot be empty'),
    body('primaryColor').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Valid hex color is required'),
    body('secondaryColor').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Valid hex color is required'),
    body('fontFamily').optional().isIn(['Inter', 'Roboto', 'Open Sans', 'Playfair Display']).withMessage('Invalid font family'),
    body('defaultCurrency').optional().trim().notEmpty().withMessage('Default currency cannot be empty'),
    body('defaultPaymentTerms').optional().isInt({ min: 1 }).withMessage('Payment terms must be a positive integer')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.error('Company profile validation errors:', errors.array());
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const userId = req.user.id;
      const updateData = req.body;

      let companyProfile = await CompanyProfile.findOne({
        where: { userId }
      });

      if (!companyProfile) {
        // Create new company profile
        companyProfile = await CompanyProfile.create({
          userId,
          ...updateData
        });
      } else {
        // Update existing company profile
        await companyProfile.update(updateData);
      }

      res.json({ data: companyProfile });
    } catch (error) {
      console.error('Error updating company profile:', error);
      res.status(500).json({
        error: 'Failed to update company profile'
      });
    }
  }
);

// Upload company logo
router.post('/logo', authenticateToken, upload.single('logo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No logo file provided' });
    }

    const logoUrl = `/uploads/logos/${req.file.filename}`;

    // Update company profile with new logo
    const companyProfile = await CompanyProfile.findOne({
      where: { userId: req.user.id }
    });

    if (companyProfile) {
      // Delete old logo if exists
      if (companyProfile.logoUrl) {
        const oldLogoPath = path.join(__dirname, '..', companyProfile.logoUrl);
        try {
          await fs.unlink(oldLogoPath);
        } catch (error) {
          console.warn('Could not delete old logo:', error);
        }
      }

      // Only update the logoUrl field without triggering validation for other fields
      await companyProfile.update(
        { logoUrl },
        { 
          fields: ['logoUrl'],
          validate: false
        }
      );
    }

    res.json({ logoUrl });
  } catch (error) {
    console.error('Error uploading logo:', error);
    res.status(500).json({ error: 'Failed to upload logo' });
  }
});

// Delete company logo
router.delete('/logo', authenticateToken, async (req, res) => {
  try {
    const companyProfile = await CompanyProfile.findOne({
      where: { userId: req.user.id }
    });

    if (companyProfile && companyProfile.logoUrl) {
      // Delete logo file
      const logoPath = path.join(__dirname, '..', companyProfile.logoUrl);
      try {
        await fs.unlink(logoPath);
      } catch (error) {
        console.warn('Could not delete logo file:', error);
      }

      // Update profile
      await companyProfile.update(
        { logoUrl: null },
        { 
          fields: ['logoUrl'],
          validate: false
        }
      );
    }

    res.json({ message: 'Logo deleted successfully' });
  } catch (error) {
    console.error('Error deleting logo:', error);
    res.status(500).json({ error: 'Failed to delete logo' });
  }
});

// Set default invo logo for existing company profile
router.post('/set-default-logo', authenticateToken, async (req, res) => {
  try {
    const companyProfile = await CompanyProfile.findOne({
      where: { userId: req.user.id }
    });

    if (companyProfile) {
      await companyProfile.update(
        { logoUrl: '/uploads/logos/invo-default-logo.png' },
        { 
          fields: ['logoUrl'],
          validate: false
        }
      );
      res.json({ message: 'Default logo set successfully', logoUrl: '/uploads/logos/invo-default-logo.png' });
    } else {
      res.status(404).json({ error: 'Company profile not found' });
    }
  } catch (error) {
    console.error('Error setting default logo:', error);
    res.status(500).json({ error: 'Failed to set default logo' });
  }
});

module.exports = router;
