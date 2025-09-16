import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Save,
  Edit3,
  Trash2,
  Copy,
  Eye,
  Star,
  StarOff,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Download,
  Upload,
  Settings,
  Palette,
  Type,
  Layout,
  Check,
  X,
  AlertCircle,
  FileText,
  Calendar,
  User
} from 'lucide-react';
import { Button, Input, Select, Modal, Tooltip, LoadingSpinner } from '../index';

// Template interfaces
export interface InvoiceTemplate {
  id: string;
  name: string;
  description: string;
  category: 'modern' | 'classic' | 'minimal' | 'custom';
  thumbnail?: string;
  preview?: string;
  isDefault: boolean;
  isCustom: boolean;
  version: string;
  author: string;
  lastModified: Date;
  usageCount: number;
  
  // Design properties
  design: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    fontFamily: 'inter' | 'roboto' | 'open-sans' | 'playfair' | 'merriweather';
    fontSize: 'small' | 'medium' | 'large';
    spacing: 'compact' | 'normal' | 'spacious';
    layout: 'single-column' | 'two-column' | 'sidebar';
    headerStyle: 'minimal' | 'centered' | 'left-aligned' | 'logo-focused';
    footerStyle: 'minimal' | 'detailed' | 'social-links';
  };
  
  // Content sections
  sections: {
    showLogo: boolean;
    showCompanyInfo: boolean;
    showCustomerInfo: boolean;
    showInvoiceDetails: boolean;
    showLineItems: boolean;
    showTotals: boolean;
    showNotes: boolean;
    showTerms: boolean;
    showFooter: boolean;
  };
  
  // Customization options
  customization: {
    allowColorChange: boolean;
    allowFontChange: boolean;
    allowLayoutChange: boolean;
    allowSectionToggle: boolean;
  };
}

export interface TemplateCustomization {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  typography: {
    fontFamily: string;
    fontSize: string;
    lineHeight: number;
  };
  layout: {
    spacing: string;
    alignment: string;
    sections: string[];
  };
}

interface TemplateManagerProps {
  onTemplateSelect?: (template: InvoiceTemplate) => void;
  onTemplateEdit?: (template: InvoiceTemplate) => void;
  onTemplateDelete?: (templateId: string) => void;
  onTemplateSave?: (template: InvoiceTemplate) => void;
  selectedTemplateId?: string;
}

// Mock data for demonstration
const mockTemplates: InvoiceTemplate[] = [
  {
    id: 'modern-01',
    name: 'Modern Professional',
    description: 'Clean, contemporary design with bold typography',
    category: 'modern',
    thumbnail: '/templates/modern-01-thumb.png',
    preview: '/templates/modern-01-preview.png',
    isDefault: true,
    isCustom: false,
    version: '1.0.0',
    author: 'System',
    lastModified: new Date('2024-01-01'),
    usageCount: 156,
    design: {
      primaryColor: '#2563eb',
      secondaryColor: '#64748b',
      accentColor: '#f59e0b',
      backgroundColor: '#ffffff',
      fontFamily: 'inter',
      fontSize: 'medium',
      spacing: 'normal',
      layout: 'single-column',
      headerStyle: 'centered',
      footerStyle: 'minimal'
    },
    sections: {
      showLogo: true,
      showCompanyInfo: true,
      showCustomerInfo: true,
      showInvoiceDetails: true,
      showLineItems: true,
      showTotals: true,
      showNotes: true,
      showTerms: true,
      showFooter: true
    },
    customization: {
      allowColorChange: true,
      allowFontChange: true,
      allowLayoutChange: false,
      allowSectionToggle: true
    }
  },
  {
    id: 'classic-01',
    name: 'Classic Business',
    description: 'Traditional business layout with elegant styling',
    category: 'classic',
    thumbnail: '/templates/classic-01-thumb.png',
    preview: '/templates/classic-01-preview.png',
    isDefault: false,
    isCustom: false,
    version: '1.0.0',
    author: 'System',
    lastModified: new Date('2024-01-01'),
    usageCount: 89,
    design: {
      primaryColor: '#1f2937',
      secondaryColor: '#6b7280',
      accentColor: '#dc2626',
      backgroundColor: '#ffffff',
      fontFamily: 'playfair',
      fontSize: 'medium',
      spacing: 'spacious',
      layout: 'two-column',
      headerStyle: 'left-aligned',
      footerStyle: 'detailed'
    },
    sections: {
      showLogo: true,
      showCompanyInfo: true,
      showCustomerInfo: true,
      showInvoiceDetails: true,
      showLineItems: true,
      showTotals: true,
      showNotes: true,
      showTerms: true,
      showFooter: true
    },
    customization: {
      allowColorChange: true,
      allowFontChange: true,
      allowLayoutChange: true,
      allowSectionToggle: true
    }
  },
  {
    id: 'minimal-01',
    name: 'Minimal Clean',
    description: 'Simple, distraction-free design focusing on content',
    category: 'minimal',
    thumbnail: '/templates/minimal-01-thumb.png',
    preview: '/templates/minimal-01-preview.png',
    isDefault: false,
    isCustom: false,
    version: '1.0.0',
    author: 'System',
    lastModified: new Date('2024-01-01'),
    usageCount: 67,
    design: {
      primaryColor: '#000000',
      secondaryColor: '#6b7280',
      accentColor: '#3b82f6',
      backgroundColor: '#ffffff',
      fontFamily: 'inter',
      fontSize: 'small',
      spacing: 'compact',
      layout: 'single-column',
      headerStyle: 'minimal',
      footerStyle: 'minimal'
    },
    sections: {
      showLogo: false,
      showCompanyInfo: true,
      showCustomerInfo: true,
      showInvoiceDetails: true,
      showLineItems: true,
      showTotals: true,
      showNotes: false,
      showTerms: false,
      showFooter: false
    },
    customization: {
      allowColorChange: true,
      allowFontChange: true,
      allowLayoutChange: false,
      allowSectionToggle: true
    }
  }
];

