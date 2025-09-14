import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab,
  useTheme,
  Alert,
  Snackbar
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { EmailTemplate, EmailTemplateData, TemplateVariable } from '../types/email';
import EmailTemplateEditor from '../components/email/EmailTemplateEditor';
import TemplateLibrary from '../components/email/TemplateLibrary';
import EmailPreview from '../components/email/EmailPreview';

// Mock data for development
const mockTemplates: EmailTemplate[] = [
  {
    id: 1,
    name: 'Professional Invoice Template',
    type: 'invoice',
    subject: 'Invoice #{invoice.number} from {company.name}',
    htmlBody: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Invoice {invoice.number}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
          .header { background: #4F46E5; color: white; padding: 30px 20px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; font-weight: 300; }
          .content { padding: 40px 20px; background: #f8f9fa; }
          .invoice-box { background: white; border-radius: 12px; padding: 30px; margin: 20px 0; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .amount { font-size: 24px; font-weight: bold; color: #4F46E5; }
          .button { display: inline-block; background: #4F46E5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: 500; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Invoice {invoice.number}</h1>
          </div>
          <div class="content">
            <div class="invoice-box">
              <h2>Hello {customer.name},</h2>
              <p>Thank you for your business. Please find attached invoice {invoice.number} for {formatCurrency(invoice.totalAmount, invoice.currency)}.</p>
              <p><strong>Amount Due:</strong> <span class="amount">{formatCurrency(invoice.amountDue, invoice.currency)}</span></p>
              <p><strong>Due Date:</strong> {invoice.dueDate}</p>
              <div style="text-align: center;">
                <a href="{invoice.paymentLink}" class="button">Pay Invoice Now</a>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
    textBody: `
      Invoice {invoice.number} from {company.name}
      
      Hello {customer.name},
      
      Thank you for your business. Please find attached invoice {invoice.number} for {formatCurrency(invoice.totalAmount, invoice.currency)}.
      
      Amount Due: {formatCurrency(invoice.amountDue, invoice.currency)}
      Due Date: {invoice.dueDate}
      
      Payment Link: {invoice.paymentLink}
      
      Best regards,
      {company.name}
    `,
    availableVariables: ['invoice.number', 'invoice.totalAmount', 'invoice.amountDue', 'invoice.dueDate', 'customer.name', 'company.name', 'invoice.paymentLink'],
    isDefault: true,
    isActive: true,
    userId: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 2,
    name: 'Payment Reminder Template',
    type: 'reminder',
    subject: 'Payment Reminder - Invoice {invoice.number}',
    htmlBody: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Payment Reminder</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
          .header { background: #DC2626; color: white; padding: 30px 20px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; font-weight: 500; }
          .content { padding: 40px 20px; background: #fef2f2; }
          .reminder-box { background: white; border-radius: 12px; padding: 30px; margin: 20px 0; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .amount { font-size: 24px; font-weight: bold; color: #DC2626; }
          .button { display: inline-block; background: #DC2626; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: 500; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Payment Reminder</h1>
          </div>
          <div class="content">
            <div class="reminder-box">
              <h2>Dear {customer.name},</h2>
              <p>This is a friendly reminder that invoice {invoice.number} for {formatCurrency(invoice.totalAmount, invoice.currency)} is now overdue.</p>
              <p><strong>Amount Due:</strong> <span class="amount">{formatCurrency(invoice.amountDue, invoice.currency)}</span></p>
              <p><strong>Due Date:</strong> {invoice.dueDate}</p>
              <div style="text-align: center;">
                <a href="{invoice.paymentLink}" class="button">Pay Invoice Now</a>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
    textBody: `
      Payment Reminder - Invoice {invoice.number}
      
      Dear {customer.name},
      
      This is a friendly reminder that invoice {invoice.number} for {formatCurrency(invoice.totalAmount, invoice.currency)} is now overdue.
      
      Amount Due: {formatCurrency(invoice.amountDue, invoice.currency)}
      Due Date: {invoice.dueDate}
      
      Payment Link: {invoice.paymentLink}
      
      Best regards,
      {company.name}
    `,
    availableVariables: ['invoice.number', 'invoice.totalAmount', 'invoice.amountDue', 'invoice.dueDate', 'customer.name', 'company.name', 'invoice.paymentLink'],
    isDefault: false,
    isActive: true,
    userId: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const availableVariables: TemplateVariable[] = [
  // Customer variables
  { key: 'customer.name', description: 'Customer full name', category: 'customer' },
  { key: 'customer.company', description: 'Customer company name', category: 'customer' },
  { key: 'customer.email', description: 'Customer email address', category: 'customer' },
  { key: 'customer.phone', description: 'Customer phone number', category: 'customer' },
  { key: 'customer.address', description: 'Customer full address', category: 'customer' },
  
  // Invoice variables
  { key: 'invoice.number', description: 'Invoice number', category: 'invoice' },
  { key: 'invoice.date', description: 'Invoice issue date', category: 'invoice' },
  { key: 'invoice.dueDate', description: 'Invoice due date', category: 'invoice' },
  { key: 'invoice.total', description: 'Invoice total amount', category: 'invoice' },
  { key: 'invoice.amountDue', description: 'Amount currently due', category: 'invoice' },
  { key: 'invoice.currency', description: 'Invoice currency', category: 'invoice' },
  { key: 'invoice.notes', description: 'Invoice notes or terms', category: 'invoice' },
  
  // Company variables
  { key: 'company.name', description: 'Your company name', category: 'company' },
  { key: 'company.email', description: 'Your company email', category: 'company' },
  { key: 'company.phone', description: 'Your company phone', category: 'company' },
  { key: 'company.website', description: 'Your company website', category: 'company' },
  { key: 'company.address', description: 'Your company address', category: 'company' },
  { key: 'company.logo', description: 'Your company logo URL', category: 'company' },
  { key: 'company.primaryColor', description: 'Your company primary color', category: 'company' },
  
  // System variables
  { key: 'paymentLink', description: 'Direct payment link', category: 'system' },
  { key: 'invoiceLink', description: 'Invoice viewing link', category: 'system' },
  { key: 'unsubscribeLink', description: 'Unsubscribe link', category: 'system' },
  { key: 'currentDate', description: 'Current date', category: 'system' },
  { key: 'currentYear', description: 'Current year', category: 'system' }
];

const EmailTemplateManagement: React.FC = () => {
  const theme = useTheme();
  const [templates, setTemplates] = useState<EmailTemplate[]>(mockTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editorMode, setEditorMode] = useState<'create' | 'edit'>('create');
  const [previewData, setPreviewData] = useState<any>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  const getErrorMessage = (error: unknown): string =>
    error instanceof Error ? error.message : String(error);

  // Handle template creation
  const handleCreateTemplate = () => {
    const newTemplate: EmailTemplate = {
      id: Date.now(), // Temporary ID for new templates
      name: '',
      type: 'invoice',
      subject: '',
      htmlBody: '',
      textBody: '',
      availableVariables: [],
      isDefault: false,
      isActive: true,
      userId: 1, // TODO: Get from auth context
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setSelectedTemplate(newTemplate);
    setEditorMode('create');
    setShowEditor(true);
  };

  // Handle template editing
  const handleEditTemplate = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setEditorMode('edit');
    setShowEditor(true);
  };

  // Handle template save
  const handleSaveTemplate = async (templateData: EmailTemplateData) => {
    try {
      if (editorMode === 'create') {
        // Create new template
        const newTemplate: EmailTemplate = {
          ...templateData,
          id: Date.now(),
          userId: 1, // TODO: Get from auth context
          createdAt: new Date(),
          updatedAt: new Date(),
          isDefault: false,
          isActive: true
        };
        
        setTemplates(prev => [...prev, newTemplate]);
        setSnackbar({
          open: true,
          message: 'Template created successfully!',
          severity: 'success'
        });
      } else {
        // Update existing template
        const updatedTemplate: EmailTemplate = {
          ...selectedTemplate!,
          ...templateData,
          updatedAt: new Date()
        };
        
        setTemplates(prev => prev.map(t => t.id === updatedTemplate.id ? updatedTemplate : t));
        setSnackbar({
          open: true,
          message: 'Template updated successfully!',
          severity: 'success'
        });
      }
      
      setShowEditor(false);
      setSelectedTemplate(null);
    } catch (error: unknown) {
      setSnackbar({
        open: true,
        message: `Failed to save template: ${getErrorMessage(error)}`,
        severity: 'error'
      });
    }
  };

  // Handle template preview
  const handlePreviewTemplate = (templateData: EmailTemplateData, previewData: any) => {
    setPreviewData({ template: templateData, data: previewData });
    setShowPreview(true);
  };

  // Handle template deletion
  const handleDeleteTemplate = async (templateId: number) => {
    try {
      setTemplates(prev => prev.filter(t => t.id !== templateId));
      setSnackbar({
        open: true,
        message: 'Template deleted successfully!',
        severity: 'success'
      });
    } catch (error: unknown) {
      setSnackbar({
        open: true,
        message: `Failed to delete template: ${getErrorMessage(error)}`,
        severity: 'error'
      });
    }
  };

  // Handle template duplication
  const handleDuplicateTemplate = async (template: EmailTemplate) => {
    try {
      const duplicatedTemplate: EmailTemplate = {
        ...template,
        id: Date.now(),
        name: `${template.name} (Copy)`,
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setTemplates(prev => [...prev, duplicatedTemplate]);
      setSnackbar({
        open: true,
        message: 'Template duplicated successfully!',
        severity: 'success'
      });
    } catch (error: unknown) {
      setSnackbar({
        open: true,
        message: `Failed to duplicate template: ${getErrorMessage(error)}`,
        severity: 'error'
      });
    }
  };

  // Handle template export
  const handleExportTemplate = async (template: EmailTemplate) => {
    try {
      const exportData = {
        name: template.name,
        type: template.type,
        subject: template.subject,
        htmlBody: template.htmlBody,
        textBody: template.textBody,
        availableVariables: template.availableVariables,
        metadata: {
          exportedAt: new Date(),
          version: '1.0',
          system: 'Invoice System'
        }
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${template.name.replace(/\s+/g, '-').toLowerCase()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setSnackbar({
        open: true,
        message: 'Template exported successfully!',
        severity: 'success'
      });
    } catch (error: unknown) {
      setSnackbar({
        open: true,
        message: `Failed to export template: ${getErrorMessage(error)}`,
        severity: 'error'
      });
    }
  };

  // Handle template import
  const handleImportTemplate = async (file: File) => {
    try {
      const text = await file.text();
      const importData = JSON.parse(text);
      
      const newTemplate: EmailTemplate = {
        ...importData,
        id: Date.now(),
        userId: 1, // TODO: Get from auth context
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setTemplates(prev => [...prev, newTemplate]);
      setSnackbar({
        open: true,
        message: 'Template imported successfully!',
        severity: 'success'
      });
    } catch (error: unknown) {
      setSnackbar({
        open: true,
        message: `Failed to import template: ${getErrorMessage(error)}`,
        severity: 'error'
      });
    }
  };

  // Import template from parsed JSON data (used by TemplateLibrary)
  const handleImportTemplateData = async (data: any) => {
    try {
      const newTemplate: EmailTemplate = {
        ...data,
        id: Date.now(),
        userId: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      setTemplates(prev => [...prev, newTemplate]);
      setSnackbar({ open: true, message: 'Template imported successfully!', severity: 'success' });
    } catch (error: unknown) {
      setSnackbar({ open: true, message: `Failed to import template: ${getErrorMessage(error)}` , severity: 'error' });
    }
  };

  // Handle setting default template
  const handleSetDefaultTemplate = async (templateId: number) => {
    try {
      setTemplates(prev => prev.map(t => ({
        ...t,
        isDefault: t.id === templateId
      })));
      
      setSnackbar({
        open: true,
        message: 'Default template updated successfully!',
        severity: 'success'
      });
    } catch (error: unknown) {
      setSnackbar({
        open: true,
        message: `Failed to update default template: ${getErrorMessage(error)}`,
        severity: 'error'
      });
    }
  };

  return (
    <Container maxWidth="xl">
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h3" component="h1" gutterBottom>
            Email Template Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Create, edit, and manage your email templates for invoices, reminders, and more.
          </Typography>
        </Box>
      </Box>

      {/* Template Library */}
      <TemplateLibrary
        templates={templates}
        onTemplateSelect={handleEditTemplate}
        onTemplateCreate={handleCreateTemplate}
        onTemplateDelete={handleDeleteTemplate}
        onTemplateDuplicate={(templateId: number) => {
          const t = templates.find(x => x.id === templateId);
          if (t) { void handleDuplicateTemplate(t); }
        }}
        onTemplateExport={(templateId?: number) => {
          const t = templates.find(x => x.id === templateId);
          if (t) { void handleExportTemplate(t); }
        }}
        onTemplateImport={(templateData: any) => { void handleImportTemplateData(templateData); }}
        onSetDefault={handleSetDefaultTemplate}
      />

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add template"
        onClick={handleCreateTemplate}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: theme.zIndex.fab
        }}
      >
        <AddIcon />
      </Fab>

      {/* Template Editor Dialog */}
      <Dialog
        open={showEditor}
        onClose={() => setShowEditor(false)}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: {
            height: '90vh',
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle>
          {editorMode === 'create' ? 'Create New Template' : 'Edit Template'}
        </DialogTitle>
        <DialogContent dividers>
          {selectedTemplate && (
            <EmailTemplateEditor
              template={selectedTemplate}
              onSave={handleSaveTemplate}
              onPreview={handlePreviewTemplate}
              availableVariables={availableVariables}
              mode={editorMode}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowEditor(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Template Preview Dialog */}
      <Dialog
        open={showPreview}
        onClose={() => setShowPreview(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Template Preview</DialogTitle>
        <DialogContent dividers>
          {previewData && (
            <EmailPreview
              htmlContent={previewData.template.htmlBody}
              textContent={previewData.template.textBody}
              subject={previewData.template.subject}
              previewData={previewData.data}
              device="desktop"
              onDeviceChange={() => {}}
              onRefresh={() => {}}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowPreview(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default EmailTemplateManagement;
