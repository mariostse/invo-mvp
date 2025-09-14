import express from 'express';
import { auth } from '../middleware/auth';
import CompanyProfile from '../models/CompanyProfile';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';

const router = express.Router();

// Configure multer for logo uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/logos');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error as Error, uploadDir);
    }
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
    const allowedTypes = /jpeg|jpg|png|svg/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PNG, JPG, and SVG files are allowed'));
    }
  }
});

// Get company profile
router.get('/profile', auth, async (req, res) => {
  try {
    const companyProfile = await CompanyProfile.findOne({
      where: { userId: req.user.id }
    });

    if (!companyProfile) {
      // Create default profile if none exists
      const defaultProfile = await CompanyProfile.create({
        userId: req.user.id,
        name: 'Your Company Name',
        email: req.user.email || 'company@example.com',
        addressLine1: '123 Business Street',
        city: 'City',
        state: 'State',
        postalCode: '12345',
        country: 'United States',
        primaryColor: '#3B82F6',
        secondaryColor: '#6B7280',
        fontFamily: 'Inter',
        defaultCurrency: 'USD',
        defaultPaymentTerms: 30,
        invoiceNumberFormat: 'INV-{YYYY}-{NNNN}',
        nextInvoiceNumber: 1
      });

      return res.json(defaultProfile);
    }

    res.json(companyProfile);
  } catch (error) {
    console.error('Error fetching company profile:', error);
    res.status(500).json({ error: 'Failed to fetch company profile' });
  }
});

// Update company profile
router.put('/profile', auth, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      website,
      taxNumber,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      primaryColor,
      secondaryColor,
      fontFamily,
      defaultCurrency,
      defaultPaymentTerms,
      invoiceNumberFormat
    } = req.body;

    // Validate required fields
    if (!name || !email || !addressLine1 || !city || !state || !postalCode || !country) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate color format
    const colorRegex = /^#[0-9A-F]{6}$/i;
    if (primaryColor && !colorRegex.test(primaryColor)) {
      return res.status(400).json({ error: 'Invalid primary color format' });
    }
    if (secondaryColor && !colorRegex.test(secondaryColor)) {
      return res.status(400).json({ error: 'Invalid secondary color format' });
    }

    // Validate font family
    const validFonts = ['Inter', 'Roboto', 'Open Sans', 'Playfair Display'];
    if (fontFamily && !validFonts.includes(fontFamily)) {
      return res.status(400).json({ error: 'Invalid font family' });
    }

    let companyProfile = await CompanyProfile.findOne({
      where: { userId: req.user.id }
    });

    if (companyProfile) {
      // Update existing profile
      await companyProfile.update({
        name,
        email,
        phone,
        website,
        taxNumber,
        addressLine1,
        addressLine2,
        city,
        state,
        postalCode,
        country,
        primaryColor,
        secondaryColor,
        fontFamily,
        defaultCurrency,
        defaultPaymentTerms,
        invoiceNumberFormat
      });
    } else {
      // Create new profile
      companyProfile = await CompanyProfile.create({
        userId: req.user.id,
        name,
        email,
        phone,
        website,
        taxNumber,
        addressLine1,
        addressLine2,
        city,
        state,
        postalCode,
        country,
        primaryColor,
        secondaryColor,
        fontFamily,
        defaultCurrency,
        defaultPaymentTerms,
        invoiceNumberFormat,
        nextInvoiceNumber: 1
      });
    }

    res.json(companyProfile);
  } catch (error) {
    console.error('Error updating company profile:', error);
    res.status(500).json({ error: 'Failed to update company profile' });
  }
});

// Upload company logo
router.post('/logo', auth, upload.single('logo'), async (req, res) => {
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

      await companyProfile.update({ logoUrl });
    }

    res.json({ logoUrl });
  } catch (error) {
    console.error('Error uploading logo:', error);
    res.status(500).json({ error: 'Failed to upload logo' });
  }
});

// Delete company logo
router.delete('/logo', auth, async (req, res) => {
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
      await companyProfile.update({ logoUrl: null });
    }

    res.json({ message: 'Logo deleted successfully' });
  } catch (error) {
    console.error('Error deleting logo:', error);
    res.status(500).json({ error: 'Failed to delete logo' });
  }
});

export default router;