export const TemplateManager: React.FC<TemplateManagerProps> = ({
  onTemplateSelect,
  onTemplateEdit,
  onTemplateDelete,
  onTemplateSave,
  selectedTemplateId
}) => {
  const [templates, setTemplates] = useState<InvoiceTemplate[]>(mockTemplates);
  const [filteredTemplates, setFilteredTemplates] = useState<InvoiceTemplate[]>(mockTemplates);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'modern' | 'classic' | 'minimal' | 'custom'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'lastModified' | 'usageCount'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Modal states
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  
  // Template states
  const [editingTemplate, setEditingTemplate] = useState<InvoiceTemplate | null>(null);
  const [previewingTemplate, setPreviewingTemplate] = useState<InvoiceTemplate | null>(null);
  const [customizingTemplate, setCustomizingTemplate] = useState<InvoiceTemplate | null>(null);
  const [customization, setCustomization] = useState<TemplateCustomization>({
    colors: { primary: '#2563eb', secondary: '#64748b', accent: '#f59e0b', background: '#ffffff' },
    typography: { fontFamily: 'inter', fontSize: 'medium', lineHeight: 1.5 },
    layout: { spacing: 'normal', alignment: 'left', sections: [] }
  });
  
  // Form states
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filter and search templates
  useEffect(() => {
    let filtered = templates.filter(template => {
      const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
      const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           template.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    // Sort templates
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'lastModified':
          aValue = new Date(a.lastModified).getTime();
          bValue = new Date(b.lastModified).getTime();
          break;
        case 'usageCount':
          aValue = a.usageCount;
          bValue = b.usageCount;
          break;
        default:
          return 0;
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    setFilteredTemplates(filtered);
  }, [templates, searchTerm, selectedCategory, sortBy, sortOrder]);

  // Handle template selection
  const handleTemplateSelect = useCallback((template: InvoiceTemplate) => {
    onTemplateSelect?.(template);
  }, [onTemplateSelect]);

  // Handle template edit
  const handleTemplateEdit = useCallback((template: InvoiceTemplate) => {
    setEditingTemplate(template);
    setTemplateName(template.name);
    setTemplateDescription(template.description);
    setShowEditModal(true);
  }, []);

  // Handle template delete
  const handleTemplateDelete = useCallback((template: InvoiceTemplate) => {
    setEditingTemplate(template);
    setShowDeleteModal(true);
  }, []);

  // Handle template copy
  const handleTemplateCopy = useCallback((template: InvoiceTemplate) => {
    const copiedTemplate: InvoiceTemplate = {
      ...template,
      id: `custom-${Date.now()}`,
      name: `${template.name} (Copy)`,
      isCustom: true,
      author: 'User',
      lastModified: new Date(),
      usageCount: 0
    };
    
    setTemplates(prev => [copiedTemplate, ...prev]);
    onTemplateSave?.(copiedTemplate);
  }, [onTemplateSave]);

  // Handle template preview
  const handleTemplatePreview = useCallback((template: InvoiceTemplate) => {
    setPreviewingTemplate(template);
    setShowPreviewModal(true);
  }, []);

  // Handle template customize
  const handleTemplateCustomize = useCallback((template: InvoiceTemplate) => {
    setCustomizingTemplate(template);
    setCustomization({
      colors: {
        primary: template.design.primaryColor,
        secondary: template.design.secondaryColor,
        accent: template.design.accentColor,
        background: template.design.backgroundColor
      },
      typography: {
        fontFamily: template.design.fontFamily,
        fontSize: template.design.fontSize,
        lineHeight: 1.5
      },
      layout: {
        spacing: template.design.spacing,
        alignment: 'left',
        sections: Object.entries(template.sections)
          .filter(([_, value]) => value)
          .map(([key, _]) => key)
      }
    });
    setShowCustomizeModal(true);
  }, []);

  // Handle save template
  const handleSaveTemplate = useCallback(async () => {
    if (!templateName.trim()) {
      setError('Template name is required');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const newTemplate: InvoiceTemplate = {
        id: `custom-${Date.now()}`,
        name: templateName,
        description: templateDescription,
        category: 'custom',
        isDefault: false,
        isCustom: true,
        version: '1.0.0',
        author: 'User',
        lastModified: new Date(),
        usageCount: 0,
        design: {
          primaryColor: '#2563eb',
          secondaryColor: '#64748b',
          accentColor: '#f59e0b',
          backgroundColor: '#ffffff',
          fontFamily: 'inter',
          fontSize: 'medium',
          spacing: 'normal',
          layout: 'single-column',
          headerStyle: 'centered',
          footerStyle: 'minimal'
        },
        sections: {
          showLogo: true,
          showCompanyInfo: true,
          showCustomerInfo: true,
          showInvoiceDetails: true,
          showLineItems: true,
          showTotals: true,
          showNotes: true,
          showTerms: true,
          showFooter: true
        },
        customization: {
          allowColorChange: true,
          allowFontChange: true,
          allowLayoutChange: true,
          allowSectionToggle: true
        }
      };

      setTemplates(prev => [newTemplate, ...prev]);
      onTemplateSave?.(newTemplate);
      setShowSaveModal(false);
      setTemplateName('');
      setTemplateDescription('');
    } catch (err) {
      setError('Failed to save template');
    } finally {
      setIsLoading(false);
    }
  }, [templateName, templateDescription, onTemplateSave]);

  // Handle update template
  const handleUpdateTemplate = useCallback(async () => {
    if (!editingTemplate || !templateName.trim()) {
      setError('Template name is required');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const updatedTemplate: InvoiceTemplate = {
        ...editingTemplate,
        name: templateName,
        description: templateDescription,
        lastModified: new Date()
      };

      setTemplates(prev => prev.map(t => t.id === editingTemplate.id ? updatedTemplate : t));
      onTemplateEdit?.(updatedTemplate);
      setShowEditModal(false);
      setEditingTemplate(null);
    } catch (err) {
      setError('Failed to update template');
    } finally {
      setIsLoading(false);
    }
  }, [editingTemplate, templateName, templateDescription, onTemplateEdit]);

  // Handle delete template
  const handleDeleteTemplate = useCallback(async () => {
    if (!editingTemplate) return;

    setIsLoading(true);
    setError(null);

    try {
      setTemplates(prev => prev.filter(t => t.id !== editingTemplate.id));
      onTemplateDelete?.(editingTemplate.id);
      setShowDeleteModal(false);
      setEditingTemplate(null);
    } catch (err) {
      setError('Failed to delete template');
    } finally {
      setIsLoading(false);
    }
  }, [editingTemplate, onTemplateDelete]);

  // Handle set default template
  const handleSetDefault = useCallback((template: InvoiceTemplate) => {
    setTemplates(prev => prev.map(t => ({
      ...t,
      isDefault: t.id === template.id
    })));
  }, []);

  // Generate template thumbnail
  const generateThumbnail = useCallback((template: InvoiceTemplate) => {
    return (
      <div 
        className="w-full h-32 bg-gradient-to-br rounded-lg border-2 border-gray-200 flex items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${template.design.backgroundColor} 0%, ${template.design.primaryColor}20 100%)`
        }}
      >
        <div className="text-center">
          <div className="w-8 h-8 mx-auto mb-2 rounded-full" style={{ backgroundColor: template.design.primaryColor }} />
          <div className="text-xs font-medium text-gray-700">{template.name}</div>
        </div>
      </div>
    );
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-900">Template Manager</h2>
        </div>
        
        <Button
          variant="primary"
          onClick={() => setShowSaveModal(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Template</span>
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute h-4 w-4 text-gray-400" style={{ left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <Input
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg"
              style={{ paddingLeft: '40px' }}
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <Select
            value={selectedCategory}
            onChange={(value) => setSelectedCategory(value as any)}
            className="w-32"
            options={[
              { value: 'all', label: 'All' },
              { value: 'modern', label: 'Modern' },
              { value: 'classic', label: 'Classic' },
              { value: 'minimal', label: 'Minimal' },
              { value: 'custom', label: 'Custom' }
            ]}
          />
          
          <Select
            value={`${sortBy}-${sortOrder}`}
            onChange={(value) => {
              const [sort, order] = String(value).split('-');
              setSortBy(sort as any);
              setSortOrder(order as any);
            }}
            className="w-40"
            options={[
              { value: 'name-asc', label: 'Name A-Z' },
              { value: 'name-desc', label: 'Name Z-A' },
              { value: 'lastModified-desc', label: 'Recent' },
              { value: 'lastModified-asc', label: 'Oldest' },
              { value: 'usageCount-desc', label: 'Most Used' },
              { value: 'usageCount-asc', label: 'Least Used' }
            ]}
          />
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <motion.div
            key={template.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`relative group cursor-pointer ${
              selectedTemplateId === template.id ? 'ring-2 ring-blue-500' : ''
            }`}
          >
            {/* Template Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-200">
              {/* Thumbnail */}
              <div className="mb-4">
                {generateThumbnail(template)}
              </div>
              
              {/* Template Info */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900">{template.name}</h4>
                  <div className="flex items-center space-x-1">
                    {template.isDefault && (
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    )}
                    <span className="text-xs text-gray-500">{template.usageCount}</span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600">{template.description}</p>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="capitalize">{template.category}</span>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(template.lastModified).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="mt-4 flex items-center justify-between">
                <Button
                  variant={selectedTemplateId === template.id ? "primary" : "outline"}
                  size="sm"
                  onClick={() => handleTemplateSelect(template)}
                  className="flex-1 mr-2"
                >
                  {selectedTemplateId === template.id ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Selected</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>Select</span>
                    </>
                  )}
                </Button>
                
                <div className="flex items-center space-x-1">
                  <Tooltip title="Preview">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleTemplatePreview(template)}
                      className="p-2"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </Tooltip>
                  
                  <Tooltip title="Customize">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleTemplateCustomize(template)}
                      className="p-2"
                    >
                      <Palette className="w-4 h-4" />
                    </Button>
                  </Tooltip>
                  
                  {template.isCustom && (
                    <>
                      <Tooltip title="Edit">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleTemplateEdit(template)}
                          className="p-2"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Button>
                      </Tooltip>
                      
                      <Tooltip title="Delete">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleTemplateDelete(template)}
                          className="p-2 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </Tooltip>
                    </>
                  )}
                  
                  <Tooltip title="Copy">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleTemplateCopy(template)}
                      className="p-2"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </Tooltip>
                  
                  {!template.isDefault && (
                    <Tooltip title={template.isDefault ? "Default Template" : "Set as Default"}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetDefault(template)}
                        className="p-2"
                      >
                        {template.isDefault ? (
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        ) : (
                          <StarOff className="w-4 h-4" />
                        )}
                      </Button>
                    </Tooltip>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm ? 'Try adjusting your search terms' : 'Create your first custom template'}
          </p>
          <Button
            variant="primary"
            onClick={() => setShowSaveModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Template</span>
          </Button>
        </div>
      )}

      {/* Save Template Modal */}
      <Modal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        title="Create New Template"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Template Name
            </label>
            <Input
              placeholder="Enter template name..."
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <Input
              placeholder="Enter template description..."
              value={templateDescription}
              onChange={(e) => setTemplateDescription(e.target.value)}
              className="w-full"
            />
          </div>
          
          {error && (
            <div className="flex items-center space-x-2 text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => setShowSaveModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSaveTemplate}
            disabled={!templateName.trim() || isLoading}
            className="flex items-center space-x-2"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Create Template</span>
          </Button>
        </div>
      </Modal>

      {/* Edit Template Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Template"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Template Name
            </label>
            <Input
              placeholder="Enter template name..."
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <Input
              placeholder="Enter template description..."
              value={templateDescription}
              onChange={(e) => setTemplateDescription(e.target.value)}
              className="w-full"
            />
          </div>
          
          {error && (
            <div className="flex items-center space-x-2 text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => setShowEditModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleUpdateTemplate}
            disabled={!templateName.trim() || isLoading}
            className="flex items-center space-x-2"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Update Template</span>
          </Button>
        </div>
      </Modal>

      {/* Delete Template Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Template"
        size="md"
      >
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">Are you sure?</h3>
              <p className="text-gray-600">
                This action cannot be undone. The template "{editingTemplate?.name}" will be permanently deleted.
              </p>
            </div>
          </div>
          
          {error && (
            <div className="flex items-center space-x-2 text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => setShowDeleteModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="outline"
            onClick={handleDeleteTemplate}
            disabled={isLoading}
            className="flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            <span>Delete Template</span>
          </Button>
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        title={`Preview: ${previewingTemplate?.name}`}
        size="xl"
      >
        {previewingTemplate && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Template Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Category:</span>
                  <span className="ml-2 capitalize">{previewingTemplate.category}</span>
                </div>
                <div>
                  <span className="text-gray-600">Version:</span>
                  <span className="ml-2">{previewingTemplate.version}</span>
                </div>
                <div>
                  <span className="text-gray-600">Author:</span>
                  <span className="ml-2">{previewingTemplate.author}</span>
                </div>
                <div>
                  <span className="text-gray-600">Usage Count:</span>
                  <span className="ml-2">{previewingTemplate.usageCount}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="font-medium text-gray-900 mb-4">Design Preview</h4>
              <div 
                className="bg-white border border-gray-200 rounded-lg p-6"
                style={{
                  backgroundColor: previewingTemplate.design.backgroundColor,
                  fontFamily: `'${previewingTemplate.design.fontFamily}', sans-serif`
                }}
              >
                <div className="text-center mb-4">
                  <div 
                    className="w-16 h-16 mx-auto mb-2 rounded-full"
                    style={{ backgroundColor: previewingTemplate.design.primaryColor }}
                  />
                  <h2 
                    className="text-xl font-bold"
                    style={{ color: previewingTemplate.design.primaryColor }}
                  >
                    Company Name
                  </h2>
                  <p style={{ color: previewingTemplate.design.secondaryColor }}>
                    Professional Invoice Template
                  </p>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span style={{ color: previewingTemplate.design.secondaryColor }}>Invoice #:</span>
                    <span style={{ color: previewingTemplate.design.primaryColor }}>INV-001</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: previewingTemplate.design.secondaryColor }}>Date:</span>
                    <span style={{ color: previewingTemplate.design.primaryColor }}>Jan 1, 2024</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: previewingTemplate.design.secondaryColor }}>Amount:</span>
                    <span 
                      className="font-bold"
                      style={{ color: previewingTemplate.design.accentColor }}
                    >
                      $1,000.00
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => setShowPreviewModal(false)}
          >
            Close
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              if (previewingTemplate) {
                handleTemplateSelect(previewingTemplate);
                setShowPreviewModal(false);
              }
            }}
            className="flex items-center space-x-2"
          >
            <Check className="w-4 h-4" />
            <span>Use This Template</span>
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default TemplateManager;
