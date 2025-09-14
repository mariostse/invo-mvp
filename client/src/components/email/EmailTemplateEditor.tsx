import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Grid,
  Card,
  CardHeader,
  CardContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Switch,
  FormControlLabel,
  Typography,
  Divider,
  Alert,
  Snackbar,
  useTheme,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Paper
} from '@mui/material';
import {
  Save as SaveIcon,
  Preview as PreviewIcon,
  Code as CodeIcon,
  Visibility as ViewIcon,
  Settings as SettingsIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  FormatBold as BoldIcon,
  FormatItalic as ItalicIcon,
  FormatUnderlined as UnderlineIcon,
  FormatListBulleted as ListIcon,
  FormatListNumbered as NumberedListIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Palette as ColorIcon
} from '@mui/icons-material';
import { EmailTemplate, EmailTemplateData, TemplateVariable, ValidationResult } from '../../types/email';
import VariableInserter from './VariableInserter';
import EmailPreview from './EmailPreview';

interface EmailTemplateEditorProps {
  template: EmailTemplate;
  onSave: (template: EmailTemplateData) => Promise<void>;
  onPreview: (templateData: EmailTemplateData, previewData: any) => void;
  availableVariables: TemplateVariable[];
  mode: 'create' | 'edit';
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`template-tabpanel-${index}`}
      aria-labelledby={`template-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

const EmailTemplateEditor: React.FC<EmailTemplateEditorProps> = ({
  template,
  onSave,
  onPreview,
  availableVariables,
  mode
}) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [localTemplate, setLocalTemplate] = useState<EmailTemplateData>({
    name: template.name,
    type: template.type,
    subject: template.subject,
    htmlBody: template.htmlBody,
    textBody: template.textBody,
    availableVariables: template.availableVariables || [],
    isDefault: template.isDefault,
    isActive: template.isActive
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  // Sample preview data
  const previewData = {
    customer: {
      name: 'John Smith',
      company: 'Acme Corporation',
      email: 'john.smith@acme.com',
      phone: '+1 (555) 123-4567',
      address: '123 Business St, Suite 100, New York, NY 10001'
    },
    invoice: {
      number: 'INV-2024-001',
      date: 'January 15, 2024',
      dueDate: 'February 15, 2024',
      total: '$1,250.00',
      amountDue: '$1,250.00',
      currency: 'USD',
      notes: 'Payment terms: Net 30'
    },
    company: {
      name: 'Your Company Name',
      email: 'billing@yourcompany.com',
      phone: '+1 (555) 987-6543',
      website: 'www.yourcompany.com',
      address: '456 Corporate Ave, Business District, CA 90210',
      logo: 'https://via.placeholder.com/150x50/4F46E5/FFFFFF?text=LOGO',
      primaryColor: '#4F46E5'
    },
    paymentLink: 'https://pay.yourcompany.com/inv-2024-001',
    invoiceLink: 'https://yourcompany.com/invoice/inv-2024-001',
    unsubscribeLink: 'https://yourcompany.com/unsubscribe',
    currentDate: new Date().toLocaleDateString(),
    currentYear: new Date().getFullYear().toString()
  };

  // Handle template changes
  const handleTemplateChange = (field: keyof EmailTemplateData, value: any) => {
    setLocalTemplate(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle variable insertion
  const handleVariableInsert = (variable: string) => {
    const textarea = document.querySelector(`textarea[name="${activeTab === 0 ? 'htmlBody' : 'textBody'}"]`) as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const content = textarea.value;
      
      const newContent = content.substring(0, start) + variable + content.substring(end);
      textarea.value = newContent;
      
      // Update state
      const field = activeTab === 0 ? 'htmlBody' : 'textBody';
      handleTemplateChange(field, newContent);
      
      // Set cursor position after inserted variable
      const newPosition = start + variable.length;
      textarea.setSelectionRange(newPosition, newPosition);
      textarea.focus();
    }
  };

  // Handle save
  const handleSave = async () => {
    try {
      setSaving(true);
      await onSave(localTemplate);
      setSnackbar({
        open: true,
        message: 'Template saved successfully!',
        severity: 'success'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: `Failed to save template: ${error instanceof Error ? error.message : String(error)}`,
        severity: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle preview
  const handlePreview = () => {
    onPreview(localTemplate, previewData);
    setShowPreview(true);
  };

  // Basic HTML formatting functions
  const formatText = (format: string) => {
    const textarea = document.querySelector(`textarea[name="${activeTab === 0 ? 'htmlBody' : 'textBody'}"]`) as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    
    let formattedText = '';
    switch (format) {
      case 'bold':
        formattedText = `<strong>${selectedText}</strong>`;
        break;
      case 'italic':
        formattedText = `<em>${selectedText}</em>`;
        break;
      case 'underline':
        formattedText = `<u>${selectedText}</u>`;
        break;
      case 'link':
        formattedText = `<a href="#">${selectedText}</a>`;
        break;
      case 'bulletList':
        formattedText = `<ul>\n  <li>${selectedText}</li>\n</ul>`;
        break;
      case 'numberedList':
        formattedText = `<ol>\n  <li>${selectedText}</li>\n</ol>`;
        break;
    }

    if (formattedText) {
      const newContent = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
      const field = activeTab === 0 ? 'htmlBody' : 'textBody';
      handleTemplateChange(field, newContent);
      
      textarea.value = newContent;
      textarea.setSelectionRange(start, start + formattedText.length);
      textarea.focus();
    }
  };

  // Auto-save functionality
  useEffect(() => {
    const autoSaveTimer = setTimeout(() => {
      if (localTemplate.name && localTemplate.subject && localTemplate.htmlBody) {
        // Auto-save after 30 seconds of inactivity
        handleSave();
      }
    }, 30000);

    return () => clearTimeout(autoSaveTimer);
  }, [localTemplate]);

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {mode === 'create' ? 'Create New Template' : 'Edit Template'}
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<PreviewIcon />}
            onClick={handlePreview}
          >
            Preview
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Template'}
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Left Panel - Editor */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardHeader
              title="Template Content"
              subheader="Edit your email template content and settings"
            />
            <CardContent>
              {/* Basic Settings */}
              <Grid container spacing={2} mb={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Template Name"
                    value={localTemplate.name}
                    onChange={(e) => handleTemplateChange('name', e.target.value)}
                    size="small"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Template Type</InputLabel>
                    <Select
                      value={localTemplate.type}
                      onChange={(e) => handleTemplateChange('type', e.target.value)}
                      label="Template Type"
                    >
                      <MenuItem value="invoice">Invoice</MenuItem>
                      <MenuItem value="reminder">Reminder</MenuItem>
                      <MenuItem value="receipt">Receipt</MenuItem>
                      <MenuItem value="custom">Custom</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Subject Line"
                    value={localTemplate.subject}
                    onChange={(e) => handleTemplateChange('subject', e.target.value)}
                    size="small"
                    placeholder="Enter email subject line..."
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Content Tabs */}
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
                  <Tab label="HTML Content" />
                  <Tab label="Text Content" />
                </Tabs>
              </Box>

              {/* HTML Formatting Toolbar */}
              {activeTab === 0 && (
                <Box sx={{ display: 'flex', gap: 1, p: 2, bgcolor: 'grey.50', borderRadius: 1, mb: 2 }}>
                  <Tooltip title="Bold">
                    <IconButton size="small" onClick={() => formatText('bold')}>
                      <BoldIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Italic">
                    <IconButton size="small" onClick={() => formatText('italic')}>
                      <ItalicIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Underline">
                    <IconButton size="small" onClick={() => formatText('underline')}>
                      <UnderlineIcon />
                    </IconButton>
                  </Tooltip>
                  <Divider orientation="vertical" flexItem />
                  <Tooltip title="Bullet List">
                    <IconButton size="small" onClick={() => formatText('bulletList')}>
                      <ListIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Numbered List">
                    <IconButton size="small" onClick={() => formatText('numberedList')}>
                      <NumberedListIcon />
                    </IconButton>
                  </Tooltip>
                  <Divider orientation="vertical" flexItem />
                  <Tooltip title="Insert Link">
                    <IconButton size="small" onClick={() => formatText('link')}>
                      <LinkIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Insert Image">
                    <IconButton size="small" onClick={() => formatText('image')}>
                      <ImageIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              )}

              {/* Content Editors */}
              <TabPanel value={activeTab} index={0}>
                <TextField
                  fullWidth
                  multiline
                  rows={20}
                  name="htmlBody"
                  label="HTML Content"
                  value={localTemplate.htmlBody}
                  onChange={(e) => handleTemplateChange('htmlBody', e.target.value)}
                  placeholder="Enter your HTML content here..."
                  sx={{ fontFamily: 'monospace' }}
                />
              </TabPanel>

              <TabPanel value={activeTab} index={1}>
                <TextField
                  fullWidth
                  multiline
                  rows={20}
                  name="textBody"
                  label="Plain Text Content"
                  value={localTemplate.textBody}
                  onChange={(e) => handleTemplateChange('textBody', e.target.value)}
                  placeholder="Enter your plain text content here..."
                  sx={{ fontFamily: 'monospace' }}
                />
              </TabPanel>

              <Divider sx={{ my: 2 }} />

              {/* Template Settings */}
              <Box>
                <Typography variant="h6" gutterBottom>
                  Template Settings
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={localTemplate.isActive || false}
                          onChange={(e) => handleTemplateChange('isActive', e.target.checked)}
                        />
                      }
                      label="Active Template"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={localTemplate.isDefault || false}
                          onChange={(e) => handleTemplateChange('isDefault', e.target.checked)}
                        />
                      }
                      label="Set as Default"
                    />
                  </Grid>
                </Grid>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Panel - Variables & Preview */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Grid container spacing={2}>
            {/* Variables Panel */}
            <Grid size={{ xs: 12 }}>
              <Card>
                <CardHeader
                  title="Template Variables"
                  subheader="Insert variables into your template"
                />
                <CardContent>
                  <VariableInserter
                    variables={availableVariables}
                    onInsert={handleVariableInsert}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                  />
                </CardContent>
              </Card>
            </Grid>

            {/* Quick Preview */}
            <Grid size={{ xs: 12 }}>
              <Card>
                <CardHeader
                  title="Quick Preview"
                  subheader="Preview your template with sample data"
                />
                <CardContent>
                  <Box mb={2}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Subject:
                    </Typography>
                    <Typography variant="body2" noWrap>
                      {localTemplate.subject || 'No subject'}
                    </Typography>
                  </Box>
                  
                  <Box mb={2}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Content Preview:
                    </Typography>
                    <Typography variant="body2" noWrap>
                      {activeTab === 0 
                        ? localTemplate.htmlBody.replace(/<[^>]*>/g, '').substring(0, 100) + '...'
                        : localTemplate.textBody.substring(0, 100) + '...'
                      }
                    </Typography>
                  </Box>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<ViewIcon />}
                    onClick={handlePreview}
                  >
                    Full Preview
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            {/* Validation Status */}
            {validation && (
              <Grid size={{ xs: 12 }}>
                <Card>
                  <CardHeader
                    title="Validation Status"
                    subheader="Template validation results"
                  />
                  <CardContent>
                    <Alert
                      severity={validation.isValid ? 'success' : 'error'}
                      sx={{ mb: 2 }}
                    >
                      {validation.isValid ? 'Template is valid' : 'Template has validation issues'}
                    </Alert>
                    
                    {validation.errors.length > 0 && (
                      <Box mb={2}>
                        <Typography variant="subtitle2" color="error" gutterBottom>
                          Errors ({validation.errors.length}):
                        </Typography>
                        {validation.errors.map((error, index) => (
                          <Typography key={index} variant="caption" display="block" color="error">
                            • {error.message}
                          </Typography>
                        ))}
                      </Box>
                    )}
                    
                    {validation.warnings.length > 0 && (
                      <Box>
                        <Typography variant="subtitle2" color="warning.main" gutterBottom>
                          Warnings ({validation.warnings.length}):
                        </Typography>
                        {validation.warnings.map((warning, index) => (
                          <Typography key={index} variant="caption" display="block" color="warning.main">
                            • {warning.message}
                          </Typography>
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        </Grid>
      </Grid>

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
    </Box>
  );
};

export default EmailTemplateEditor;
