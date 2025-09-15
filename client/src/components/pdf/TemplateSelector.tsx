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

  // Template categories - simplified for single template
  const categories: TemplateCategory[] = [
    { id: 'all', name: 'Template', description: 'Professional invoice template', icon: '📄' }
  ];

  // Single base template for all users
  const templates: InvoiceTemplate[] = [
    {
      id: 'base',
      name: 'Invoice Template',
      description: 'Professional invoice template with customizable design',
      category: 'base',
      htmlTemplate: '',
      cssStyles: '',
      isCustomizable: true,
      isDefault: true,
      isActive: true,
      usageCount: 0,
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
      base: {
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
      }
    };

    return defaults[templateId] || defaults.base;
  };

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-foreground mb-2">Choose Template</h2>
        <p className="text-muted-foreground">Select a template and customize it to match your brand</p>
      </div>

      {/* Search and Categories */}
      <div className="mb-6 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute h-4 w-4 text-muted-foreground" style={{ left: '20px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-background border border-border rounded-full text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all duration-200"
            style={{ paddingLeft: '52px' }}
          />
        </div>

        {/* Category Tabs */}
        <div className="flex space-x-1 bg-muted p-1 rounded-lg">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                selectedCategory === category.id
                  ? 'bg-card text-primary shadow-sm border border-border'
                  : 'text-muted-foreground hover:text-foreground hover:bg-background'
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
                ? 'border-primary ring-2 ring-primary/20 bg-primary/5'
                : 'border-border hover:border-primary/50 bg-card'
            }`}
          >
            {/* Template Preview */}
            <div className="aspect-[3/4] bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 rounded-t-lg flex items-center justify-center border-b border-border">
              <div className="text-center p-4">
                <div className="text-4xl mb-2">📄</div>
                <div className="text-sm text-slate-600 dark:text-slate-400 font-medium">{template.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-500 mt-1">{template.description}</div>
              </div>
            </div>

            {/* Template Info */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-foreground">{template.name}</h3>
                {template.isDefault && (
                  <span className="px-2 py-1 text-xs bg-primary/20 text-primary rounded-full">
                    Default
                  </span>
                )}
              </div>
              
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {template.description}
              </p>

              {/* Usage Stats */}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Used {template.usageCount} times</span>
                <span className="capitalize">{template.category}</span>
              </div>
            </div>

            {/* Selection Indicator */}
            {selectedTemplateId === template.id && (
              <div className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
              </div>
            )}

            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-primary bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 rounded-lg flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="bg-card px-4 py-2 rounded-lg shadow-lg text-primary font-medium">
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
          <h3 className="text-lg font-medium text-foreground mb-2">No templates found</h3>
          <p className="text-muted-foreground">Try adjusting your search or category filter</p>
        </div>
      )}
    </div>
  );
};

export default TemplateSelector;
