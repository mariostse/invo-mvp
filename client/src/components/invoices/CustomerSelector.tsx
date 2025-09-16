import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  User,
  Building2, 
  Mail, 
  Phone, 
  MapPin,
  Check,
  Plus,
  Clock,
  ChevronDown,
  X,
  Star
} from 'lucide-react';
import { Input, Button, LoadingSpinner } from '../index';
import { CustomerAttributes } from '../../types/customer';

interface CustomerSelectorProps {
  selectedCustomer?: CustomerAttributes | undefined;
  onCustomerSelect: (customer: CustomerAttributes | undefined) => void;
  onCreateNew: () => void;
}

export const CustomerSelector: React.FC<CustomerSelectorProps> = ({
  selectedCustomer,
  onCustomerSelect,
  onCreateNew
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<CustomerAttributes[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<CustomerAttributes[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<CustomerAttributes[]>([]);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAddForm, setQuickAddForm] = useState({
    name: '',
    email: '',
    address: '',
    paymentTerms: 'Net 30'
  });

  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Mock customers data - fixed to match CustomerAttributes interface
  const mockCustomers: CustomerAttributes[] = [
    {
      id: 1,
      name: 'Acme Corp',
      email: 'john@acme.com',
      address: '123 Business St, Business City, BC 12345, US',
      paymentTerms: 'Net 30',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
      deletedAt: undefined
    },
    {
      id: 2,
      name: 'Tech Solutions Inc',
      email: 'jane@techsolutions.com',
      address: '456 Tech Ave, Tech City, TC 67890, US',
      paymentTerms: 'Net 15',
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-02-01'),
      deletedAt: undefined
    },
    {
      id: 3,
      name: 'Global Enterprises',
      email: 'mike@global.com',
      address: '789 Global Blvd, Global City, GC 11111, US',
      paymentTerms: 'Net 45',
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-01-20'),
      deletedAt: undefined
    },
    {
      id: 4,
      name: 'Startup Ventures',
      email: 'sarah@startup.com',
      address: '321 Startup Lane, Startup City, SC 54321, US',
      paymentTerms: 'Net 7',
      createdAt: new Date('2024-03-01'),
      updatedAt: new Date('2024-03-01'),
      deletedAt: undefined
    }
  ];

  // Load customers and set recent customers
  useEffect(() => {
    const loadCustomers = async () => {
      setLoading(true);
      try {
        // TODO: Replace with actual API call
        // const response = await api.getCustomers();
        // setCustomers(response.data);
        
        // Mock API call
        await new Promise(resolve => setTimeout(resolve, 500));
        setCustomers(mockCustomers);
        setFilteredCustomers(mockCustomers);
        
        // Set recent customers (last 3 created)
        setRecentCustomers(mockCustomers.slice(0, 3));
      } catch (error) {
        console.error('Failed to load customers:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, []);

  // Filter customers based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredCustomers(customers);
    } else {
      const filtered = customers.filter((customer: CustomerAttributes) =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCustomers(filtered);
    }
  }, [searchTerm, customers]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCustomerSelect = (customer: CustomerAttributes) => {
    onCustomerSelect(customer);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create new customer object
    const newCustomer: CustomerAttributes = {
      id: Date.now(), // Temporary ID
      name: quickAddForm.name,
      email: quickAddForm.email,
      address: quickAddForm.address,
      paymentTerms: quickAddForm.paymentTerms,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: undefined
    };

    // Add to customers list
    setCustomers((prev: CustomerAttributes[]) => [newCustomer, ...prev]);
    setFilteredCustomers((prev: CustomerAttributes[]) => [newCustomer, ...prev]);
    
    // Select the new customer
    onCustomerSelect(newCustomer);
    
    // Reset form and close quick add
    setQuickAddForm({
      name: '',
      email: '',
      address: '',
      paymentTerms: 'Net 30'
    });
    setShowQuickAdd(false);
    setIsOpen(false);
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const clearSelection = () => {
    onCustomerSelect(undefined);
    setSearchTerm('');
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <div className="relative">
        <button
          type="button"
          onClick={toggleDropdown}
          className="w-full flex items-center justify-between px-3 py-2 text-left border border-border rounded-md shadow-sm hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
          style={{ backgroundColor: '#4A5568' }}
        >
          {selectedCustomer ? (
            <div className="flex items-center space-x-2 min-w-0">
              <Building2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {selectedCustomer.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {selectedCustomer.email}
                </p>
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground">Select a customer...</span>
          )}
          <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform mr-1 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Clear selection button */}
        {selectedCustomer && (
          <button
            type="button"
            onClick={clearSelection}
            className="absolute right-10 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-96 overflow-hidden"
          >
            {/* Search Input */}
            <div className="p-3 border-b border-border">
              <div className="relative">
                <Search className="absolute h-4 w-4 text-muted-foreground" style={{ left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                  style={{ paddingLeft: '48px', backgroundColor: '#4A5568' }}
                />
              </div>
            </div>

            {/* Recent Customers Section */}
            {!searchTerm && (
              <div className="p-3 border-b border-border">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Recent Customers</span>
                </div>
                <div className="space-y-2">
                  {recentCustomers.map((customer: CustomerAttributes) => (
                    <div
                      key={customer.id}
                      className="flex items-center space-x-3 p-2 rounded-md cursor-pointer transition-colors hover:bg-muted"
                      style={{ backgroundColor: '#4A5568' }}
                      onClick={() => handleCustomerSelect(customer)}
                    >
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground truncate">
                          {customer.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {customer.email}
                        </p>
                      </div>
                      <div className="text-xs text-muted-foreground flex-shrink-0">
                        {customer.createdAt && formatDate(customer.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Customer List */}
            <div className="max-h-64 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <LoadingSpinner size="md" variant="primary" />
                  <span className="ml-2 text-gray-600">Loading customers...</span>
                </div>
              ) : filteredCustomers.length === 0 ? (
                <div className="text-center py-8">
                  <User className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 mb-2">No customers found</p>
                  <p className="text-sm text-gray-400">
                    {searchTerm ? 'Try adjusting your search terms' : 'No customers available'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filteredCustomers.map((customer: CustomerAttributes) => (
                    <div
                      key={customer.id}
                      className="p-3 cursor-pointer transition-colors hover:bg-muted"
                      style={{ backgroundColor: '#4A5568' }}
                      onClick={() => handleCustomerSelect(customer)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-4 h-4 text-white" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="text-sm font-medium text-foreground truncate">
                              {customer.name}
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 gap-1 text-xs text-muted-foreground">
                            <div className="flex items-center space-x-1">
                              <Mail className="w-3 h-3" />
                              <span className="truncate">{customer.email}</span>
                            </div>

                          </div>

                          <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                            <span>Payment Terms: {customer.paymentTerms}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Add Section */}
            <div className="p-3 border-t border-border">
              {!showQuickAdd ? (
                <button
                  type="button"
                  onClick={() => setShowQuickAdd(true)}
                  className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm text-primary hover:text-primary hover:bg-muted rounded-md transition-colors"
                  style={{ backgroundColor: '#4A5568' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Quick Add New Customer</span>
                </button>
              ) : (
                <form onSubmit={handleQuickAddSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="text"
                      placeholder="Customer Name"
                      value={quickAddForm.name}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuickAddForm((prev: typeof quickAddForm) => ({ ...prev, name: e.target.value }))}
                      required
                      className="text-sm"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="email"
                      placeholder="Email"
                      value={quickAddForm.email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuickAddForm((prev: typeof quickAddForm) => ({ ...prev, email: e.target.value }))}
                      required
                      className="text-sm"
                    />
                    <Input
                      type="text"
                      placeholder="Address (optional)"
                      value={quickAddForm.address}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuickAddForm((prev: typeof quickAddForm) => ({ ...prev, address: e.target.value }))}
                      className="text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={quickAddForm.paymentTerms}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setQuickAddForm((prev: typeof quickAddForm) => ({ ...prev, paymentTerms: e.target.value }))}
                      className="px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
                      style={{ backgroundColor: '#4A5568' }}
                    >
                      <option value="Net 7">Net 7</option>
                      <option value="Net 15">Net 15</option>
                      <option value="Net 30">Net 30</option>
                      <option value="Net 45">Net 45</option>
                      <option value="Net 60">Net 60</option>
                    </select>

                  </div>

                  <div className="flex items-center space-x-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      className="flex-1"
                    >
                      Add Customer
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowQuickAdd(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Customer Details */}
      {selectedCustomer && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 bg-primary-50 border border-primary-200 rounded-lg p-3"
        >
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-primary-800 mb-1">
                {selectedCustomer.name}
              </h4>
              <p className="text-sm text-primary-700 mb-2">
{selectedCustomer.email}
              </p>
              
              <div className="grid grid-cols-1 gap-4 text-xs text-primary">
                <div>
                  <span className="font-medium">Payment Terms:</span> {selectedCustomer.paymentTerms}
                </div>
                {selectedCustomer.address && (
                  <div>
                    <span className="font-medium">Address:</span> {selectedCustomer.address}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default CustomerSelector;
