import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Filter, 
  X, 
  Search, 
  Calendar, 
  Building2, 
  CreditCard, 
  Globe, 
  ChevronDown, 
  ChevronUp,
  Check,
  Clock,
  MapPin,
  DollarSign,
  RefreshCw
} from 'lucide-react';
import { CustomerFilters } from '../../types/customer';

interface CustomerFiltersProps {
  filters: CustomerFilters;
  onFiltersChange: (filters: CustomerFilters) => void;
  onReset: () => void;
  onClearFilters?: () => void;
}

interface CountryOption {
  code: string;
  name: string;
  flag: string;
}

interface PaymentTermOption {
  value: number;
  label: string;
  description: string;
}

const CustomerFiltersComponent: React.FC<CustomerFiltersProps> = ({
  filters,
  onFiltersChange,
  onReset
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [countrySearch, setCountrySearch] = useState('');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Country options with flags (using emoji flags)
  const countryOptions: CountryOption[] = [
    { code: 'US', name: 'United States', flag: '🇺🇸' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
    { code: 'DE', name: 'Germany', flag: '🇩🇪' },
    { code: 'FR', name: 'France', flag: '🇫🇷' },
    { code: 'AU', name: 'Australia', flag: '🇦🇺' },
    { code: 'JP', name: 'Japan', flag: '🇯🇵' },
    { code: 'CN', name: 'China', flag: '🇨🇳' },
    { code: 'IN', name: 'India', flag: '🇮🇳' },
    { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
    { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
    { code: 'IT', name: 'Italy', flag: '🇮🇹' },
    { code: 'ES', name: 'Spain', flag: '🇪🇸' },
    { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
    { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
    { code: 'NO', name: 'Norway', flag: '🇳🇴' },
    { code: 'DK', name: 'Denmark', flag: '🇩🇰' },
    { code: 'FI', name: 'Finland', flag: '🇫🇮' },
    { code: 'CH', name: 'Switzerland', flag: '🇨🇭' },
    { code: 'AT', name: 'Austria', flag: '🇦🇹' }
  ];

  // Payment terms options
  const paymentTermOptions: PaymentTermOption[] = [
    { value: 0, label: 'Immediate', description: 'Payment due immediately' },
    { value: 7, label: '7 days', description: 'Payment due in 7 days' },
    { value: 14, label: '14 days', description: 'Payment due in 14 days' },
    { value: 15, label: '15 days', description: 'Payment due in 15 days' },
    { value: 30, label: '30 days', description: 'Payment due in 30 days' },
    { value: 45, label: '45 days', description: 'Payment due in 45 days' },
    { value: 60, label: '60 days', description: 'Payment due in 60 days' },
    { value: 90, label: '90 days', description: 'Payment due in 90 days' }
  ];

  // Status options
  const statusOptions = [
    { value: 'active', label: 'Active', color: 'text-green-400' },
    { value: 'inactive', label: 'Inactive', color: 'text-yellow-400' },
    { value: 'archived', label: 'Archived', color: 'text-red-400' }
  ];

  // Filtered countries based on search
  const filteredCountries = useMemo(() => {
    if (!countrySearch) return countryOptions;
    return countryOptions.filter(country => 
      country.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      country.code.toLowerCase().includes(countrySearch.toLowerCase())
    );
  }, [countrySearch]);

  // Calculate active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.status && Array.isArray(filters.status) && filters.status.length > 0) count++;
    if (filters.country) count++;
    if (filters.paymentTerms && Array.isArray(filters.paymentTerms) && filters.paymentTerms.length > 0) count++;
    if (filters.dateFrom || filters.dateTo) count++;
    return count;
  }, [filters]);

  // Handle filter changes
  const updateFilter = (key: keyof CustomerFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  // Handle status toggle
  const toggleStatus = (status: string) => {
    const currentStatuses = Array.isArray(filters.status) ? filters.status : [];
    const newStatuses = currentStatuses.includes(status)
      ? currentStatuses.filter((s: string) => s !== status)
      : [...currentStatuses, status];

    updateFilter('status', newStatuses);
  };

  // Handle payment terms toggle
  const togglePaymentTerms = (terms: number) => {
    const currentTerms = Array.isArray(filters.paymentTerms) ? filters.paymentTerms : [];
    const newTerms = currentTerms.includes(terms)
      ? currentTerms.filter((t: number) => t !== terms)
      : [...currentTerms, terms];

    updateFilter('paymentTerms', newTerms);
  };

  // Handle country selection
  const selectCountry = (countryCode: string) => {
    updateFilter('country', countryCode);
    setShowCountryDropdown(false);
    setCountrySearch('');
  };

  // Handle date range change
  const handleDateChange = (type: 'from' | 'to', value: string) => {
    if (type === 'from') {
      updateFilter('dateFrom', value);
    } else {
      updateFilter('dateTo', value);
    }
  };

  // Clear all filters
  const handleReset = () => {
    onReset();
    setSearchTerm('');
    setCountrySearch('');
    setShowCountryDropdown(false);
    setShowDatePicker(false);
  };

  // Clear specific filter
  const clearFilter = (key: keyof CustomerFilters) => {
    updateFilter(key, key === 'status' || key === 'paymentTerms' ? [] : '');
  };

  // Get selected country name
  const getSelectedCountryName = () => {
    if (!filters.country) return '';
    const country = countryOptions.find(c => c.code === filters.country);
    return country ? `${country.flag} ${country.name}` : filters.country;
  };

  // Get selected payment terms labels
  const getSelectedPaymentTermsLabels = () => {
    if (!filters.paymentTerms || !Array.isArray(filters.paymentTerms) || filters.paymentTerms.length === 0) return '';
    const selected = paymentTermOptions.filter(option =>
      filters.paymentTerms!.includes(option.value)
    );
    return selected.map(option => option.label).join(', ');
  };

  // Get selected status labels
  const getSelectedStatusLabels = () => {
    if (!filters.status || !Array.isArray(filters.status) || filters.status.length === 0) return '';
    const selected = statusOptions.filter(option =>
      filters.status!.includes(option.value)
    );
    return selected.map(option => option.label).join(', ');
  };

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <Filter className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Filters</h3>
            <p className="text-sm text-gray-400">
              {activeFilterCount > 0 
                ? `${activeFilterCount} active filter${activeFilterCount !== 1 ? 's' : ''}`
                : 'No filters applied'
              }
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {activeFilterCount > 0 && (
            <button
              onClick={handleReset}
              className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Clear All</span>
            </button>
          )}
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="px-4 pb-3 border-b border-gray-700">
          <div className="flex flex-wrap gap-2">
            {filters.search && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm">
                <Search className="h-3 w-3" />
                <span>"{filters.search}"</span>
                <button
                  onClick={() => clearFilter('search')}
                  className="hover:text-blue-300 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            
            {filters.status && filters.status.length > 0 && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                <Building2 className="h-3 w-3" />
                <span>{getSelectedStatusLabels()}</span>
                <button
                  onClick={() => clearFilter('status')}
                  className="hover:text-green-300 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            
            {filters.country && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                <Globe className="h-3 w-3" />
                <span>{getSelectedCountryName()}</span>
                <button
                  onClick={() => clearFilter('country')}
                  className="hover:text-purple-300 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            
            {filters.paymentTerms && filters.paymentTerms.length > 0 && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-sm">
                <CreditCard className="h-3 w-3" />
                <span>{getSelectedPaymentTermsLabels()}</span>
                <button
                  onClick={() => clearFilter('paymentTerms')}
                  className="hover:text-orange-300 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            
            {(filters.dateFrom || filters.dateTo) && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                <Calendar className="h-3 w-3" />
                <span>
                  {filters.dateFrom && filters.dateTo
                    ? `${new Date(filters.dateFrom).toLocaleDateString()} - ${new Date(filters.dateTo).toLocaleDateString()}`
                    : (filters.dateFrom ? new Date(filters.dateFrom).toLocaleDateString() : filters.dateTo ? new Date(filters.dateTo).toLocaleDateString() : '')
                  }
                </span>
                <button
                  onClick={() => {
                    clearFilter('dateFrom');
                    clearFilter('dateTo');
                  }}
                  className="hover:text-yellow-300 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filter Options */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 space-y-6"
          >
            {/* Search Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Search Customers
              </label>
              <div className="relative">
                <Search className="absolute h-4 w-4 text-gray-400" style={{ left: '20px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    updateFilter('search', e.target.value);
                  }}
                  placeholder="Search by name, email, company..."
                  className="w-full pr-4 py-2 bg-secondary border border-border rounded-full text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary"
                  style={{ paddingLeft: '52px' }}
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Status
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {statusOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center space-x-3 p-3 bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={filters.status?.includes(option.value) || false}
                      onChange={() => toggleStatus(option.value)}
                      className="w-4 h-4 text-blue-600 bg-gray-600 border-gray-500 rounded focus:ring-blue-500 focus:ring-2"
                    />
                    <span className={`text-sm font-medium ${option.color}`}>
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Country Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Country
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                  className="w-full flex items-center justify-between px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white hover:bg-gray-600 transition-colors"
                >
                  <span className={filters.country ? 'text-white' : 'text-gray-400'}>
                    {filters.country ? getSelectedCountryName() : 'Select country'}
                  </span>
                  {showCountryDropdown ? (
                    <ChevronUp className="h-4 w-4 text-gray-400 mr-1" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-400 mr-1" />
                  )}
                </button>

                {showCountryDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-gray-700 border border-gray-600 rounded-md shadow-lg max-h-60 overflow-hidden">
                    <div className="p-2 border-b border-gray-600">
                      <div className="relative">
                        <Search className="absolute h-4 w-4 text-gray-400" style={{ left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                          type="text"
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          placeholder="Search countries..."
                          className="w-full pr-4 py-2 bg-gray-600 border border-gray-500 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          style={{ paddingLeft: '48px' }}
                        />
                      </div>
                    </div>
                    
                    <div className="max-h-48 overflow-y-auto">
                      {filteredCountries.map((country) => (
                        <button
                          key={country.code}
                          onClick={() => selectCountry(country.code)}
                          className="w-full flex items-center space-x-3 px-3 py-2 text-left text-white hover:bg-gray-600 transition-colors"
                        >
                          <span className="text-lg">{country.flag}</span>
                          <div>
                            <div className="font-medium">{country.name}</div>
                            <div className="text-sm text-gray-400">{country.code}</div>
                          </div>
                          {filters.country === country.code && (
                            <Check className="h-4 w-4 text-blue-400 ml-auto" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Terms Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Payment Terms
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {paymentTermOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center space-x-3 p-3 bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={filters.paymentTerms?.includes(option.value) || false}
                      onChange={() => togglePaymentTerms(option.value)}
                      className="w-4 h-4 text-blue-600 bg-gray-600 border-gray-500 rounded focus:ring-blue-500 focus:ring-2"
                    />
                    <div>
                      <div className="text-sm font-medium text-white">
                        {option.label}
                      </div>
                      <div className="text-xs text-gray-400">
                        {option.description}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Date Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Date Range
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    From Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={filters.dateFrom instanceof Date ? filters.dateFrom.toISOString().split('T')[0] : filters.dateFrom || ''}
                      onChange={(e) => handleDateChange('from', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    To Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={filters.dateTo instanceof Date ? filters.dateTo.toISOString().split('T')[0] : filters.dateTo || ''}
                      onChange={(e) => handleDateChange('to', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Filter by customer creation date or last activity date
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-700">
              <div className="text-sm text-gray-400">
                {activeFilterCount > 0 && (
                  <span>
                    {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''} applied
                  </span>
                )}
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors"
                >
                  Reset All
                </button>
                
                <button
                  onClick={() => setIsExpanded(false)}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomerFiltersComponent;
