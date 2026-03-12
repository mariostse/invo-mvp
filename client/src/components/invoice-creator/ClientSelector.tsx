import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Plus, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ChevronDown,
  X,
  Check
} from 'lucide-react';
import { Client } from '../../types/invoice';
import { Input, Button } from '../index';
import { isMinimalInvoiceEmailValid } from '../../common/utils/validation';

interface ClientSelectorProps {
  selectedClient?: Client;
  onClientSelect: (client: Client) => void;
}

// Mock clients data
const MOCK_CLIENTS: Client[] = [
  {
    id: '1',
    name: 'Acme Corporation',
    email: 'billing@acme.com',
    address: {
      street: '123 Business Ave',
      city: 'New York',
      state: 'NY',
      zipCode: '10001'
    },
    phone: '+1 (555) 123-4567'
  },
  {
    id: '2',
    name: 'Tech Solutions Inc',
    email: 'payments@techsolutions.com',
    address: {
      street: '456 Innovation Dr',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105'
    },
    phone: '+1 (555) 987-6543'
  },
  {
    id: '3',
    name: 'Global Enterprises',
    email: 'finance@globalent.com',
    phone: '+1 (555) 555-0123'
  }
];

export const ClientSelector: React.FC<ClientSelectorProps> = ({
  selectedClient,
  onClientSelect
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);
  const [newClient, setNewClient] = useState<Partial<Client>>({});
  const [addFormErrors, setAddFormErrors] = useState<Record<string, string>>({});
  const [emailTouched, setEmailTouched] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Filter clients based on search term
  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowAddForm(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleClientSelect = (client: Client) => {
    onClientSelect(client);
    setIsOpen(false);
    setSearchTerm('');
  };

  const getEmailValidationMessage = (email?: string) => {
    if (!email?.trim()) {
      return null;
    }

    return isMinimalInvoiceEmailValid(email) ? null : 'Email Invalid';
  };

  const validateNewClient = (): boolean => {
    const errors: Record<string, string> = {};

    if (!newClient.name?.trim()) {
      errors.name = 'Client name is required';
    }

    if (!newClient.email?.trim()) {
      errors.email = 'Email is required';
    } else {
      const emailError = getEmailValidationMessage(newClient.email);
      if (emailError) {
        errors.email = emailError;
      }
    }

    setAddFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddNewClient = () => {
    if (!validateNewClient()) return;

    const name = newClient.name!.trim();
    const email = newClient.email!.trim();

    const client: Client = {
      id: Date.now().toString(),
      name,
      email,
      phone: newClient.phone,
      address: newClient.address
    };

    setClients(prev => [client, ...prev]);
    onClientSelect(client);
    setNewClient({});
    setShowAddForm(false);
    setIsOpen(false);
    setSearchTerm('');
    setAddFormErrors({});
    setEmailTouched(false);
  };

  const formatClientAddress = (client: Client) => {
    if (!client.address) return '';
    const { street, city, state, zipCode } = client.address;
    const parts = [];
    if (street) parts.push(street);
    if (city && state) parts.push(`${city}, ${state} ${zipCode || ''}`.trim());
    return parts.join(', ');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0E141B] border border-neutral-800 rounded-lg p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <User className="w-5 h-5 text-[#96ff01]" />
          <h3 className="text-lg font-semibold text-white">Client Information</h3>
        </div>
        
        {selectedClient && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsOpen(true)}
            className="text-white border-neutral-700 hover:border-[#96ff01]"
          >
            Change Client
          </Button>
        )}
      </div>

      {selectedClient ? (
        /* Selected Client Display */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-neutral-900 rounded-lg p-4"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="text-lg font-medium text-white mb-2">
                {selectedClient.name}
              </h4>
              
              <div className="space-y-2 text-sm text-neutral-300">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4" />
                  <span>{selectedClient.email}</span>
                </div>
                
                {selectedClient.phone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4" />
                    <span>{selectedClient.phone}</span>
                  </div>
                )}
                
                {selectedClient.address && formatClientAddress(selectedClient) && (
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 mt-0.5" />
                    <span>{formatClientAddress(selectedClient)}</span>
                  </div>
                )}
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onClientSelect(undefined as any);
              }}
              className="text-neutral-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      ) : (
        /* Client Selector */
        <div className="relative" ref={dropdownRef}>
          <div
            className="bg-neutral-900 border border-neutral-700 rounded-lg p-4 cursor-pointer hover:border-[#96ff01] transition-colors"
            onClick={() => setIsOpen(true)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 text-neutral-400">
                <Search className="w-5 h-5" />
                <span>Select or search for a client...</span>
              </div>
              <ChevronDown className="w-5 h-5 text-neutral-400" />
            </div>
          </div>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-[#0E141B] border border-neutral-800 rounded-lg shadow-xl z-50 max-h-80 overflow-hidden"
              >
                {/* Search Input */}
                <div className="p-4 border-b border-neutral-800">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
                    <Input
                      ref={searchInputRef}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search clients..."
                      className="pl-10 bg-neutral-900 border-neutral-700 text-white"
                    />
                  </div>
                </div>

                {/* Client List */}
                <div className="max-h-48 overflow-y-auto">
                  {filteredClients.map((client) => (
                    <div
                      key={client.id}
                      className="p-4 hover:bg-neutral-900 cursor-pointer border-b border-neutral-800 last:border-b-0"
                      onClick={() => handleClientSelect(client)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-white">{client.name}</h4>
                          <p className="text-sm text-neutral-400">{client.email}</p>
                        </div>
                        <Check className="w-4 h-4 text-[#96ff01] opacity-0 group-hover:opacity-100" />
                      </div>
                    </div>
                  ))}
                  
                  {filteredClients.length === 0 && searchTerm && (
                    <div className="p-4 text-center text-neutral-400">
                      No clients found matching "{searchTerm}"
                    </div>
                  )}
                </div>

                {/* Add New Client Button */}
                <div className="p-4 border-t border-neutral-800">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddForm(true)}
                    className="w-full text-[#96ff01] border-[#96ff01] hover:bg-[#96ff01] hover:text-black"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Client
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Add New Client Form */}
          <AnimatePresence>
            {showAddForm && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-[#0E141B] border border-neutral-800 rounded-lg shadow-xl z-50 p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-medium text-white">Add New Client</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowAddForm(false);
                      setNewClient({});
                      setAddFormErrors({});
                      setEmailTouched(false);
                    }}
                    className="text-neutral-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Input
                        placeholder="Client name *"
                        value={newClient.name || ''}
                        onChange={(e) => setNewClient(prev => ({ ...prev, name: e.target.value }))}
                        className="bg-neutral-900 border-neutral-700 text-white"
                      />
                      {addFormErrors.name && (
                        <div className="text-red-400 text-xs mt-1">{addFormErrors.name}</div>
                      )}
                    </div>
                    <div>
                      <Input
                        type="email"
                        placeholder="Email address *"
                        value={newClient.email || ''}
                        onChange={(e) => {
                          const nextEmail = e.target.value;
                          setEmailTouched(true);
                          setNewClient(prev => ({ ...prev, email: nextEmail }));
                          setAddFormErrors(prev => {
                            const nextErrors = { ...prev };
                            const emailError = getEmailValidationMessage(nextEmail);

                            if (emailError) {
                              nextErrors.email = emailError;
                            } else {
                              delete nextErrors.email;
                            }

                            return nextErrors;
                          });
                        }}
                        onBlur={() => {
                          setEmailTouched(true);
                          setAddFormErrors(prev => {
                            const nextErrors = { ...prev };
                            const emailError = getEmailValidationMessage(newClient.email);

                            if (emailError) {
                              nextErrors.email = emailError;
                            } else if (newClient.email?.trim()) {
                              delete nextErrors.email;
                            }

                            return nextErrors;
                          });
                        }}
                        className={`bg-neutral-900 border-neutral-700 text-white ${
                          emailTouched && addFormErrors.email ? 'border-red-400 focus:border-red-400 focus:ring-red-400' : ''
                        }`}
                      />
                      {addFormErrors.email && (
                        <div className="text-red-400 text-xs mt-1">{addFormErrors.email}</div>
                      )}
                    </div>
                  </div>
                  
                  <Input
                    placeholder="Phone number"
                    value={newClient.phone || ''}
                    onChange={(e) => setNewClient(prev => ({ ...prev, phone: e.target.value }))}
                    className="bg-neutral-900 border-neutral-700 text-white"
                  />
                  
                  <Input
                    placeholder="Street address"
                    value={newClient.address?.street || ''}
                    onChange={(e) => setNewClient(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, street: e.target.value }
                    }))}
                    className="bg-neutral-900 border-neutral-700 text-white"
                  />
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <Input
                      placeholder="City"
                      value={newClient.address?.city || ''}
                      onChange={(e) => setNewClient(prev => ({ 
                        ...prev, 
                        address: { ...prev.address, city: e.target.value }
                      }))}
                      className="bg-neutral-900 border-neutral-700 text-white"
                    />
                    <Input
                      placeholder="State"
                      value={newClient.address?.state || ''}
                      onChange={(e) => setNewClient(prev => ({ 
                        ...prev, 
                        address: { ...prev.address, state: e.target.value }
                      }))}
                      className="bg-neutral-900 border-neutral-700 text-white"
                    />
                    <Input
                      placeholder="ZIP"
                      value={newClient.address?.zipCode || ''}
                      onChange={(e) => setNewClient(prev => ({ 
                        ...prev, 
                        address: { ...prev.address, zipCode: e.target.value }
                      }))}
                      className="bg-neutral-900 border-neutral-700 text-white"
                    />
                  </div>
                  
                  <div className="flex justify-end space-x-3 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowAddForm(false);
                        setNewClient({});
                        setAddFormErrors({});
                        setEmailTouched(false);
                      }}
                      className="text-white border-neutral-700"
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      onClick={handleAddNewClient}
                      disabled={!newClient.name || !newClient.email || !!getEmailValidationMessage(newClient.email)}
                      className="bg-[#96ff01] text-black hover:bg-[#96ff01]/90"
                    >
                      Add Client
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
};
