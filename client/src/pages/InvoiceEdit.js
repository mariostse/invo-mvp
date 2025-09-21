import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Save, 
  Eye, 
  EyeOff, 
  Plus, 
  Trash2, 
  Search, 
  UserPlus,
  DollarSign,
  FileText,
  ArrowLeft,
  X,
  AlertCircle
} from 'lucide-react';
import { useCustomers } from '../contexts/CustomerContext';
import { useCompany } from '../contexts/CompanyContext';
import Layout from '../components/NewLayout';
import PageHeader from '../components/PageHeader';

const InvoiceEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, fetchCustomers } = useCustomers();
  const { companyProfile } = useCompany();
  
  // Form state
  const [formData, setFormData] = useState({
    customerId: '',
    dueDate: '',
    notes: '',
    lineItems: [
      { id: 1, description: '', quantity: 1, rate: 0, tax: false, amount: 0, showHours: true, mode: 'hourly' }
    ]
  });

  // UI state
  const [showPreview, setShowPreview] = useState(true);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nextItemMode, setNextItemMode] = useState('hourly'); // controls mode for the next item to be added
  const [activeItemId, setActiveItemId] = useState(null); // tracks which item is active
  // Stable preview invoice tag (only for UI). Real number is assigned by backend on save
  const [previewInvoiceTag] = useState(() => `#${Math.random().toString(36).substr(2, 9).toUpperCase()}`);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
    fetchInvoice();
  }, [fetchCustomers, id]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.customer-dropdown')) {
        setShowCustomerDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchInvoice = async () => {
    try {
      setInitialLoading(true);
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';
      const base = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
      const token = localStorage.getItem('authToken');
      
      const response = await fetch(`${base}/invoices/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const invoice = data.data;
        
        // Populate form with existing invoice data
        setFormData({
          customerId: invoice.customerId,
          dueDate: invoice.dueDate,
          notes: invoice.notes || '',
          lineItems: invoice.lineItems?.map((item, index) => ({
            id: item.id || index + 1,
            description: item.description,
            quantity: Number(item.quantity) || 1,
            rate: Number(item.rate) || 0,
            tax: item.tax,
            amount: Number(item.amount) || 0,
            showHours: true, // Default to hourly mode
            mode: 'hourly' // Default to hourly mode
          })) || [{ id: 1, description: '', quantity: 1, rate: 0, tax: false, amount: 0, showHours: true, mode: 'hourly' }]
        });
        
        setCustomerSearch(invoice.customer?.name || '');
        // Set the first item as active by default
        if (invoice.lineItems?.length > 0) {
          setActiveItemId(invoice.lineItems[0].id || 1);
        }
      } else {
        const responseText = await response.text();
        console.error('Failed to fetch invoice:', response.status, responseText);
        throw new Error('Failed to fetch invoice');
      }
    } catch (error) {
      console.error('Error fetching invoice:', error);
      setError('Failed to load invoice');
    } finally {
      setInitialLoading(false);
    }
  };

  // Calculate totals
  const calculateTotals = () => {
    const subtotal = formData.lineItems.reduce((sum, item) => sum + item.amount, 0);
    const taxAmount = formData.lineItems
      .filter(item => item.tax)
      .reduce((sum, item) => sum + (item.amount * 0.1), 0); // 10% tax
    const total = subtotal + taxAmount;
    
    return { subtotal, taxAmount, total };
  };

  // Line item handlers
  const addLineItem = () => {
    const newId = Math.max(...formData.lineItems.map(item => item.id)) + 1;
    setFormData(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { 
        id: newId, 
        description: 'New Service', 
        quantity: 1, 
        rate: 0, 
        tax: false, 
        amount: 0,
        showHours: nextItemMode === 'hourly',
        mode: nextItemMode
      }]
    }));
    // Make the new item active
    setActiveItemId(newId);
  };

  const removeLineItem = (id) => {
    if (formData.lineItems.length > 1) {
      setFormData(prev => ({
        ...prev,
        lineItems: prev.lineItems.filter(item => item.id !== id)
      }));
      // If we're removing the active item, clear active state
      if (activeItemId === id) {
        setActiveItemId(null);
      }
    }
  };

  const updateLineItem = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems.map(item => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          // Recalculate amount
          if (field === 'quantity' || field === 'rate' || field === 'mode') {
            updatedItem.amount = (updatedItem.mode === 'hourly')
              ? (updatedItem.quantity * updatedItem.rate)
              : updatedItem.rate;
          }
          return updatedItem;
        }
        return item;
      })
    }));
  };

  // Toggle individual item mode
  const toggleItemMode = (id) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems.map(item => {
        if (item.id === id) {
          const newMode = item.mode === 'hourly' ? 'fixed' : 'hourly';
          const updatedItem = { 
            ...item, 
            mode: newMode, 
            showHours: newMode === 'hourly' 
          };
          // Recalculate amount based on new mode
          updatedItem.amount = (newMode === 'hourly') 
            ? (updatedItem.quantity * updatedItem.rate) 
            : updatedItem.rate;
          return updatedItem;
        }
        return item;
      })
    }));
  };

  // Apply pricing mode (global switch)
  const applyPricingMode = (mode) => {
    setNextItemMode(mode);
    // Update all existing line items to match the new mode
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems.map(item => {
        const updatedItem = { ...item, mode, showHours: mode === 'hourly' };
        // Recalculate amount based on new mode
        updatedItem.amount = (mode === 'hourly') 
          ? (updatedItem.quantity * updatedItem.rate) 
          : updatedItem.rate;
        return updatedItem;
      })
    }));
  };

  // Customer handlers
  const selectCustomer = (customer) => {
    setFormData(prev => ({ ...prev, customerId: customer.id }));
    setCustomerSearch(customer.name);
    setShowCustomerDropdown(false);
  };

  const addNewCustomer = () => {
    // This would typically open a modal or navigate to customer creation
    alert('Customer creation feature would be implemented here');
  };

  // Common work item templates for quick addition
  const workItemTemplates = [
    { description: 'UX Research & Analysis', rate: 85, quantity: 1 },
    { description: 'Wireframing & Prototyping', rate: 75, quantity: 1 },
    { description: 'UI Design & Mockups', rate: 80, quantity: 1 },
    { description: 'User Testing & Feedback', rate: 90, quantity: 1 },
    { description: 'Design System Creation', rate: 95, quantity: 1 },
    { description: 'Responsive Design', rate: 85, quantity: 1 },
    { description: 'Design Review & Iteration', rate: 70, quantity: 1 },
    { description: 'Client Consultation', rate: 100, quantity: 1 }
  ];

  // Add template item
  const addTemplateItem = (template) => {
    const newId = Math.max(...formData.lineItems.map(item => item.id)) + 1;
    setFormData(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { 
        id: newId, 
        description: template.description, 
        quantity: template.quantity, 
        rate: template.rate, 
        tax: false, 
        amount: (nextItemMode === 'hourly') ? (template.quantity * template.rate) : template.rate,
        showHours: nextItemMode === 'hourly',
        mode: nextItemMode
      }]
    }));
  };

  // Delete invoice function
  const handleDeleteInvoice = async () => {
    setDeleteLoading(true);
    try {
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';
      const base = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
      const token = localStorage.getItem('authToken');
      
      const response = await fetch(`${base}/invoices/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setShowDeleteModal(false);
        navigate('/invoices');
      } else {
        console.error('Failed to delete invoice:', response.status);
        alert('Failed to delete invoice. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      alert('Failed to delete invoice. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customerId) {
      alert('Please select a customer');
      return;
    }

    setLoading(true);
    try {
      const totals = calculateTotals();
      
      // Validate line items before sending
      const validLineItems = formData.lineItems.filter(item => 
        item.description && item.description.trim() !== ''
      );
      
      if (validLineItems.length === 0) {
        alert('Please add at least one line item with a description');
        return;
      }

      // Prepare data in the format expected by the backend
      const invoiceData = {
        customerId: parseInt(formData.customerId),
        templateId: 'default', // Use default template
        dueDate: formData.dueDate,
        notes: formData.notes && formData.notes.trim() !== '' ? formData.notes.trim() : '', // Send empty string instead of null
        lineItems: validLineItems.map(item => ({
          description: item.description.trim(),
          quantity: item.quantity || 1,
          rate: item.rate || 0,
          amount: item.amount || 0,
          tax: item.tax || false
        })),
        subtotal: totals.subtotal,
        tax: totals.taxAmount,
        total: totals.total
      };

      // Use the centralized API utility for better error handling
              // Note: Using non-auth API since server has auth disabled for invoices
        const { api } = await import('../common/utils/api');
        const data = await api.put(`/invoices/${id}`, invoiceData);
      
      // API utility returns JSON directly on success
      if (data && data.success) {
        navigate(`/invoices/${id}`);
      } else {
        throw new Error(data?.message || 'Failed to update invoice');
      }
    } catch (error) {
      console.error('Error updating invoice:', error);
      alert('Failed to update invoice: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500 mx-auto mb-4"></div>
          <p className="text-foreground">Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-yellow-600 mb-4">
            <FileText className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">Error loading invoice</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button
            onClick={() => navigate('/invoices')}
            className="btn btn-primary"
          >
            Back to Invoices
          </button>
        </div>
      </div>
    );
  }

  const selectedCustomer = customers.find(c => c.id === formData.customerId);
  const totals = calculateTotals();

  return (
    <Layout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(`/invoices/${id}`)}
            className="mb-4 p-2 text-gray-400 hover:text-gray-300 rounded-md hover:bg-gray-700 transition-colors flex items-center space-x-2"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Invoice</span>
          </button>
          <PageHeader
            title="Edit Draft Invoice"
            subtitle="Modify your invoice details and line items"
            className="text-center"
          >
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate(`/invoices/${id}`)}
                className="btn btn-outline btn-sm flex items-center space-x-2"
              >
                <Eye className="h-4 w-4" />
                <span>View Invoice</span>
              </button>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="btn btn-destructive btn-sm flex items-center space-x-2"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete Invoice</span>
              </button>
            </div>
          </PageHeader>
        </div>

        {/* Main Content - Two Pane Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Pane - Form */}
          <div className="space-y-6">
            
            {/* Customer Selection */}
            <motion.div 
              className="card-modern p-6 rounded-lg shadow-sm border border-gray-700"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <h3 className="text-lg font-semibold text-white mb-4">Customer</h3>
              
              <div className="relative customer-dropdown">
                <div className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <Search className="absolute h-4 w-4 text-gray-400" style={{ left: '20px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      placeholder="Search customers..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      onFocus={() => setShowCustomerDropdown(true)}
                      className="bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                      style={{ paddingLeft: '52px' }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addNewCustomer}
                    className="btn btn-primary px-3 py-2 flex items-center space-x-1"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Customer Dropdown */}
                <AnimatePresence initial={false}>
                {showCustomerDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-700 rounded-md shadow-lg max-h-60 overflow-auto"
                  >
                     {customers.length === 0 ? (
                       <div className="px-4 py-2 text-gray-400 text-sm bg-gray-800">
                         Loading customers...
                       </div>
                     ) : (
                       <>
                         {customers
                           .filter(customer => 
                             customer.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                             customer.email.toLowerCase().includes(customerSearch.toLowerCase())
                           )
                           .map(customer => (
                             <div
                               key={customer.id}
                               onClick={() => selectCustomer(customer)}
                               className="px-4 py-2 hover:bg-gray-700 cursor-pointer border-b border-gray-700 last:border-b-0 transition-colors bg-gray-800"
                             >
                               <div className="font-medium text-white">{customer.name}</div>
                               <div className="text-sm text-gray-400">{customer.email}</div>
                             </div>
                           ))}
                         {customers.filter(customer => 
                           customer.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                           customer.email.toLowerCase().includes(customerSearch.toLowerCase())
                         ).length === 0 && (
                           <div className="px-4 py-2 text-gray-400 text-sm bg-gray-800">
                             No customers found
                           </div>
                         )}
                       </>
                     )}
                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {selectedCustomer && (
                <div className="mt-3 p-3 bg-lime-500/20 border border-lime-500/30 rounded-md">
                  <div className="font-medium text-lime-300">{selectedCustomer.name}</div>
                  <div className="text-sm text-lime-400">{selectedCustomer.email}</div>
                </div>
              )}
            </motion.div>

            {/* Invoice Details */}
            <motion.div 
              className="card-modern p-6 rounded-lg shadow-sm border border-gray-700"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <h3 className="text-lg font-semibold text-white mb-4">Invoice Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label form-label-dark">Due Date</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                    className="form-field form-field-dark"
                  />
                </div>
                
                <div>
                  <label className="form-label form-label-dark">Notes</label>
                  <input
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Optional notes..."
                    className="form-field form-field-dark"
                  />
                </div>
              </div>
            </motion.div>

            {/* Line Items */}
             <motion.div 
               className="card-modern p-6 rounded-lg shadow-sm border border-gray-700"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.3, delay: 0.3 }}
             >
               <div className="flex items-center justify-between mb-4">
                 <h3 className="text-lg font-semibold text-white">Line Items</h3>
               </div>

               {/* Quick Add Templates */}
               <div className="mb-4 p-3 bg-gray-800 rounded-md border border-gray-600">
                 <div className="text-sm font-medium text-gray-300 mb-2">Quick Add Common Items:</div>
                 <div className="flex flex-wrap gap-2">
                   {workItemTemplates.map((template, index) => (
                     <button
                       key={index}
                       type="button"
                       onClick={() => addTemplateItem(template)}
                       className="px-3 py-1 text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md border border-gray-600 transition-colors"
                     >
                       {template.description}
                     </button>
                   ))}
                 </div>
               </div>
               
               {/* Line Items Table */}
               <div className="space-y-3">
                 {/* Table Header */}
                 <div className="grid grid-cols-12 gap-2 px-3 py-2 text-xs font-medium text-gray-400 border-b border-gray-600">
                   <div className="col-span-5">Description</div>
                   <div className="col-span-2">Hours</div>
                   <div className="col-span-2">Rate/Price</div>
                   <div className="col-span-2">Amount</div>
                   <div className="col-span-1">Tax</div>
                 </div>

                 {/* Line Items */}
                 <AnimatePresence mode="popLayout">
                   {formData.lineItems.map((item, index) => (
                     <motion.div 
                       key={item.id}
                       layout
                       initial={{ opacity: 0, y: -10, scale: 0.95 }}
                       animate={{ opacity: 1, y: 0, scale: 1 }}
                       exit={{ 
                         opacity: 0, 
                         x: -100, 
                         scale: 0.95,
                         transition: { duration: 0.2 }
                       }}
                       transition={{ duration: 0.2 }}
                       className={`grid grid-cols-12 gap-2 items-center rounded-md transition-all duration-300 ease-in-out cursor-pointer ${
                         activeItemId === item.id ? 'bg-gray-600 border border-lime-500/30 pt-4 pb-4 px-4' : 'bg-gray-700 hover:bg-gray-650 pt-4 pb-1 px-4'
                       }`}
                       onClick={() => setActiveItemId(item.id)}
                     >
                     {/* Description */}
                     <div className="col-span-5">
                       <input
                         type="text"
                         placeholder="What work was completed?"
                         value={item.description}
                         onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                         className="form-field form-field-dark"
                       />
                       

                     </div>

                     {/* Hours */}
                     <div className="col-span-2">
                       <input
                         type="number"
                         step="0.25"
                         min="0"
                         placeholder="Hours"
                         value={item.quantity}
                         onChange={(e) => updateLineItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                         disabled={item.mode !== 'hourly'}
                         className={`form-field form-field-dark ${item.mode !== 'hourly' ? 'opacity-40 cursor-not-allowed' : ''}`}
                       />
                     </div>

                     {/* Rate */}
                     <div className="relative col-span-2">
                       <input
                         type="number"
                         step="0.01"
                         min="0"
                         placeholder={item.mode === 'hourly' ? 'Rate' : 'Price'}
                         value={item.rate}
                         onChange={(e) => updateLineItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                         className="form-field form-field-dark pl-8"
                       />
                     </div>

                     {/* Amount */}
                     <div className="col-span-2">
                       <div className="px-3 py-2 text-sm text-white font-medium bg-gray-600 rounded-md">
                         ${item.amount.toFixed(2)}
                       </div>
                     </div>

                     {/* Tax & Actions */}
                     <div className="col-span-1 flex flex-col items-center space-y-2">
                       <input
                         type="checkbox"
                         checked={item.tax}
                         onChange={(e) => updateLineItem(item.id, 'tax', e.target.checked)}
                         className="rounded border-gray-600 bg-gray-600 text-lime-500 focus:ring-lime-500 focus:ring-offset-0"
                         title="Apply tax to this item"
                       />

                       {formData.lineItems.length > 1 && (
                         <button
                           type="button"
                           onClick={() => removeLineItem(item.id)}
                           className="text-red-400 hover:text-red-300 p-1 rounded transition-colors"
                           title="Remove this item"
                         >
                           <Trash2 className="h-4 w-4" />
                         </button>
                       )}
                     </div>

                     {/* Inline controls (only under active item) */}
                     <AnimatePresence initial={false}>
                     {activeItemId === item.id && (
                       <motion.div
                         className="col-span-12 mt-3"
                         initial={{ height: 0, opacity: 0, y: -8 }}
                         animate={{ height: 'auto', opacity: 1, y: 0 }}
                         exit={{ height: 0, opacity: 0, y: -8 }}
                         transition={{ duration: 0.25, ease: 'easeInOut' }}
                       >
                         <div className="flex items-center justify-between p-1">
                           <div className="flex items-center bg-gray-800 rounded-full border border-gray-600 p-1">
                             <button
                               type="button"
                               onClick={(e) => {
                                 e.stopPropagation();
                                 if (item.mode !== 'hourly') toggleItemMode(item.id);
                               }}
                               className={`px-3 py-1 text-xs rounded-full transition-colors ${
                                 item.mode === 'hourly' ? 'bg-lime-500/20 text-lime-300 border border-lime-500/30' : 'text-gray-300 hover:text-white'
                               }`}
                             >
                               Hourly
                             </button>
                             <button
                               type="button"
                               onClick={(e) => {
                                 e.stopPropagation();
                                 if (item.mode !== 'fixed') toggleItemMode(item.id);
                               }}
                               className={`ml-1 px-3 py-1 text-xs rounded-full transition-colors ${
                                 item.mode === 'fixed' ? 'bg-lime-500/20 text-lime-300 border border-lime-500/30' : 'text-gray-300 hover:text-white'
                               }`}
                             >
                               Fixed price
                             </button>
                           </div>
                           <button
                             type="button"
                             onClick={(e) => {
                               e.stopPropagation();
                               addLineItem();
                             }}
                             className="btn btn-primary px-3 py-2 flex items-center space-x-1"
                           >
                             <Plus className="h-4 w-4" />
                             <span>Add Item</span>
                           </button>
                         </div>
                       </motion.div>
                     )}
                     </AnimatePresence>
                     </motion.div>
                   ))}
                 </AnimatePresence>
               </div>

               {/* Summary */}
               <div className="mt-4 p-3 bg-gray-800 rounded-md border border-gray-600">
                 <div className="flex justify-between items-center text-sm">
                   <span className="text-gray-400">Total Items: {formData.lineItems.length}</span>
                   <span className="text-gray-400">Subtotal: ${totals.subtotal.toFixed(2)}</span>
                   {totals.taxAmount > 0 && (
                     <span className="text-gray-400">Tax: ${totals.taxAmount.toFixed(2)}</span>
                   )}
                   <span className="text-white font-semibold">Total: ${totals.total.toFixed(2)}</span>
                 </div>
               </div>
             </motion.div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="btn btn-outline flex-1 flex items-center justify-center space-x-2"
              >
                {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span>{showPreview ? 'Hide Preview' : 'Show Preview'}</span>
              </button>
              
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={loading}
                className="btn btn-primary flex-1 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>{loading ? 'Updating...' : 'Update Invoice'}</span>
              </button>
            </div>
          </div>

          {/* Right Pane - Preview */}
          {showPreview && (
            <motion.div 
              className="bg-white rounded-lg shadow-lg p-8 max-h-screen overflow-y-auto border border-gray-300"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.4 }}
            >
              {/* Modern Header Section - EXACT PDF Template Match */}
              <div 
                className="text-white rounded-xl mb-8"
                style={{ 
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  padding: '2rem',
                  borderRadius: '12px',
                  marginBottom: '2rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {/* Modern Logo Circle - Exact PDF Match */}
                    <div 
                      style={{
                        width: '80px',
                        height: '80px',
                        background: 'rgba(255, 255, 255, 0.2)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        fontWeight: 'bold',
                        color: 'white'
                      }}
                    >
                      {companyProfile?.name ? companyProfile.name.substring(0, 2).toUpperCase() : 'YC'}
                    </div>
                    <div>
                      <h1 style={{ margin: 0, fontSize: '2rem', fontWeight: 300 }}>{companyProfile?.name || 'Your Company'}</h1>
                      <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>
                        {companyProfile?.addressLine1 || '123 Business St'}<br />
                        {companyProfile ? `${companyProfile.city}, ${companyProfile.state} ${companyProfile.postalCode}` : 'City, State 12345'}<br />
                        {companyProfile?.phone || '+1-555-0123'} • {companyProfile?.email || 'contact@company.com'}
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <h1 style={{ fontSize: '3rem', fontWeight: 300, margin: 0, textAlign: 'right' }}>INVOICE</h1>
                    <p style={{ fontSize: '1.2rem', opacity: 0.9, textAlign: 'right', marginTop: '0.5rem' }}>{previewInvoiceTag}</p>
                  </div>
                </div>
              </div>

              {/* Invoice Details Section - EXACT PDF Template Match */}
              <div 
                style={{
                  background: '#f8fafc',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  marginBottom: '1.5rem'
                }}
              >
                <h2 
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: '#10b981',
                    marginBottom: '1rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                >
                  Invoice Details
                </h2>
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold mb-4 text-green-600">
                      Bill To:
                    </h3>
                    {selectedCustomer ? (
                      <div className="space-y-1 text-sm">
                        <p className="font-medium text-gray-900">{selectedCustomer.name}</p>
                        <p className="text-gray-600">{selectedCustomer.email}</p>
                        {selectedCustomer.address && (
                          <p className="text-gray-600">{selectedCustomer.address}</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">No customer selected</p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="space-y-4">
                      <div>
                        <strong>Issue Date:</strong> {new Date().toLocaleDateString()}
                      </div>
                      <div>
                        <strong>Due Date:</strong> {formData.dueDate ? new Date(formData.dueDate).toLocaleDateString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Payment Terms:</strong> Net 30
                      </div>
                      <div>
                        <strong>Status:</strong> 
                        <span className="ml-2 px-3 py-1 rounded-full text-xs font-medium text-white uppercase bg-yellow-500">
                          draft
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Line Items Section - Matching PDF Template */}
              <div className="bg-gray-50 p-6 rounded-lg mb-6">
                <h2 className="text-lg font-semibold mb-4 uppercase tracking-wide text-sm text-green-600">
                  Items & Services
                </h2>
                <div className="overflow-hidden">
                  {/* Table Header */}
                  <div className="px-4 py-3 font-medium text-sm text-left bg-green-600 text-white">
                    <div className="grid grid-cols-5 gap-4">
                      <div>#</div>
                      <div>Description</div>
                      <div className="text-right">Hours/Qty</div>
                      <div className="text-right">Rate/Price</div>
                      <div className="text-right">Amount</div>
                    </div>
                  </div>
                  
                  {/* Table Rows */}
                  <div className="bg-white">
                    <AnimatePresence mode="popLayout">
                      {formData.lineItems.map((item, index) => (
                        <motion.div 
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ 
                            opacity: 0, 
                            x: -50, 
                            transition: { duration: 0.15 }
                          }}
                          transition={{ duration: 0.15 }}
                          className="px-4 py-3 text-sm border-b border-gray-200 hover:bg-gray-50 transition-colors"
                        >
                          <div className="grid grid-cols-5 gap-4 items-center">
                            <div className="text-gray-600">{index + 1}</div>
                            <div>
                              <div className="font-medium text-gray-900">{item.description || `Item ${index + 1}`}</div>
                            </div>
                            <div className="text-right text-gray-600">{item.mode === 'hourly' ? item.quantity : item.quantity}</div>
                            <div className="text-right text-gray-600">${item.rate.toFixed(2)}</div>
                            <div className="text-right font-medium text-gray-900">${item.amount.toFixed(2)}</div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Totals Section - Matching PDF Template */}
              <div className="p-6 rounded-lg text-white mt-8 bg-green-600">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>${totals.subtotal.toFixed(2)}</span>
                  </div>
                  
                  {totals.taxAmount > 0 && (
                    <div className="flex justify-between">
                      <span>Tax:</span>
                      <span>${totals.taxAmount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="border-t border-white border-opacity-30 pt-4 mt-4">
                    <div className="flex justify-between text-xl font-semibold">
                      <span>Total:</span>
                      <span>${totals.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes Section - Matching PDF Template */}
              {formData.notes && (
                <div className="bg-gray-50 p-6 rounded-lg mt-8">
                  <h2 className="text-lg font-semibold mb-4 uppercase tracking-wide text-sm text-green-600">
                    Notes
                  </h2>
                  <p className="text-gray-700">{formData.notes}</p>
                </div>
              )}

              {/* Footer - Matching PDF Template */}
              <div className="text-center mt-12 pt-8 border-t-2 border-gray-200 text-gray-500">
                <p className="mb-2 text-base">Thank you for your business!</p>
                <p className="text-sm opacity-80">
                  This invoice was generated electronically on {new Date().toLocaleDateString()}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowDeleteModal(false)}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="w-full max-w-md bg-gray-800 rounded-xl shadow-2xl border border-gray-700 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white">Delete Invoice</h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Warning Box */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-yellow-200 font-medium text-sm mb-1">
                        This action cannot be undone
                      </p>
                      <p className="text-yellow-300 text-sm">
                        The invoice and all associated line items will be permanently deleted.
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-gray-300 leading-relaxed">
                  Are you sure you want to delete this draft invoice? This action cannot be undone.
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 p-6 pt-0">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleteLoading}
                  className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 
                           focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 
                           focus:ring-offset-gray-800 rounded-lg transition-all duration-200 
                           disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                
                <button
                  onClick={handleDeleteInvoice}
                  disabled={deleteLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 
                           focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 
                           focus:ring-offset-gray-800 rounded-lg transition-all duration-200
                           disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {deleteLoading && (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  )}
                  <Trash2 className="h-4 w-4" />
                  <span>{deleteLoading ? 'Deleting...' : 'Delete'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </Layout>
  );
};

export default InvoiceEdit;
