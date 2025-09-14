import React, { useState } from 'react';
import TemplateSelector from '../components/pdf/TemplateSelector';
import CustomizationPanel from '../components/pdf/CustomizationPanel';
import PDFPreviewModal from '../components/pdf/PDFPreviewModal';
import useTemplateCustomization from '../hooks/useTemplateCustomization';

const TemplateCustomization: React.FC = () => {
  const {
    templates,
    selectedTemplate,
    customization,
    previewLoading,
    companyProfile,
    selectTemplate,
    updateCustomization,
    generatePreview,
    saveCustomTemplate
  } = useTemplateCustomization();

  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'templates' | 'customize'>('templates');

  const handleTemplateSelect = (templateId: string) => {
    selectTemplate(templateId);
    setActiveTab('customize');
  };

  const handleCustomizationChange = (newCustomization: any) => {
    updateCustomization(newCustomization);
  };

  const handlePreview = () => {
    setShowPreviewModal(true);
  };

  const handleSaveTemplate = async () => {
    try {
      await saveCustomTemplate('My Custom Template');
      // Show success message
      console.log('Template saved successfully!');
    } catch (error) {
      console.error('Failed to save template:', error);
    }
  };

  const handleClosePreview = () => {
    setShowPreviewModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Template Customization</h1>
                <p className="mt-2 text-gray-600">
                  Choose and customize your invoice templates to match your brand
                </p>
              </div>
              
              {/* Company Profile Quick Actions */}
              {companyProfile && (
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{companyProfile.name}</p>
                    <p className="text-xs text-gray-500">{companyProfile.email}</p>
                  </div>
                  <button className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors duration-200">
                    Edit Profile
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-white p-1 rounded-lg shadow-sm border border-gray-200">
            <button
              onClick={() => setActiveTab('templates')}
              className={`flex-1 px-6 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'templates'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              🎨 Choose Template
            </button>
            <button
              onClick={() => setActiveTab('customize')}
              disabled={!selectedTemplate}
              className={`flex-1 px-6 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'customize'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : !selectedTemplate
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              ⚙️ Customize
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-8">
          {activeTab === 'templates' && (
            <TemplateSelector
              selectedTemplateId={selectedTemplate?.id || ''}
              customization={customization}
              onTemplateSelect={handleTemplateSelect}
              onCustomizationChange={handleCustomizationChange}
              previewData={{}}
            />
          )}

          {activeTab === 'customize' && selectedTemplate && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Customization Panel */}
              <div className="lg:col-span-2">
                <CustomizationPanel
                  customization={customization}
                  onChange={handleCustomizationChange}
                  onPreview={handlePreview}
                  onSave={handleSaveTemplate}
                />
              </div>

              {/* Template Info Sidebar */}
              <div className="space-y-6">
                {/* Selected Template Info */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Selected Template</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="text-2xl">
                          {selectedTemplate.category === 'modern' && '✨'}
                          {selectedTemplate.category === 'classic' && '🏛️'}
                          {selectedTemplate.category === 'minimal' && '⚪'}
                          {selectedTemplate.category === 'custom' && '🔧'}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{selectedTemplate.name}</h4>
                          <p className="text-sm text-gray-500 capitalize">{selectedTemplate.category}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{selectedTemplate.description}</p>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Usage Count</span>
                        <span className="font-medium text-gray-900">{selectedTemplate.usageCount}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm mt-2">
                        <span className="text-gray-500">Last Used</span>
                        <span className="font-medium text-gray-900">
                          {(selectedTemplate as any).lastUsed 
                            ? new Date((selectedTemplate as any).lastUsed).toLocaleDateString()
                            : 'Never'
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                  
                  <div className="space-y-3">
                    <button
                      onClick={handlePreview}
                      disabled={previewLoading}
                      className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                    >
                      {previewLoading ? 'Generating...' : 'Preview Template'}
                    </button>
                    
                    <button
                      onClick={() => setActiveTab('templates')}
                      className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                    >
                      Choose Different Template
                    </button>
                  </div>
                </div>

                {/* Customization Summary */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Customization Summary</h3>
                  
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Primary Color</span>
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: customization.primaryColor }}
                        />
                        <span className="font-mono text-xs">{customization.primaryColor}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Font Family</span>
                      <span className="font-medium text-gray-900">{customization.fontFamily}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Logo Position</span>
                      <span className="font-medium text-gray-900 capitalize">{customization.logoPosition}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Show Logo</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        customization.showLogo 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {customization.showLogo ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PDF Preview Modal */}
      {selectedTemplate && (
        <PDFPreviewModal
          isOpen={showPreviewModal}
          onClose={handleClosePreview}
          invoiceId="INV-2024-001"
          templateId={selectedTemplate.id}
          customization={customization}
        />
      )}
    </div>
  );
};

export default TemplateCustomization;
