import React, { useState } from 'react';
import { motion } from 'motion/react';
import Layout from '../components/NewLayout';
import InvoiceCreatorSplitScreen from './InvoiceCreatorSplitScreen';
import InvoiceDesigner from './InvoiceDesigner';
import InvoiceEdit from './InvoiceEdit';

const InvoiceCreationTestPage: React.FC = () => {
  const [activeInterface, setActiveInterface] = useState('split-screen');

  const interfaces = [
    {
      id: 'split-screen',
      name: 'InvoiceCreatorSplitScreen',
      description: 'Modern split-screen interface with live preview',
      component: InvoiceCreatorSplitScreen,
      route: '/invoices/new (Currently Active)'
    },
    {
      id: 'designer',
      name: 'InvoiceDesigner',
      description: 'Invoice designer interface',
      component: InvoiceDesigner,
      route: 'Not routed (Unused)'
    },
    {
      id: 'edit',
      name: 'InvoiceEdit',
      description: 'Invoice editing interface',
      component: InvoiceEdit,
      route: '/invoices/:id/edit (For editing existing invoices)'
    }
  ];

  const activeInterfaceData = interfaces.find(iface => iface.id === activeInterface);
  const ActiveComponent = activeInterfaceData?.component;

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="bg-card border-b border-border">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-white mb-2">Invoice Creation Interface Test</h1>
            <p className="text-gray-400 mb-6">
              Test and compare all invoice creation interfaces to decide which one to keep
            </p>

            {/* Interface Selector */}
            <div className="flex flex-wrap gap-3 mb-6">
              {interfaces.map((iface) => (
                <button
                  key={iface.id}
                  onClick={() => setActiveInterface(iface.id)}
                  className={`px-4 py-3 rounded-lg border-2 transition-all duration-200 min-w-[200px] ${
                    activeInterface === iface.id
                      ? 'bg-green-600 border-green-600 text-white shadow-lg'
                      : 'bg-card border-border text-white hover:bg-bg-hover hover:border-primary/70 hover:shadow-md'
                  }`}
                >
                  <div className="text-left">
                    <div className="font-semibold text-base">{iface.name}</div>
                    <div className="text-sm opacity-90 mt-1">{iface.route}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Current Interface Info */}
            <motion.div
              key={activeInterface}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-bg-hover border-2 border-border rounded-lg p-6"
            >
              <h3 className="text-xl font-bold text-white mb-3">
                Currently Testing: {activeInterfaceData?.name}
              </h3>
              <p className="text-gray-300 mb-3 text-lg">{activeInterfaceData?.description}</p>
              <p className="text-sm text-gray-400 font-medium">
                Route: {activeInterfaceData?.route}
              </p>
            </motion.div>
          </div>
        </div>

        {/* Interface Container */}
        <div className="relative">
          <motion.div
            key={activeInterface}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            {ActiveComponent && (
              <div className="invoice-interface-container">
                <ActiveComponent />
              </div>
            )}
          </motion.div>
        </div>

        {/* Comparison Notes */}
        <div className="fixed bottom-4 right-4 bg-card border-2 border-border rounded-lg p-5 max-w-sm shadow-xl">
          <h4 className="text-white font-bold mb-3 text-lg">Test Notes</h4>
          <div className="text-sm text-gray-300 space-y-2">
            <p className="flex items-start">
              <span className="text-primary mr-2">•</span>
              Test each interface thoroughly
            </p>
            <p className="flex items-start">
              <span className="text-primary mr-2">•</span>
              Check responsiveness on mobile
            </p>
            <p className="flex items-start">
              <span className="text-primary mr-2">•</span>
              Verify theming consistency
            </p>
            <p className="flex items-start">
              <span className="text-primary mr-2">•</span>
              Test functionality and UX
            </p>
            <p className="flex items-start">
              <span className="text-primary mr-2">•</span>
              Compare performance
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default InvoiceCreationTestPage;
