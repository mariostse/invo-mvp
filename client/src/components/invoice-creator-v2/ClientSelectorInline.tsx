import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Plus, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Check,
  X,
  AlertCircle
} from 'lucide-react';
import { Client } from '../../types/invoice';
import { Input, Button } from '../index';
import { isMinimalInvoiceEmailValid } from '../../common/utils/validation';

interface ClientSelectorInlineProps {
  selectedClient?: Client;
  onClientSelect: (client: Client) => void;
  validationError?: string;
  preselectedCustomerId?: string | null;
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
  },
  {
    id: '4',
    name: 'Creative Agency',
    email: 'hello@creativeagency.com',
    address: {
      street: '789 Design Street',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210'
    }
  }
];

export const ClientSelectorInline: React.FC<ClientSelectorInlineProps> = ({
  selectedClient,
  onClientSelect,
  validationError,
  preselectedCustomerId
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);
  const [newClient, setNewClient] = useState<Partial<Client>>({});
  const [addFormErrors, setAddFormErrors] = useState<Record<string, string>>({});
  const [emailTouched, setEmailTouched] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-select client if preselectedCustomerId is provided
  useEffect(() => {
    if (preselectedCustomerId && !selectedClient) {
      const preselectedClient = clients.find(c => c.id === preselectedCustomerId);
      if (preselectedClient) {
        onClientSelect(preselectedClient);
      }
    }
  }, [preselectedCustomerId, selectedClient, clients, onClientSelect]);

  // Filter clients based on search term
  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
        setShowAddForm(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClientSelect = (client: Client) => {
    onClientSelect(client);
    setShowDropdown(false);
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

    const client: Client = {
      id: Date.now().toString(),
      name: newClient.name!,
      email: newClient.email!,
      phone: newClient.phone,
      address: newClient.address
    };

    setClients(prev => [client, ...prev]);
    onClientSelect(client);
    setNewClient({});
    setShowAddForm(false);
    setShowDropdown(false);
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

  const clearSelection = () => {
    onClientSelect(undefined as any);
  };

  if (selectedClient) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`bg-neutral-800 rounded-lg p-4 border ${
          validationError ? 'border-red-400 ring-2 ring-red-400/30' : 'border-neutral-700'
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <User className="w-5 h-5 text-[#edff00]" />
              <h4 className="text-lg font-medium text-white">
                {selectedClient.name}
              </h4>
            </div>
            
            <div className="space-y-2 text-sm text-neutral-300">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span>{selectedClient.email}</span>
              </div>

              {validationError && (
                <div className="flex items-center space-x-1 text-red-400 text-xs">
                  <AlertCircle className="w-3 h-3" />
                  <span>{validationError}</span>
                </div>
              )}
              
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
            onClick={clearSelection}
            className="text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowDropdown(true)}
          className="mt-3 text-white border-neutral-600 hover:border-[#edff00]"
        >
          Change Client
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Search Input */}
      <div className={`relative ${validationError ? 'ring-2 ring-red-400 rounded-lg' : ''}`}>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
          <Input
            ref={searchInputRef}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Search for a client or add new..."
            className="pl-10 border-neutral-700 text-white focus:border-[#edff00] focus:ring-[#edff00]"
          />
        </div>
        
        {validationError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center space-x-1 mt-1 text-red-400 text-sm"
          >
            <AlertCircle className="w-3 h-3" />
            <span>{validationError}</span>
          </motion.div>
        )}
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-neutral-900 border border-neutral-700 rounded-lg shadow-xl z-50 max-h-80 overflow-hidden"
          >
            {!showAddForm ? (
              <>
                {/* Client List */}
                <div className="max-h-48 overflow-y-auto">
                  {filteredClients.map((client) => (
                    <motion.div
                      key={client.id}
                      className="p-4 cursor-pointer border-b border-neutral-800 last:border-b-0 transition-colors hover:bg-muted"
                      style={{ backgroundColor: '#4A5568' }}
                      onClick={() => handleClientSelect(client)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-white">{client.name}</h4>
                          <p className="text-sm text-neutral-400">{client.email}</p>
                          {client.phone && (
                            <p className="text-xs text-neutral-500">{client.phone}</p>
                          )}
                        </div>
                        <Check className="w-4 h-4 text-[#edff00] opacity-0 group-hover:opacity-100" />
                      </div>
                    </motion.div>
                  ))}
                  
                  {filteredClients.length === 0 && searchTerm && (
                    <div className="p-4 text-center text-neutral-400">
                      No clients found matching "{searchTerm}"
                    </div>
                  )}
                  
                  {filteredClients.length === 0 && !searchTerm && (
                    <div className="p-4 text-center text-neutral-400">
                      Start typing to search for clients
                    </div>
                  )}
                </div>

                {/* Add New Client Button */}
                <div className="p-4 border-t border-neutral-800">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddForm(true)}
                    className="w-full text-[#edff00] border-[#edff00] hover:bg-[#edff00] hover:text-black"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Client
                  </Button>
                </div>
              </>
            ) : (
              /* Add New Client Form */
              <div className="p-6">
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
                        className="border-neutral-700 text-white"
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
                        className={`border-neutral-700 text-white ${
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
                    className="border-neutral-700 text-white"
                  />
                  
                  <Input
                    placeholder="Street address"
                    value={newClient.address?.street || ''}
                    onChange={(e) => setNewClient(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, street: e.target.value }
                    }))}
                    className="border-neutral-700 text-white"
                  />
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <Input
                      placeholder="City"
                      value={newClient.address?.city || ''}
                      onChange={(e) => setNewClient(prev => ({ 
                        ...prev, 
                        address: { ...prev.address, city: e.target.value }
                      }))}
                      className="border-neutral-700 text-white"
                    />
                    <Input
                      placeholder="State"
                      value={newClient.address?.state || ''}
                      onChange={(e) => setNewClient(prev => ({ 
                        ...prev, 
                        address: { ...prev.address, state: e.target.value }
                      }))}
                      className="border-neutral-700 text-white"
                    />
                    <Input
                      placeholder="ZIP"
                      value={newClient.address?.zipCode || ''}
                      onChange={(e) => setNewClient(prev => ({ 
                        ...prev, 
                        address: { ...prev.address, zipCode: e.target.value }
                      }))}
                      className="border-neutral-700 text-white"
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
                      className="bg-[#edff00] text-black hover:bg-[#edff00]/90"
                    >
                      Add Client
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
