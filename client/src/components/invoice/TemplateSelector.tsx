import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Palette, 
  Type, 
  Save, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  Download, 
  Star,
  Check,
  X,
  Settings,
  Image as ImageIcon,
  FileText,
  Sparkles,
  Zap,
  BookOpen,
  Search
} from 'lucide-react';
import { Button, Input, Select, Modal, Tooltip } from '../index';
import { InvoiceData } from '../../types/invoice';

// Template interface
export interface InvoiceTemplate {
  id: string;
  name: string;
  description: string;
  category: 'modern' | 'classic' | 'minimal' | 'custom';
  thumbnail: string;
  preview: string;
  isDefault: boolean;
  isCustom: boolean;
  version: string;
  author: string;
  lastModified: Date;
  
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

// Template customization interface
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

interface TemplateSelectorProps {
  selectedTemplateId: string;
  onTemplateChange: (templateId: string) => void;
  previewData: InvoiceData;
}

// Mock template data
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

// Color palette options
const colorPalettes = [
  { name: 'Blue Professional', primary: '#2563eb', secondary: '#64748b', accent: '#f59e0b' },
  { name: 'Green Corporate', primary: '#059669', secondary: '#6b7280', accent: '#dc2626' },
  { name: 'Purple Creative', primary: '#7c3aed', secondary: '#6b7280', accent: '#f59e0b' },
  { name: 'Red Bold', primary: '#dc2626', secondary: '#6b7280', accent: '#2563eb' },
  { name: 'Gray Minimal', primary: '#374151', secondary: '#9ca3af', accent: '#3b82f6' },
  { name: 'Orange Warm', primary: '#ea580c', secondary: '#6b7280', accent: '#2563eb' }
];

// Font options
const fontOptions = [
  { value: 'inter', label: 'Inter', preview: 'Inter - Clean and modern' },
  { value: 'roboto', label: 'Roboto', preview: 'Roboto - Readable and friendly' },
  { value: 'open-sans', label: 'Open Sans', preview: 'Open Sans - Professional and clear' },
  { value: 'playfair', label: 'Playfair Display', preview: 'Playfair Display - Elegant and classic' },
  { value: 'merriweather', label: 'Merriweather', preview: 'Merriweather - Traditional and readable' }
];

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplateId,
  onTemplateChange,
  previewData
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'modern' | 'classic' | 'minimal' | 'custom'>('all');
  const [showCustomization, setShowCustomization] = useState(false);
  const [customizingTemplate, setCustomizingTemplate] = useState<InvoiceTemplate | null>(null);
  const [customization, setCustomization] = useState<TemplateCustomization>({
    colors: { primary: '#2563eb', secondary: '#64748b', accent: '#f59e0b', background: '#ffffff' },
    typography: { fontFamily: 'inter', fontSize: 'medium', lineHeight: 1.5 },
    layout: { spacing: 'normal', alignment: 'left', sections: [] }
  });
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [customTemplateName, setCustomTemplateName] = useState('');
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter templates by category and search
  const filteredTemplates = mockTemplates.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Get selected template
  const selectedTemplate = mockTemplates.find(t => t.id === selectedTemplateId) || mockTemplates[0];

  // Handle template selection
  const handleTemplateSelect = useCallback((templateId: string) => {
    onTemplateChange(templateId);
  }, [onTemplateChange]);

  // Handle customization start
  const handleCustomizeTemplate = useCallback((template: InvoiceTemplate) => {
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
    setShowCustomization(true);
  }, []);

  // Handle customization save
  const handleSaveCustomization = useCallback(() => {
    if (!customizingTemplate) return;
    
    // Create custom template
    const customTemplate: InvoiceTemplate = {
      ...customizingTemplate,
      id: `custom-${Date.now()}`,
      name: customTemplateName || `${customizingTemplate.name} (Custom)`,
      category: 'custom',
      isCustom: true,
      author: 'User',
      lastModified: new Date(),
      design: {
        ...customizingTemplate.design,
        primaryColor: customization.colors.primary,
        secondaryColor: customization.colors.secondary,
        accentColor: customization.colors.accent,
        backgroundColor: customization.colors.background,
        fontFamily: customization.typography.fontFamily as any,
        fontSize: customization.typography.fontSize as any,
        spacing: customization.layout.spacing as any
      }
    };
    
    // TODO: Save custom template to backend
    console.log('Saving custom template:', customTemplate);
    
    // Select the new custom template
    handleTemplateSelect(customTemplate.id);
    setShowCustomization(false);
    setShowSaveModal(false);
    setCustomTemplateName('');
  }, [customizingTemplate, customization, customTemplateName, handleTemplateSelect]);

