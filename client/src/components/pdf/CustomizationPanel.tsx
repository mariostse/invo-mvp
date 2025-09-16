import React, { useState } from 'react';

interface Customization {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  fontSize: string;
  logoPosition: string;
  logoSize: string;
  showLogo: boolean;
  showTaxNumber: boolean;
  showPaymentTerms: boolean;
  showNotes: boolean;
  showItemCodes: boolean;
  showCompanyAddress: boolean;
  customFooterText: string;
  showWebsite: boolean;
  showContactInfo: boolean;
  watermarkText: string;
  watermarkOpacity: number;
}

interface CustomizationPanelProps {
  customization: Customization;
  onChange: (customization: Customization) => void;
  onPreview: () => void;
  onSave: () => void;
}

const CustomizationPanel: React.FC<CustomizationPanelProps> = ({
  customization,
  onChange,
  onPreview,
  onSave
}) => {
  const [activeSection, setActiveSection] = useState<string>('colors');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [customTemplateName, setCustomTemplateName] = useState('');
  const [customTemplateDescription, setCustomTemplateDescription] = useState('');

  const updateCustomization = (updates: Partial<Customization>) => {
    onChange({ ...customization, ...updates });
  };

  const resetToDefaults = () => {
    const defaults: Customization = {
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
    };
    onChange(defaults);
  };

  const handleSaveCustomTemplate = () => {
    if (customTemplateName.trim() && customTemplateDescription.trim()) {
      onSave();
      setShowSaveModal(false);
      setCustomTemplateName('');
      setCustomTemplateDescription('');
    }
  };

  const sections = [
    { id: 'colors', name: 'Colors', icon: '🎨' },
    { id: 'typography', name: 'Typography', icon: '🔤' },
    { id: 'logo', name: 'Logo', icon: '🖼️' },
    { id: 'layout', name: 'Layout', icon: '📐' },
    { id: 'footer', name: 'Footer', icon: '📝' },
    { id: 'watermark', name: 'Watermark', icon: '💧' }
  ];

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Customize Template</h2>
          <p className="text-muted-foreground">Make it uniquely yours</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={resetToDefaults}
            className="px-4 py-2 text-sm font-medium text-foreground bg-muted border border-border rounded-lg hover:bg-muted/80 transition-colors duration-200"
          >
            Reset
          </button>
          <button
            onClick={onPreview}
            className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors duration-200"
          >
            Preview
          </button>
          <button
            onClick={() => setShowSaveModal(true)}
            className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors duration-200"
          >
            Save Template
          </button>
        </div>
      </div>

      {/* Section Navigation */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg mb-6">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeSection === section.id
                ? 'bg-card text-primary shadow-sm border border-border'
                : 'text-muted-foreground hover:text-foreground hover:bg-background'
            }`}
          >
            <span className="mr-2">{section.icon}</span>
            {section.name}
          </button>
        ))}
      </div>

      {/* Section Content */}
      <div className="space-y-6">
        {/* Colors Section */}
        {activeSection === 'colors' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Color Scheme</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Primary Color
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={customization.primaryColor}
                    onChange={(e) => updateCustomization({ primaryColor: e.target.value })}
                    className="w-12 h-10 border border-border rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={customization.primaryColor}
                    onChange={(e) => updateCustomization({ primaryColor: e.target.value })}
                    className="flex-1 px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                    placeholder="#3B82F6"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Used for headers and accents</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Secondary Color
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={customization.secondaryColor}
                    onChange={(e) => updateCustomization({ secondaryColor: e.target.value })}
                    className="w-12 h-10 border border-border rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={customization.secondaryColor}
                    onChange={(e) => updateCustomization({ secondaryColor: e.target.value })}
                    className="flex-1 px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                    placeholder="#6B7280"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Used for borders and subtle elements</p>
              </div>
            </div>

            {/* Color Presets */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Quick Color Presets
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { name: 'Blue', primary: '#3B82F6', secondary: '#6B7280' },
                  { name: 'Green', primary: '#10B981', secondary: '#6B7280' },
                  { name: 'Purple', primary: '#8B5CF6', secondary: '#6B7280' },
                  { name: 'Red', primary: '#EF4444', secondary: '#6B7280' },
                  { name: 'Orange', primary: '#F59E0B', secondary: '#6B7280' }
                ].map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => updateCustomization({
                      primaryColor: preset.primary,
                      secondaryColor: preset.secondary
                    })}
                    className="p-2 text-xs border border-gray-200 rounded-lg hover:border-border transition-colors duration-200"
                  >
                    <div className="flex items-center space-x-1 mb-1">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: preset.primary }}
                      />
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: preset.secondary }}
                      />
                    </div>
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Typography Section */}
        {activeSection === 'typography' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Typography</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Font Family
                </label>
                <select
                  value={customization.fontFamily}
                  onChange={(e) => updateCustomization({ fontFamily: e.target.value as any })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                >
                  <option value="Inter">Inter - Modern & Clean</option>
                  <option value="Roboto">Roboto - Professional</option>
                  <option value="Open Sans">Open Sans - Friendly</option>
                  <option value="Playfair Display">Playfair Display - Elegant</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Font Size
                </label>
                <select
                  value={customization.fontSize}
                  onChange={(e) => updateCustomization({ fontSize: e.target.value as any })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                >
                  <option value="small">Small (12px)</option>
                  <option value="medium">Medium (14px)</option>
                  <option value="large">Large (16px)</option>
                </select>
              </div>
            </div>

            {/* Font Preview */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-foreground mb-2">
                Preview
              </label>
              <div 
                className="text-lg"
                style={{ 
                  fontFamily: `'${customization.fontFamily}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`,
                  fontSize: customization.fontSize === 'small' ? '12px' : 
                           customization.fontSize === 'medium' ? '14px' : '16px'
                }}
              >
                The quick brown fox jumps over the lazy dog
              </div>
            </div>
          </div>
        )}

        {/* Logo Section */}
        {activeSection === 'logo' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Logo Settings</h3>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="showLogo"
                  checked={customization.showLogo}
                  onChange={(e) => updateCustomization({ showLogo: e.target.checked })}
                  className="w-4 h-4 text-blue-600 border-border rounded focus:ring-primary"
                />
                <label htmlFor="showLogo" className="text-sm font-medium text-foreground">
                  Show company logo
                </label>
              </div>

              {customization.showLogo && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Logo Position
                      </label>
                      <select
                        value={customization.logoPosition}
                        onChange={(e) => updateCustomization({ logoPosition: e.target.value as any })}
                        className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Logo Size
                      </label>
                      <select
                        value={customization.logoSize}
                        onChange={(e) => updateCustomization({ logoSize: e.target.value as any })}
                        className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                      >
                        <option value="small">Small (60px)</option>
                        <option value="medium">Medium (80px)</option>
                        <option value="large">Large (100px)</option>
                      </select>
                    </div>
                  </div>

                  {/* Logo Upload */}
                  <div className="p-4 border-2 border-dashed border-border rounded-lg text-center">
                    <div className="text-4xl mb-2">📁</div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Drag and drop your logo here, or click to browse
                    </p>
                    <button className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors duration-200">
                      Choose File
                    </button>
                    <p className="text-xs text-muted-foreground mt-2">
                      PNG, JPG, or SVG up to 2MB
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Layout Section */}
        {activeSection === 'layout' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Layout Options</h3>
            
            <div className="space-y-3">
              {[
                { id: 'showTaxNumber', label: 'Show Tax Number', description: 'Display company tax identification number' },
                { id: 'showPaymentTerms', label: 'Show Payment Terms', description: 'Display payment terms and conditions' },
                { id: 'showItemCodes', label: 'Show Item Codes', description: 'Display product/service codes in line items' },
                { id: 'showCompanyAddress', label: 'Show Company Address', description: 'Display full company address information' }
              ].map((option) => (
                <div key={option.id} className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    id={option.id}
                    checked={customization[option.id as keyof Customization] as boolean}
                    onChange={(e) => updateCustomization({ [option.id]: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-border rounded focus:ring-primary mt-1"
                  />
                  <div>
                    <label htmlFor={option.id} className="text-sm font-medium text-foreground">
                      {option.label}
                    </label>
                    <p className="text-xs text-muted-foreground">{option.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Section */}
        {activeSection === 'footer' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Footer Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Custom Footer Text
                </label>
                <textarea
                  value={customization.customFooterText}
                  onChange={(e) => updateCustomization({ customFooterText: e.target.value })}
                  placeholder="Enter custom footer text..."
                  rows={3}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                />
              </div>

              <div className="space-y-3">
                {[
                  { id: 'showWebsite', label: 'Show Website', description: 'Display company website in footer' },
                  { id: 'showContactInfo', label: 'Show Contact Info', description: 'Display contact information in footer' }
                ].map((option) => (
                  <div key={option.id} className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id={option.id}
                      checked={customization[option.id as keyof Customization] as boolean}
                      onChange={(e) => updateCustomization({ [option.id]: e.target.checked })}
                      className="w-4 h-4 text-blue-600 border-border rounded focus:ring-primary mt-1"
                    />
                    <div>
                      <label htmlFor={option.id} className="text-sm font-medium text-foreground">
                        {option.label}
                      </label>
                      <p className="text-xs text-muted-foreground">{option.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Watermark Section */}
        {activeSection === 'watermark' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Draft Watermark</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Watermark Text
                </label>
                <input
                  type="text"
                  value={customization.watermarkText}
                  onChange={(e) => updateCustomization({ watermarkText: e.target.value })}
                  placeholder="DRAFT"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                />
                <p className="text-xs text-muted-foreground mt-1">Leave empty to disable watermark</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Watermark Opacity: {customization.watermarkOpacity}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={customization.watermarkOpacity}
                  onChange={(e) => updateCustomization({ watermarkOpacity: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Transparent</span>
                  <span>Opaque</span>
                </div>
              </div>

              {/* Watermark Preview */}
              {customization.watermarkText && (
                <div className="p-4 bg-gray-50 rounded-lg relative overflow-hidden">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Preview
                  </label>
                  <div className="text-center">
                    <div 
                      className="text-6xl font-bold text-gray-300 transform -rotate-45"
                      style={{ opacity: (customization.watermarkOpacity ?? 10) / 100 }}
                    >
                      {customization.watermarkText}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Save Custom Template Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-medium text-foreground mb-4">Save Custom Template</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Template Name
                </label>
                <input
                  type="text"
                  value={customTemplateName}
                  onChange={(e) => setCustomTemplateName(e.target.value)}
                  placeholder="My Custom Template"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description
                </label>
                <textarea
                  value={customTemplateDescription}
                  onChange={(e) => setCustomTemplateDescription(e.target.value)}
                  placeholder="Describe your custom template..."
                  rows={3}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowSaveModal(false)}
                className="flex-1 px-4 py-2 text-sm font-medium text-foreground bg-gray-100 border border-border rounded-lg hover:bg-gray-200 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCustomTemplate}
                disabled={!customTemplateName.trim() || !customTemplateDescription.trim()}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Save Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomizationPanel;
