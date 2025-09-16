import React, { useState } from 'react';
import { Palette, Type, Image, Settings, Save, Plus } from 'lucide-react';

interface InvoiceCustomizationPanelProps {
  customization: {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    logoPosition: string;
    showLogo: boolean;
    showTaxNumber: boolean;
    showPaymentTerms: boolean;
    showNotes: boolean;
    showItemCodes: boolean;
    showCompanyAddress: boolean;
    showWebsite: boolean;
    showContactInfo: boolean;
  };
  onChange: (customization: any) => void;
  onSaveTemplate?: (customization: any) => void;
}

const InvoiceCustomizationPanel: React.FC<InvoiceCustomizationPanelProps> = ({
  customization,
  onChange,
  onSaveTemplate
}) => {
  const [activeSection, setActiveSection] = useState<string>('colors');

  const updateCustomization = (updates: Partial<typeof customization>) => {
    onChange({ ...customization, ...updates });
  };

  const sections = [
    { id: 'colors', name: 'Colors', icon: Palette },
    { id: 'typography', name: 'Typography', icon: Type },
    { id: 'logo', name: 'Logo', icon: Image },
    { id: 'layout', name: 'Layout', icon: Settings }
  ];

  const fontFamilies = [
    { value: 'Inter', label: 'Inter', preview: 'Inter' },
    { value: 'Roboto', label: 'Roboto', preview: 'Roboto' },
    { value: 'Open Sans', label: 'Open Sans', preview: 'Open Sans' },
    { value: 'Lato', label: 'Lato', preview: 'Lato' },
    { value: 'Montserrat', label: 'Montserrat', preview: 'Montserrat' },
    { value: 'Poppins', label: 'Poppins', preview: 'Poppins' },
    { value: 'Source Sans Pro', label: 'Source Sans Pro', preview: 'Source Sans Pro' },
    { value: 'Nunito', label: 'Nunito', preview: 'Nunito' }
  ];

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Customize Invoice</h2>
            <p className="text-muted-foreground">Personalize your invoice design</p>
          </div>
          {onSaveTemplate && (
            <button
              onClick={() => onSaveTemplate(customization)}
              className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Template</span>
            </button>
          )}
        </div>
      </div>

      {/* Section Navigation */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg mb-6">
        {sections.map((section) => {
          const IconComponent = section.icon;
          return (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeSection === section.id
                  ? 'bg-card text-primary shadow-sm border border-border'
                  : 'text-muted-foreground hover:text-foreground hover:bg-background'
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
            <h3 className="text-lg font-medium text-foreground">Color Scheme</h3>
            
            <div className="grid grid-cols-1 gap-4">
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
                <p className="text-xs text-muted-foreground mt-1">Used for secondary text and elements</p>
              </div>
            </div>
          </div>
        )}

        {/* Typography Section */}
        {activeSection === 'typography' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Font Family</h3>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Font Family
              </label>
              <select
                value={customization.fontFamily}
                onChange={(e) => updateCustomization({ fontFamily: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
              >
                {fontFamilies.map((font) => (
                  <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
                    {font.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-1">Choose the font family for your invoice</p>
            </div>
          </div>
        )}

        {/* Logo Section */}
        {activeSection === 'logo' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Logo Settings</h3>
            
            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={customization.showLogo}
                  onChange={(e) => updateCustomization({ showLogo: e.target.checked })}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium text-foreground">Show Logo</span>
              </label>
              <p className="text-xs text-muted-foreground mt-1">Display your company logo on the invoice</p>
            </div>

            {customization.showLogo && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Logo Position
                </label>
                <select
                  value={customization.logoPosition}
                  onChange={(e) => updateCustomization({ logoPosition: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
                <p className="text-xs text-muted-foreground mt-1">Position of the logo on the invoice</p>
              </div>
            )}
          </div>
        )}

        {/* Layout Section */}
        {activeSection === 'layout' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Layout Options</h3>
            
            <div className="space-y-3">
              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={customization.showTaxNumber}
                    onChange={(e) => updateCustomization({ showTaxNumber: e.target.checked })}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Show Tax Number</span>
                </label>
              </div>

              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={customization.showPaymentTerms}
                    onChange={(e) => updateCustomization({ showPaymentTerms: e.target.checked })}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Show Payment Terms</span>
                </label>
              </div>

              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={customization.showNotes}
                    onChange={(e) => updateCustomization({ showNotes: e.target.checked })}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Show Notes Section</span>
                </label>
              </div>

              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={customization.showCompanyAddress}
                    onChange={(e) => updateCustomization({ showCompanyAddress: e.target.checked })}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Show Company Address</span>
                </label>
              </div>

              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={customization.showWebsite}
                    onChange={(e) => updateCustomization({ showWebsite: e.target.checked })}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Show Website</span>
                </label>
              </div>

              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={customization.showContactInfo}
                    onChange={(e) => updateCustomization({ showContactInfo: e.target.checked })}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-foreground">Show Contact Info</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceCustomizationPanel;
