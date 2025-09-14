import express from 'express';
import { auth } from '../middleware/auth';
import { TemplateCustomizationService } from '../services/TemplateCustomizationService';
import { InvoiceTemplateService } from '../services/InvoiceTemplateService';
import InvoiceTemplate from '../models/InvoiceTemplate';
import { SaveCustomTemplateRequest } from '../types/template';

const router = express.Router();

// Get all available templates
router.get('/', auth, async (req, res) => {
  try {
    const templates = await InvoiceTemplateService.getAllTemplates();
    res.json(templates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

// Get template customization options
router.get('/customization/:templateId', auth, async (req, res) => {
  try {
    const { templateId } = req.params;
    const customization = TemplateCustomizationService.getCustomizationOptions(templateId);
    res.json(customization);
  } catch (error) {
    console.error('Error fetching customization options:', error);
    res.status(500).json({ error: 'Failed to fetch customization options' });
  }
});

// Apply customization and preview
router.post('/customize', auth, async (req, res) => {
  try {
    const { templateId, customization } = req.body;

    if (!templateId || !customization) {
      return res.status(400).json({ error: 'Template ID and customization are required' });
    }

    // Get template
    const template = await InvoiceTemplateService.getTemplateById(templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Apply customization
    const result = await TemplateCustomizationService.applyCustomization(
      template.htmlTemplate,
      template.cssStyles,
      customization
    );

    res.json(result);
  } catch (error) {
    console.error('Error applying customization:', error);
    res.status(500).json({ error: 'Failed to apply customization' });
  }
});

// Save custom template
router.post('/save-custom', auth, async (req, res) => {
  try {
    const request: SaveCustomTemplateRequest = req.body;
    const { baseTemplateId, name, description, customization } = request;

    if (!baseTemplateId || !name || !description || !customization) {
      return res.status(400).json({ 
        error: 'Base template ID, name, description, and customization are required' 
      });
    }

    // Validate template name uniqueness
    const existingTemplate = await InvoiceTemplate.findOne({
      where: { 
        userId: req.user.id,
        name: name 
      }
    });

    if (existingTemplate) {
      return res.status(400).json({ error: 'Template name already exists' });
    }

    // Save custom template
    const customTemplate = await TemplateCustomizationService.saveCustomTemplate(
      req.user.id,
      request
    );

    res.json(customTemplate);
  } catch (error) {
    console.error('Error saving custom template:', error);
    res.status(500).json({ error: 'Failed to save custom template' });
  }
});

// Get user's custom templates
router.get('/custom', auth, async (req, res) => {
  try {
    const customTemplates = await InvoiceTemplate.findAll({
      where: { 
        userId: req.user.id,
        category: 'custom'
      },
      order: [['createdAt', 'DESC']]
    });

    res.json(customTemplates);
  } catch (error) {
    console.error('Error fetching custom templates:', error);
    res.status(500).json({ error: 'Failed to fetch custom templates' });
  }
});

// Delete custom template
router.delete('/custom/:templateId', auth, async (req, res) => {
  try {
    const { templateId } = req.params;

    const template = await InvoiceTemplate.findOne({
      where: { 
        id: templateId,
        userId: req.user.id,
        category: 'custom'
      }
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    await template.destroy();
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
});

// Set default template
router.put('/default/:templateId', auth, async (req, res) => {
  try {
    const { templateId } = req.params;

    // Reset all templates to non-default
    await InvoiceTemplate.update(
      { isDefault: false },
      { where: { userId: req.user.id } }
    );

    // Set selected template as default
    const template = await InvoiceTemplate.findOne({
      where: { 
        id: templateId,
        userId: req.user.id
      }
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    await template.update({ isDefault: true });
    res.json(template);
  } catch (error) {
    console.error('Error setting default template:', error);
    res.status(500).json({ error: 'Failed to set default template' });
  }
});

// Get template preview data
router.post('/preview', auth, async (req, res) => {
  try {
    const { templateId, customization, invoiceId } = req.body;

    if (!templateId || !customization) {
      return res.status(400).json({ error: 'Template ID and customization are required' });
    }

    // Get template
    const template = await InvoiceTemplateService.getTemplateById(templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Get sample invoice data for preview
    let sampleData = {};
    if (invoiceId) {
      // Use actual invoice data if provided
      sampleData = await InvoiceTemplateService.getInvoiceDataForPreview(invoiceId);
    } else {
      // Use sample data
      sampleData = InvoiceTemplateService.getSampleInvoiceData();
    }

    // Apply customization
    const result = await TemplateCustomizationService.applyCustomization(
      template.htmlTemplate,
      template.cssStyles,
      customization
    );

    res.json({
      html: result.html,
      css: result.css,
      previewImage: result.previewImage ? 
        `data:image/png;base64,${result.previewImage.toString('base64')}` : 
        undefined
    });
  } catch (error) {
    console.error('Error generating preview:', error);
    res.status(500).json({ error: 'Failed to generate preview' });
  }
});

export default router;
