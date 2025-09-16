import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Filter,
  Eye,
  Check,
  Star,
  StarOff,
  FileText,
  Calendar,
  User,
  Palette,
  Type,
  Layout,
  Settings,
  Plus,
  Edit3,
  Copy,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { Button, Input, Select, Modal, Tooltip, LoadingSpinner } from '../index';
import { InvoiceTemplate, TemplateCustomization } from './TemplateManager';

interface TemplateSelectorProps {
  onTemplateSelect: (template: InvoiceTemplate) => void;
  selectedTemplateId?: string;
  showCustomizeButton?: boolean;
  showCreateButton?: boolean;
  onTemplateCustomize?: (template: InvoiceTemplate) => void;
  onTemplateCreate?: () => void;
}

// Mock templates (same as TemplateManager)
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

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  onTemplateSelect,
  selectedTemplateId,
  showCustomizeButton = true,
  showCreateButton = true,
  onTemplateCustomize,
  onTemplateCreate
}) => {
  const [templates, setTemplates] = useState<InvoiceTemplate[]>(mockTemplates);
  const [filteredTemplates, setFilteredTemplates] = useState<InvoiceTemplate[]>(mockTemplates);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'modern' | 'classic' | 'minimal' | 'custom'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'lastModified' | 'usageCount'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewingTemplate, setPreviewingTemplate] = useState<InvoiceTemplate | null>(null);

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
    onTemplateSelect(template);
  }, [onTemplateSelect]);

  // Handle template preview
  const handleTemplatePreview = useCallback((template: InvoiceTemplate) => {
    setPreviewingTemplate(template);
    setShowPreviewModal(true);
  }, []);

  // Handle template customize
  const handleTemplateCustomize = useCallback((template: InvoiceTemplate) => {
    onTemplateCustomize?.(template);
  }, [onTemplateCustomize]);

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
          <h3 className="text-lg font-medium text-gray-900">Choose Template</h3>
        </div>
        
        {showCreateButton && (
          <Button
            variant="outline"
            onClick={onTemplateCreate}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create New</span>
          </Button>
        )}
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
              { value: 'usageCount-desc', label: 'Most Used' }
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
            onMouseEnter={() => setHoveredTemplate(template.id)}
            onMouseLeave={() => setHoveredTemplate(null)}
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
                  
                  {showCustomizeButton && (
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
                  )}
                </div>
              </div>
            </div>
            
            {/* Hover Preview */}
            <AnimatePresence>
              {hoveredTemplate === template.id && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute z-50 top-0 left-full ml-4 w-80 bg-white border border-gray-200 rounded-lg shadow-xl p-4"
                >
                  <div className="space-y-3">
                    <h5 className="font-medium text-gray-900">Live Preview</h5>
                    <div className="bg-gray-50 rounded-lg p-3 text-xs">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Primary Color:</span>
                          <div className="w-4 h-4 rounded border" style={{ backgroundColor: template.design.primaryColor }} />
                        </div>
                        <div className="flex justify-between">
                          <span>Font:</span>
                          <span className="capitalize">{template.design.fontFamily}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Layout:</span>
                          <span className="capitalize">{template.design.layout}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Spacing:</span>
                          <span className="capitalize">{template.design.spacing}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-600">
                      {template.sections.showLogo && <div>✓ Company Logo</div>}
                      {template.sections.showCompanyInfo && <div>✓ Company Information</div>}
                      {template.sections.showCustomerInfo && <div>✓ Customer Details</div>}
                      {template.sections.showLineItems && <div>✓ Line Items Table</div>}
                      {template.sections.showTotals && <div>✓ Totals Section</div>}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm ? 'Try adjusting your search terms' : 'No templates available'}
          </p>
          {showCreateButton && (
            <Button
              variant="primary"
              onClick={onTemplateCreate}
              className="flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Template</span>
            </Button>
          )}
        </div>
      )}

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

export default TemplateSelector;