  // Handle color palette selection
  const handleColorPaletteSelect = useCallback((palette: typeof colorPalettes[0]) => {
    setCustomization(prev => ({
      ...prev,
      colors: {
        ...prev.colors,
        primary: palette.primary,
        secondary: palette.secondary,
        accent: palette.accent
      }
    }));
  }, []);

  // Handle font selection
  const handleFontSelect = useCallback((fontFamily: string) => {
    setCustomization(prev => ({
      ...prev,
      typography: { ...prev.typography, fontFamily }
    }));
  }, []);

  // Handle section toggle
  const handleSectionToggle = useCallback((section: string, enabled: boolean) => {
    setCustomization(prev => ({
      ...prev,
      layout: {
        ...prev.layout,
        sections: enabled 
          ? [...prev.layout.sections, section]
          : prev.layout.sections.filter(s => s !== section)
      }
    }));
  }, []);

  // Generate preview thumbnail (placeholder)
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
          <h3 className="text-lg font-medium text-gray-900">Invoice Templates</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCustomization(true)}
            className="flex items-center space-x-2"
          >
            <Palette className="w-4 h-4" />
            <span>Customize</span>
          </Button>
          
          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowSaveModal(true)}
            className="flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Template</span>
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute h-4 w-4 text-gray-400" style={{ left: '20px', top: '50%', transform: 'translateY(-50%)' }} />
            <Input
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-secondary border border-border rounded-full"
              style={{ paddingLeft: '52px' }}
            />
          </div>
        </div>
        
        <Select
          value={selectedCategory}
          onChange={(value) => setSelectedCategory(value as 'all' | 'modern' | 'classic' | 'minimal' | 'custom')}
          className="w-full sm:w-48"
          options={[
            { value: 'all', label: 'All Categories' },
            { value: 'modern', label: 'Modern' },
            { value: 'classic', label: 'Classic' },
            { value: 'minimal', label: 'Minimal' },
            { value: 'custom', label: 'Custom' }
          ]}
        />
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <motion.div
            key={template.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`relative group cursor-pointer ${
              selectedTemplateId === template.id ? 'ring-2 ring-primary-500' : ''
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
                  {template.isDefault && (
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  )}
                </div>
                
                <p className="text-sm text-gray-600">{template.description}</p>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="capitalize">{template.category}</span>
                  <span>v{template.version}</span>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="mt-4 flex items-center justify-between">
                <Button
                  variant={selectedTemplateId === template.id ? "primary" : "outline"}
                  size="sm"
                  onClick={() => handleTemplateSelect(template.id)}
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
                
                <Tooltip title="Customize template">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCustomizeTemplate(template)}
                    className="p-2"
                  >
                    <Edit3 className="w-4 h-4" />
                  </Button>
                </Tooltip>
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

      {/* Customization Modal */}
      <Modal
        isOpen={showCustomization}
        onClose={() => setShowCustomization(false)}
        title="Customize Template"
        size="xl"
      >
        <div className="space-y-6">
          {/* Color Customization */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-3">Colors</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {colorPalettes.map((palette) => (
                <div
                  key={palette.name}
                  className="cursor-pointer p-3 border rounded-lg hover:border-primary-500 transition-colors"
                  onClick={() => handleColorPaletteSelect(palette)}
                >
                  <div className="flex space-x-2 mb-2">
                    <div className="w-6 h-6 rounded border" style={{ backgroundColor: palette.primary }} />
                    <div className="w-6 h-6 rounded border" style={{ backgroundColor: palette.secondary }} />
                    <div className="w-6 h-6 rounded border" style={{ backgroundColor: palette.accent }} />
                  </div>
                  <div className="text-sm font-medium text-gray-700">{palette.name}</div>
                </div>
              ))}
            </div>
            
            {/* Custom Color Inputs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Primary</label>
                <Input
                  type="color"
                  value={customization.colors.primary}
                  onChange={(e) => setCustomization(prev => ({
                    ...prev,
                    colors: { ...prev.colors, primary: e.target.value }
                  }))}
                  className="w-full h-10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Secondary</label>
                <Input
                  type="color"
                  value={customization.colors.secondary}
                  onChange={(e) => setCustomization(prev => ({
                    ...prev,
                    colors: { ...prev.colors, secondary: e.target.value }
                  }))}
                  className="w-full h-10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Accent</label>
                <Input
                  type="color"
                  value={customization.colors.accent}
                  onChange={(e) => setCustomization(prev => ({
                    ...prev,
                    colors: { ...prev.colors, accent: e.target.value }
                  }))}
                  className="w-full h-10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Background</label>
                <Input
                  type="color"
                  value={customization.colors.background}
                  onChange={(e) => setCustomization(prev => ({
                    ...prev,
                    colors: { ...prev.colors, background: e.target.value }
                  }))}
                  className="w-full h-10"
                />
              </div>
            </div>
          </div>

          {/* Typography Customization */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-3">Typography</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Font Family</label>
                <Select
                  value={customization.typography.fontFamily}
                  onChange={(value) => handleFontSelect(value as string)}
                  options={fontOptions}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {fontOptions.find(f => f.value === customization.typography.fontFamily)?.preview}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Font Size</label>
                <Select
                  value={customization.typography.fontSize}
                  onChange={(value) => setCustomization(prev => ({
                    ...prev,
                    typography: { ...prev.typography, fontSize: value as string }
                  }))}
                  options={[
                    { value: 'small', label: 'Small' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'large', label: 'Large' }
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Layout Customization */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-3">Layout & Sections</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Spacing</label>
                <Select
                  value={customization.layout.spacing}
                  onChange={(value) => setCustomization(prev => ({
                    ...prev,
                    layout: { ...prev.layout, spacing: value as string }
                  }))}
                  options={[
                    { value: 'compact', label: 'Compact' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'spacious', label: 'Spacious' }
                  ]}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Alignment</label>
                <Select
                  value={customization.layout.alignment}
                  onChange={(value) => setCustomization(prev => ({
                    ...prev,
                    layout: { ...prev.layout, alignment: value as string }
                  }))}
                  options={[
                    { value: 'left', label: 'Left' },
                    { value: 'center', label: 'Center' },
                    { value: 'right', label: 'Right' }
                  ]}
                />
              </div>
            </div>
            
            {/* Section Toggles */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Visible Sections</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(selectedTemplate?.sections || {}).map(([section, enabled]) => (
                  <label key={section} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={customization.layout.sections.includes(section)}
                      onChange={(e) => handleSectionToggle(section, e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-gray-700 capitalize">
                      {section.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Preview */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-3">Preview</h4>
            <div 
              className="bg-white border border-gray-200 rounded-lg p-6"
              style={{
                backgroundColor: customization.colors.background,
                fontFamily: `var(--font-${customization.typography.fontFamily})`
              }}
            >
              <div className="text-center mb-4">
                <div 
                  className="w-16 h-16 mx-auto mb-2 rounded-full"
                  style={{ backgroundColor: customization.colors.primary }}
                />
                <h2 
                  className="text-xl font-bold"
                  style={{ color: customization.colors.primary }}
                >
                  Company Name
                </h2>
                <p style={{ color: customization.colors.secondary }}>
                  Professional Invoice Template
                </p>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: customization.colors.secondary }}>Invoice #:</span>
                  <span style={{ color: customization.colors.primary }}>INV-001</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: customization.colors.secondary }}>Date:</span>
                  <span style={{ color: customization.colors.primary }}>Jan 1, 2024</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: customization.colors.secondary }}>Amount:</span>
                  <span 
                    className="font-bold"
                    style={{ color: customization.colors.accent }}
                  >
                    $1,000.00
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Modal Actions */}
        <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => setShowCustomization(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => setShowSaveModal(true)}
            className="flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Template</span>
          </Button>
        </div>
      </Modal>

      {/* Save Template Modal */}
      <Modal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        title="Save Custom Template"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Template Name
            </label>
            <Input
              placeholder="Enter template name..."
              value={customTemplateName}
              onChange={(e) => setCustomTemplateName(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
            <p>This will save your customized template with:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Custom color scheme</li>
              <li>Selected typography</li>
              <li>Layout preferences</li>
              <li>Section visibility settings</li>
            </ul>
          </div>
        </div>
        
        {/* Modal Actions */}
        <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => setShowSaveModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSaveCustomization}
            disabled={!customTemplateName.trim()}
            className="flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Template</span>
          </Button>
        </div>
      </Modal>
    </div>
  );
};
