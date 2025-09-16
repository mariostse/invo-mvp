import React, { useState, useCallback, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Palette,
  Type,
  Layout,
  Settings,
  Save,
  X,
  RotateCcw,
  Eye,
  Download,
  AlertCircle,
  Check,
  Sparkles,
  Zap,
  BookOpen
} from 'lucide-react';
import { Button, Input, Select, Modal, Tooltip, LoadingSpinner } from '../index';
import { InvoiceTemplate, TemplateCustomization } from './TemplateManager';

interface TemplateCustomizerProps {
  template: InvoiceTemplate;
  customization: TemplateCustomization;
  onCustomizationChange: (customization: TemplateCustomization) => void;
  onSave?: (template: InvoiceTemplate, customization: TemplateCustomization) => void;
  onPreview?: (template: InvoiceTemplate, customization: TemplateCustomization) => void;
  onReset?: () => void;
  isOpen: boolean;
  onClose: () => void;
}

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

export const TemplateCustomizer: React.FC<TemplateCustomizerProps> = ({
  template,
  customization,
  onCustomizationChange,
  onSave,
  onPreview,
  onReset,
  isOpen,
  onClose
}) => {
  const [activeSection, setActiveSection] = useState<'colors' | 'typography' | 'layout' | 'sections'>('colors');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalCustomization, setOriginalCustomization] = useState<TemplateCustomization>(customization);

  // Track changes
  useEffect(() => {
    const hasChanges = JSON.stringify(customization) !== JSON.stringify(originalCustomization);
    setHasChanges(hasChanges);
  }, [customization, originalCustomization]);

  // Update customization
  const updateCustomization = useCallback((updates: Partial<TemplateCustomization>) => {
    const newCustomization = { ...customization, ...updates };
    onCustomizationChange(newCustomization);
  }, [customization, onCustomizationChange]);

  // Handle color palette selection
  const handleColorPaletteSelect = useCallback((palette: typeof colorPalettes[0]) => {
    updateCustomization({
      colors: {
        ...customization.colors,
        primary: palette.primary,
        secondary: palette.secondary,
        accent: palette.accent
      }
    });
  }, [customization.colors, updateCustomization]);

  // Handle font selection
  const handleFontSelect = useCallback((fontFamily: string) => {
    updateCustomization({
      typography: { ...customization.typography, fontFamily }
    });
  }, [customization.typography, updateCustomization]);

  // Handle section toggle
  const handleSectionToggle = useCallback((section: string, enabled: boolean) => {
    const sections = enabled 
      ? [...customization.layout.sections, section]
      : customization.layout.sections.filter(s => s !== section);
    
    updateCustomization({
      layout: { ...customization.layout, sections }
    });
  }, [customization.layout, updateCustomization]);

  // Handle save
  const handleSave = useCallback(async () => {
    if (!onSave) return;

    setIsLoading(true);
    setError(null);

    try {
      await onSave(template, customization);
      setOriginalCustomization(customization);
      setHasChanges(false);
    } catch (err) {
      setError('Failed to save customization');
    } finally {
      setIsLoading(false);
    }
  }, [template, customization, onSave]);

  // Handle preview
  const handlePreview = useCallback(() => {
    onPreview?.(template, customization);
  }, [template, customization, onPreview]);

  // Handle reset
  const handleReset = useCallback(() => {
    onCustomizationChange(originalCustomization);
    setHasChanges(false);
    onReset?.();
  }, [originalCustomization, onCustomizationChange, onReset]);

  const sections = [
    { id: 'colors', name: 'Colors', icon: Palette },
    { id: 'typography', name: 'Typography', icon: Type },
    { id: 'layout', name: 'Layout', icon: Layout },
    { id: 'sections', name: 'Sections', icon: Settings }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Customize: ${template.name}`}
      size="xl"
    >
      <div className="space-y-6">
        {/* Section Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {sections.map((section) => {
            const IconComponent = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id as any)}
                className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  activeSection === section.id
                    ? 'bg-white text-blue-600 shadow-sm border border-gray-200'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <IconComponent className="w-4 h-4 inline mr-2" />
                {section.name}
              </button>
            );
          })}
        </div>

        {/* Section Content */}
        <div className="space-y-6">
          {/* Colors Section */}
          {activeSection === 'colors' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Color Scheme</h3>
              
              {/* Color Palettes */}
              <div>
                <h4 className="text-md font-medium text-gray-700 mb-3">Quick Palettes</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {colorPalettes.map((palette) => (
                    <div
                      key={palette.name}
                      className="cursor-pointer p-3 border rounded-lg hover:border-blue-500 transition-colors"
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
              </div>
              
              {/* Custom Color Inputs */}
              <div>
                <h4 className="text-md font-medium text-gray-700 mb-3">Custom Colors</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Primary</label>
                    <Input
                      type="color"
                      value={customization.colors.primary}
                      onChange={(e) => updateCustomization({
                        colors: { ...customization.colors, primary: e.target.value }
                      })}
                      className="w-full h-10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Secondary</label>
                    <Input
                      type="color"
                      value={customization.colors.secondary}
                      onChange={(e) => updateCustomization({
                        colors: { ...customization.colors, secondary: e.target.value }
                      })}
                      className="w-full h-10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Accent</label>
                    <Input
                      type="color"
                      value={customization.colors.accent}
                      onChange={(e) => updateCustomization({
                        colors: { ...customization.colors, accent: e.target.value }
                      })}
                      className="w-full h-10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Background</label>
                    <Input
                      type="color"
                      value={customization.colors.background}
                      onChange={(e) => updateCustomization({
                        colors: { ...customization.colors, background: e.target.value }
                      })}
                      className="w-full h-10"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Typography Section */}
          {activeSection === 'typography' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Typography</h3>
              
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
                    onChange={(value) => updateCustomization({
                      typography: { ...customization.typography, fontSize: value as string }
                    })}
                    options={[
                      { value: 'small', label: 'Small' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'large', label: 'Large' }
                    ]}
                  />
                </div>
              </div>

              {/* Font Preview */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Font Preview</h4>
                <div 
                  className="text-lg"
                  style={{ 
                    fontFamily: `'${customization.typography.fontFamily}', sans-serif`,
                    fontSize: customization.typography.fontSize === 'small' ? '14px' : 
                             customization.typography.fontSize === 'medium' ? '16px' : '18px'
                  }}
                >
                  <div className="font-bold mb-2">Company Name</div>
                  <div className="text-gray-600 mb-2">Professional Invoice Template</div>
                  <div className="text-sm">Invoice #INV-001 • January 1, 2024 • $1,000.00</div>
                </div>
              </div>
            </div>
          )}

          {/* Layout Section */}
          {activeSection === 'layout' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Layout & Spacing</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Spacing</label>
                  <Select
                    value={customization.layout.spacing}
                    onChange={(value) => updateCustomization({
                      layout: { ...customization.layout, spacing: value as string }
                    })}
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
                    onChange={(value) => updateCustomization({
                      layout: { ...customization.layout, alignment: value as string }
                    })}
                    options={[
                      { value: 'left', label: 'Left' },
                      { value: 'center', label: 'Center' },
                      { value: 'right', label: 'Right' }
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Sections Section */}
          {activeSection === 'sections' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Visible Sections</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(template.sections).map(([section, enabled]) => (
                  <label key={section} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={customization.layout.sections.includes(section)}
                      onChange={(e) => handleSectionToggle(section, e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 capitalize">
                      {section.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Preview */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">Live Preview</h3>
          <div 
            className="bg-white border border-gray-200 rounded-lg p-6"
            style={{
              backgroundColor: customization.colors.background,
              fontFamily: `'${customization.typography.fontFamily}', sans-serif`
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

        {/* Error Display */}
        {error && (
          <div className="flex items-center space-x-2 text-red-600">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        )}
      </div>
      
      {/* Modal Actions */}
      <div className="flex items-center justify-between pt-6 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          {hasChanges && (
            <Button
              variant="outline"
              onClick={handleReset}
              className="flex items-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </Button>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          
          <Button
            variant="outline"
            onClick={handlePreview}
            className="flex items-center space-x-2"
          >
            <Eye className="w-4 h-4" />
            <span>Preview</span>
          </Button>
          
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={!hasChanges || isLoading}
            className="flex items-center space-x-2"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save Changes</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default TemplateCustomizer;
