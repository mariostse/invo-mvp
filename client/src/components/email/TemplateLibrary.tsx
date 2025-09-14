import React, { useState, useMemo } from 'react';
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  Grid,
  Typography,
  Chip,
  IconButton,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  useTheme,
  Tooltip,
  Menu,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ContentCopy as DuplicateIcon,
  Download as ExportIcon,
  Upload as ImportIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Email as EmailIcon,
  Receipt as ReceiptIcon,
  Notifications as ReminderIcon,
  Settings as CustomIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon
} from '@mui/icons-material';
import { EmailTemplate, TemplateAnalytics } from '../../types/email';

interface TemplateLibraryProps {
  templates: EmailTemplate[];
  onTemplateSelect: (template: EmailTemplate) => void;
  onTemplateCreate: () => void;
  onTemplateDelete: (templateId: number) => void;
  onTemplateDuplicate: (templateId: number) => void;
  onTemplateExport?: (templateId?: number) => void;
  onTemplateImport?: (templateData: any) => void;
  onSetDefault?: (templateId: number) => void;
  analytics?: Record<number, TemplateAnalytics>;
}

const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  templates,
  onTemplateSelect,
  onTemplateCreate,
  onTemplateDelete,
  onTemplateDuplicate,
  onTemplateExport,
  onTemplateImport,
  onSetDefault,
  analytics
}) => {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importData, setImportData] = useState('');

  // Filter templates based on search and filters
  const filteredTemplates = useMemo(() => {
    return templates.filter(template => {
      const matchesSearch = !searchTerm || 
        template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        template.subject.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = typeFilter === 'all' || template.type === typeFilter;
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && template.isActive) ||
        (statusFilter === 'inactive' && !template.isActive);

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [templates, searchTerm, typeFilter, statusFilter]);

  // Get template type icon
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'invoice':
        return <ReceiptIcon color="primary" />;
      case 'reminder':
        return <ReminderIcon color="warning" />;
      case 'receipt':
        return <ReceiptIcon color="success" />;
      case 'custom':
        return <CustomIcon color="info" />;
      default:
        return <EmailIcon color="action" />;
    }
  };

  // Get template type color
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'invoice':
        return 'primary';
      case 'reminder':
        return 'warning';
      case 'receipt':
        return 'success';
      case 'custom':
        return 'info';
      default:
        return 'default';
    }
  };

  // Get performance color
  const getPerformanceColor = (templateId: number) => {
    if (!analytics || !analytics[templateId]) return 'default';
    
    const performance = analytics[templateId].performance;
    switch (performance) {
      case 'good':
        return 'success';
      case 'average':
        return 'warning';
      case 'poor':
        return 'error';
      default:
        return 'default';
    }
  };

  // Handle template actions
  const handleTemplateAction = (action: string, template: EmailTemplate) => {
    switch (action) {
      case 'edit':
        onTemplateSelect(template);
        break;
      case 'duplicate':
        onTemplateDuplicate(template.id);
        break;
      case 'export':
        onTemplateExport?.(template.id);
        break;
      case 'delete':
        setSelectedTemplate(template);
        setDeleteDialogOpen(true);
        break;
      case 'setDefault':
        onSetDefault?.(template.id);
        break;
    }
  };

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    if (selectedTemplate) {
      onTemplateDelete(selectedTemplate.id);
      setDeleteDialogOpen(false);
      setSelectedTemplate(null);
    }
  };

  // Handle import
  const handleImport = () => {
    try {
      const templateData = JSON.parse(importData);
      onTemplateImport?.(templateData);
      setImportDialogOpen(false);
      setImportData('');
    } catch (error) {
      // Handle invalid JSON
      console.error('Invalid import data:', error);
    }
  };

  // Template card component
  const TemplateCard = ({ template }: { template: EmailTemplate }) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const templateAnalytics = analytics?.[template.id];

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
      setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
      setAnchorEl(null);
    };

    return (
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: theme.shadows[8]
          }
        }}
        onClick={() => onTemplateSelect(template)}
      >
        <CardHeader
          avatar={getTypeIcon(template.type)}
          title={
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="h6" noWrap>
                {template.name}
              </Typography>
              {template.isDefault && (
                <StarIcon color="primary" fontSize="small" />
              )}
            </Box>
          }
          subheader={
            <Box>
              <Typography variant="body2" color="text.secondary" noWrap>
                {template.subject}
              </Typography>
              <Box display="flex" gap={1} mt={1} flexWrap="wrap">
                <Chip
                  label={template.type}
                  size="small"
                  color={getTypeColor(template.type) as any}
                />
                <Chip
                  label={template.isActive ? 'Active' : 'Inactive'}
                  size="small"
                  color={template.isActive ? 'success' : 'default'}
                />
                {templateAnalytics && (
                  <Chip
                    label={`${templateAnalytics.performance} performance`}
                    size="small"
                    color={getPerformanceColor(template.id) as any}
                  />
                )}
              </Box>
            </Box>
          }
          action={
            <IconButton onClick={handleMenuOpen} size="small">
              <MoreIcon />
            </IconButton>
          }
        />
        
        <CardContent sx={{ flexGrow: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="caption" color="text.secondary">
              Usage: {template.usageCount || 0} times
            </Typography>
            {template.lastUsed && (
              <Typography variant="caption" color="text.secondary">
                Last used: {new Date(template.lastUsed).toLocaleDateString()}
              </Typography>
            )}
          </Box>
          
          {templateAnalytics && (
            <Box mt={1}>
              <Typography variant="caption" color="text.secondary" display="block">
                Open Rate: {templateAnalytics.openRate.toFixed(1)}%
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Click Rate: {templateAnalytics.clickRate.toFixed(1)}%
              </Typography>
            </Box>
          )}
        </CardContent>

        {/* Action Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          onClick={handleMenuClose}
        >
          <MenuItem onClick={() => handleTemplateAction('edit', template)}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit Template</ListItemText>
          </MenuItem>
          
          <MenuItem onClick={() => handleTemplateAction('duplicate', template)}>
            <ListItemIcon>
              <DuplicateIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Duplicate Template</ListItemText>
          </MenuItem>
          
          {onTemplateExport && (
            <MenuItem onClick={() => handleTemplateAction('export', template)}>
              <ListItemIcon>
                <ExportIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Export Template</ListItemText>
            </MenuItem>
          )}
          
          {onSetDefault && !template.isDefault && (
            <MenuItem onClick={() => handleTemplateAction('setDefault', template)}>
              <ListItemIcon>
                <StarIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Set as Default</ListItemText>
            </MenuItem>
          )}
          
          <MenuItem 
            onClick={() => handleTemplateAction('delete', template)}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Delete Template</ListItemText>
          </MenuItem>
        </Menu>
      </Card>
    );
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Email Templates
        </Typography>
        <Box display="flex" gap={1}>
          {onTemplateImport && (
            <Button
              variant="outlined"
              startIcon={<ImportIcon />}
              onClick={() => setImportDialogOpen(true)}
            >
              Import
            </Button>
          )}
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onTemplateCreate}
          >
            Create Template
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Box display="flex" gap={2} mb={3} flexWrap="wrap">
        <TextField
          size="small"
          placeholder="Search templates..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon color="action" />
          }}
          sx={{ minWidth: 250 }}
        />
        
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Type</InputLabel>
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            label="Type"
          >
            <MenuItem value="all">All Types</MenuItem>
            <MenuItem value="invoice">Invoice</MenuItem>
            <MenuItem value="reminder">Reminder</MenuItem>
            <MenuItem value="receipt">Receipt</MenuItem>
            <MenuItem value="custom">Custom</MenuItem>
          </Select>
        </FormControl>
        
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            label="Status"
          >
            <MenuItem value="all">All Status</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="inactive">Inactive</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <Box textAlign="center" py={6}>
          <EmailIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {searchTerm || typeFilter !== 'all' || statusFilter !== 'all' 
              ? 'No templates match your filters' 
              : 'No templates found'
            }
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            {searchTerm || typeFilter !== 'all' || statusFilter !== 'all'
              ? 'Try adjusting your search terms or filters'
              : 'Create your first email template to get started'
            }
          </Typography>
          {!searchTerm && typeFilter === 'all' && statusFilter === 'all' && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={onTemplateCreate}
            >
              Create Template
            </Button>
          )}
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredTemplates.map((template) => (
            <Grid key={template.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <TemplateCard template={template} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Template</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone. The template will be permanently deleted.
          </Alert>
          <Typography>
            Are you sure you want to delete "{selectedTemplate?.name}"?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={importDialogOpen} onClose={() => setImportDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Import Template</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Paste the exported template JSON data below:
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={8}
            value={importData}
            onChange={(e) => setImportData(e.target.value)}
            placeholder="Paste template JSON data here..."
            variant="outlined"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleImport} 
            variant="contained"
            disabled={!importData.trim()}
          >
            Import Template
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TemplateLibrary;
