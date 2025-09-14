import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { 
  InvoiceTemplate, 
  TemplateCustomization, 
  TemplateCategory
} from '../../types/template';

interface TemplateSelectorProps {
  selectedTemplateId: string;
  customization: TemplateCustomization;
  onTemplateSelect: (templateId: string) => void;
  onCustomizationChange: (customization: TemplateCustomization) => void;
  previewData: any;
}



const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplateId,
  customization,
  onTemplateSelect,
  onCustomizationChange,
  previewData
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Template categories
  const categories: TemplateCategory[] = [
    { id: 'all', name: 'All Templates', description: 'Browse all available templates', icon: '🎨' },
    { id: 'modern', name: 'Modern', description: 'Clean, contemporary designs', icon: '✨' },
    { id: 'classic', name: 'Classic', description: 'Traditional business layouts', icon: '🏛️' },
    { id: 'minimal', name: 'Minimal', description: 'Ultra-clean and simple', icon: '⚪' },
    { id: 'custom', name: 'Custom', description: 'Your personalized templates', icon: '🔧' }
  ];

  // Sample templates (in real app, these would come from API)
  const templates: InvoiceTemplate[] = [
    {
      id: 'modern',
      name: 'Modern',
      description: 'Clean, contemporary design with blue/gray color scheme',
      category: 'modern',
      htmlTemplate: '',
      cssStyles: '',
      isCustomizable: true,
      isDefault: true,
      isActive: true,
      usageCount: 45,
      createdAt: new Date(),
      updatedAt: new Date(),
      styles: {
        layout: 'standard' as const,
        colors: {
          primary: '#3B82F6',
          secondary: '#6B7280',
          accent: '#1F2937'
        },
        typography: {
          fontFamily: 'Inter',
          fontSize: 'medium',
          lineHeight: '1.5'
        }
      }
    },
    {
      id: 'classic',
      name: 'Classic',
      description: 'Traditional business layout with formal typography',
      category: 'classic',
      htmlTemplate: '',
      cssStyles: '',
      isCustomizable: true,
      isDefault: false,
      isActive: true,
      usageCount: 32,
      createdAt: new Date(),
      updatedAt: new Date(),
      styles: {
        layout: 'standard' as const,
        colors: {
          primary: '#1F2937',
          secondary: '#6B7280',
          accent: '#374151'
        },
        typography: {
          fontFamily: 'Roboto',
          fontSize: 'medium',
          lineHeight: '1.5'
        }
      }
    },
    {
      id: 'minimal',
      name: 'Minimal',
      description: 'Ultra-clean design with lots of white space',
      category: 'minimal',
      htmlTemplate: '',
      cssStyles: '',
      isCustomizable: true,
      isDefault: false,
      isActive: true,
      usageCount: 28,
      createdAt: new Date(),
      updatedAt: new Date(),
      styles: {
        layout: 'minimal' as const,
        colors: {
          primary: '#374151',
          secondary: '#9CA3AF',
          accent: '#6B7280'
        },
        typography: {
          fontFamily: 'Open Sans',
          fontSize: 'medium',
          lineHeight: '1.5'
        }
      }
    }
  ];

  // Filter templates based on category and search
  const filteredTemplates = useMemo(() => {
    return templates.filter(template => {
      const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
      const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           template.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [templates, selectedCategory, searchTerm]);

  const handleTemplateSelect = (templateId: string) => {
    onTemplateSelect(templateId);
    
    // Apply default customization for the selected template
    const defaultCustomization = getDefaultCustomization(templateId);
    onCustomizationChange(defaultCustomization);
  };

  const getDefaultCustomization = (templateId: string): TemplateCustomization => {
    const defaults: Record<string, TemplateCustomization> = {
      modern: {
        primaryColor: '#3B82F6',
        secondaryColor: '#6B7280',
        fontFamily: 'Inter',
        fontSize: 'medium',
        logoPosition: 'left',
        logoSize: 'medium',
        showLogo: true,
        showTaxNumber: true,
        showPaymentTerms: true,
        showNotes: true,
        showItemCodes: false,
        showCompanyAddress: true,
        customFooterText: '',
        showWebsite: true,
        showContactInfo: true,
        watermarkText: 'DRAFT',
        watermarkOpacity: 10
      },
      classic: {
        primaryColor: '#1F2937',
        secondaryColor: '#6B7280',
        fontFamily: 'Roboto',
        fontSize: 'medium',
        logoPosition: 'center',
        logoSize: 'medium',
        showLogo: true,
        showTaxNumber: true,
        showPaymentTerms: true,
        showNotes: true,
        showItemCodes: true,
        showCompanyAddress: true,
        customFooterText: '',
        showWebsite: true,
        showContactInfo: true,
        watermarkText: 'DRAFT',
        watermarkOpacity: 15
      },
      minimal: {
        primaryColor: '#374151',
        secondaryColor: '#9CA3AF',
        fontFamily: 'Open Sans',
        fontSize: 'medium',
        logoPosition: 'left',
        logoSize: 'small',
        showLogo: true,
        showTaxNumber: false,
        showPaymentTerms: true,
        showNotes: true,
        showItemCodes: false,
        showCompanyAddress: true,
        customFooterText: '',
        showWebsite: false,
        showContactInfo: true,
        watermarkText: 'DRAFT',
        watermarkOpacity: 5
      }
    };

    return defaults[templateId] || defaults.modern;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Choose Template</h2>
        <p className="text-gray-600">Select a template and customize it to match your brand</p>
      </div>

      {/* Search and Categories */}
      <div className="mb-6 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute h-4 w-4 text-gray-400" style={{ left: '20px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-secondary border border-border rounded-full text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all duration-200"
            style={{ paddingLeft: '52px' }}
          />
        </div>

        {/* Category Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                selectedCategory === category.id
                  ? 'bg-white text-blue-600 shadow-sm border border-gray-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span className="mr-2">{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTemplates.map((template) => (
          <div
            key={template.id}
            onClick={() => handleTemplateSelect(template.id)}
            className={`relative group cursor-pointer rounded-lg border-2 transition-all duration-200 hover:shadow-lg ${
              selectedTemplateId === template.id
                ? 'border-lime-500 ring-2 ring-lime-200 bg-lime-50'
                : 'border-gray-200 hover:border-gray-300 bg-white'
            }`}
          >
            {/* Template Preview */}
            <div className="aspect-[3/4] bg-gradient-to-br from-gray-50 to-gray-100 rounded-t-lg flex items-center justify-center">
              <div className="text-center p-4">
                <div className="text-4xl mb-2">
                  {template.category === 'modern' && '✨'}
                  {template.category === 'classic' && '🏛️'}
                  {template.category === 'minimal' && '⚪'}
                  {template.category === 'custom' && '🔧'}
                </div>
                <div className="text-sm text-gray-500">{template.description}</div>
              </div>
            </div>

            {/* Template Info */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{template.name}</h3>
                {template.isDefault && (
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                    Default
                  </span>
                )}
              </div>
              
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {template.description}
              </p>

              {/* Usage Stats */}
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Used {template.usageCount} times</span>
                <span className="capitalize">{template.category}</span>
              </div>
            </div>

            {/* Selection Indicator */}
            {selectedTemplateId === template.id && (
              <div className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            )}

            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-blue-600 bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 rounded-lg flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="bg-white px-4 py-2 rounded-lg shadow-lg text-blue-600 font-medium">
                  Select Template
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600">Try adjusting your search or category filter</p>
        </div>
      )}
    </div>
  );
};

export default TemplateSelector;
