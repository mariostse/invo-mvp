import React, { useState, useCallback } from 'react';
import { motion } from 'motion/react';
import {
  FileText,
  Plus,
  Settings,
  Palette,
  Eye,
  Save,
  Edit3,
  Trash2,
  Copy,
  Star,
  StarOff,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Button, Modal, LoadingSpinner } from '../components/index';
import { TemplateManager, TemplateSelector, TemplateCustomizer, InvoiceTemplate, TemplateCustomization } from '../components/templates';
import InvoiceCustomizationPanel from '../components/InvoiceCustomizationPanel';
import useTemplateManagement from '../hooks/useTemplateManagement';

const TemplateManagementPage: React.FC = () => {
  const {
    templates,
    customTemplates,
    isLoading,
    error,
    selectedTemplate,
    selectTemplate,
    saveCustomTemplate,
    updateCustomTemplate,
    deleteCustomTemplate,
    setDefaultTemplate,
    createTemplateFromCustomization,
    clearError
  } = useTemplateManagement();

  // State for modals and forms
  const [activeTab, setActiveTab] = useState<'manager' | 'selector' | 'customizer'>('manager');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [customizingTemplate, setCustomizingTemplate] = useState<InvoiceTemplate | null>(null);
  const [customization, setCustomization] = useState<TemplateCustomization>({
    colors: { primary: '#2563eb', secondary: '#64748b', accent: '#f59e0b', background: '#ffffff' },
    typography: { fontFamily: 'inter', fontSize: 'medium', lineHeight: 1.5 },
    layout: { spacing: 'normal', alignment: 'left', sections: [] }
  });
  
  // Form states
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Handle template selection
  const handleTemplateSelect = useCallback((template: InvoiceTemplate) => {
    selectTemplate(template);
    console.log('Selected template:', template);
  }, [selectTemplate]);

  // Handle template edit
  const handleTemplateEdit = useCallback(async (template: InvoiceTemplate) => {
    try {
      const updatedTemplate = await updateCustomTemplate(template.id, {
        name: template.name,
        description: template.description,
        lastModified: new Date()
      });
      console.log('Updated template:', updatedTemplate);
    } catch (err) {
      console.error('Failed to update template:', err);
    }
  }, [updateCustomTemplate]);

  // Handle template delete
  const handleTemplateDelete = useCallback(async (templateId: string) => {
    try {
      await deleteCustomTemplate(templateId);
      console.log('Deleted template:', templateId);
    } catch (err) {
      console.error('Failed to delete template:', err);
    }
  }, [deleteCustomTemplate]);

  // Handle template save
  const handleTemplateSave = useCallback(async (template: InvoiceTemplate) => {
    try {
      const savedTemplate = await saveCustomTemplate({
        baseTemplateId: template.id,
        name: `${template.name} (Custom)`,
        description: template.description,
        customization: {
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
        }
      });
      console.log('Saved template:', savedTemplate);
    } catch (err) {
      console.error('Failed to save template:', err);
    }
  }, [saveCustomTemplate]);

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

  // Handle save customization
  const handleSaveCustomization = useCallback(async (template: InvoiceTemplate, customization: TemplateCustomization) => {
    try {
      const savedTemplate = await saveCustomTemplate({
        baseTemplateId: template.id,
        name: `${template.name} (Customized)`,
        description: `Customized version of ${template.name}`,
        customization
      });
      console.log('Saved customized template:', savedTemplate);
      setShowCustomizeModal(false);
    } catch (err) {
      console.error('Failed to save customized template:', err);
    }
  }, [saveCustomTemplate]);

  // Handle create template from customization
  const handleCreateTemplateFromCustomization = useCallback(async (customization: any) => {
    setIsSaving(true);
    setSaveError(null);
    
    try {
      const newTemplate = await createTemplateFromCustomization(
        customization,
        templateName,
        templateDescription
      );
      console.log('Created template from customization:', newTemplate);
      setShowSaveModal(false);
      setTemplateName('');
      setTemplateDescription('');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to create template');
    } finally {
      setIsSaving(false);
    }
  }, [createTemplateFromCustomization, templateName, templateDescription]);

  // Handle preview customization
  const handlePreviewCustomization = useCallback((template: InvoiceTemplate, customization: TemplateCustomization) => {
    console.log('Preview customization:', { template, customization });
  }, []);

  const tabs = [
    { id: 'manager', name: 'Template Manager', icon: FileText },
    { id: 'selector', name: 'Template Selector', icon: Eye },
    { id: 'customizer', name: 'Template Customizer', icon: Palette }
  ];

  if (isLoading && templates.length === 0) {
    return (
      <div className="min-h-screen bg-background text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <h1 className="text-3xl font-bold text-white">Template Management</h1>
          <p className="text-gray-400 mt-2">
            Manage your invoice templates, customize designs, and create new templates
          </p>
        </motion.div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-destructive" />
              <span className="text-destructive">{error}</span>
              <button
                onClick={clearError}
                className="ml-auto text-destructive hover:text-destructive/80"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Success Message */}
        {selectedTemplate && (
          <div className="mb-6 bg-success/10 border border-success/20 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-success" />
              <span className="text-success">
                Selected template: <strong>{selectedTemplate.name}</strong>
              </span>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="flex space-x-1 bg-card p-1 rounded-lg border border-border">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <IconComponent className="w-4 h-4 inline mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Tab Content */}
        <motion.div 
          className="space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          {activeTab === 'manager' && (
            <TemplateManager
              onTemplateSelect={handleTemplateSelect}
              onTemplateEdit={handleTemplateEdit}
              onTemplateDelete={handleTemplateDelete}
              onTemplateSave={handleTemplateSave}
              selectedTemplateId={selectedTemplate?.id}
            />
          )}

          {activeTab === 'selector' && (
            <TemplateSelector
              onTemplateSelect={handleTemplateSelect}
              selectedTemplateId={selectedTemplate?.id}
              showCustomizeButton={true}
              showCreateButton={true}
              onTemplateCustomize={handleTemplateCustomize}
              onTemplateCreate={() => setShowCreateModal(true)}
            />
          )}

          {activeTab === 'customizer' && (
            <div className="space-y-6">
              <div className="bg-card rounded-lg shadow-sm border border-border p-6">
                <h3 className="text-lg font-medium text-foreground mb-4">Invoice Customization</h3>
                <InvoiceCustomizationPanel
                  customization={{
                    primaryColor: '#2563eb',
                    secondaryColor: '#64748b',
                    fontFamily: 'Inter',
                    logoPosition: 'left',
                    showLogo: true,
                    showTaxNumber: true,
                    showPaymentTerms: true,
                    showNotes: true,
                    showItemCodes: false,
                    showCompanyAddress: true,
                    showWebsite: true,
                    showContactInfo: true
                  }}
                  onChange={(customization: any) => {
                    console.log('Customization changed:', customization);
                  }}
                  onSaveTemplate={(customization: any) => {
                    console.log('Save template:', customization);
                    setShowSaveModal(true);
                  }}
                />
              </div>
            </div>
          )}
        </motion.div>

        {/* Create Template Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create New Template"
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Template Name
              </label>
              <input
                type="text"
                placeholder="Enter template name..."
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                style={{ backgroundColor: '#4A5568' }}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Description
              </label>
              <input
                type="text"
                placeholder="Enter template description..."
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                style={{ backgroundColor: '#4A5568' }}
              />
            </div>
            
            {saveError && (
              <div className="flex items-center space-x-2 text-destructive">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">{saveError}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-border">
            <button
              onClick={() => setShowCreateModal(false)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button
              onClick={() => handleCreateTemplateFromCustomization({})}
              disabled={!templateName.trim() || isSaving}
              className="btn btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>Create Template</span>
            </button>
          </div>
        </Modal>

        {/* Save Template Modal */}
        <Modal
          isOpen={showSaveModal}
          onClose={() => setShowSaveModal(false)}
          title="Save Template"
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Template Name
              </label>
              <input
                type="text"
                placeholder="Enter template name..."
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <input
                type="text"
                placeholder="Enter template description..."
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            {saveError && (
              <div className="flex items-center space-x-2 text-red-600">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">{saveError}</span>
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
              onClick={() => handleCreateTemplateFromCustomization({})}
              disabled={!templateName.trim() || isSaving}
              className="flex items-center space-x-2"
            >
              {isSaving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save Template</span>
            </Button>
          </div>
        </Modal>

        {/* Template Customizer Modal */}
        {customizingTemplate && (
          <TemplateCustomizer
            template={customizingTemplate}
            customization={customization}
            onCustomizationChange={setCustomization}
            onSave={handleSaveCustomization}
            onPreview={handlePreviewCustomization}
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default TemplateManagementPage;
