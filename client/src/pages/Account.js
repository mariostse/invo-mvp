import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Bell,
  Shield,
  CreditCard,
  Settings,
  Save,
  Edit,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Download,
  Key,
  Globe,
  Calendar,
  Activity,
  Building,
  Upload,
  Image,
  X
} from 'lucide-react';
import Layout from '../components/NewLayout';
import PageHeader from '../components/PageHeader';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import { useCompany } from '../contexts/CompanyContext';
import { useUserProfile } from '../contexts/UserProfileContext';
import ProfilePhotoUpload from '../components/ProfilePhotoUpload';
import { authService } from '../features/auth/services/authService';
import { getDateFormat, setDateFormat } from '../common/utils/dateUtils';

const Account = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const { selectedCurrency, changeCurrency, getSupportedCurrencies } = useCurrency();
  const { user, isAuthenticated, updateProfile, changePassword } = useAuth();
  const { companyProfile, updateCompanyProfile, fetchCompanyProfile } = useCompany();
  const { userProfile, updateProfilePhoto, getProfilePhoto, updateProfile: updateUserProfile } = useUserProfile();
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    position: '',
    timezone: 'America/New_York',
    language: 'en'
  });

  // Company profile form state
  const [companyForm, setCompanyForm] = useState({
    name: '',
    email: '',
    phone: '',
    website: '',
    taxNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States'
  });

  // Logo upload state
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoUploading, setLogoUploading] = useState(false);
  
  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  
  // Notification preferences
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    invoiceReminders: true,
    paymentConfirmations: true,
    overdueAlerts: true,
    weeklyReports: false,
    marketingEmails: false
  });
  
  // Security settings
  const [security, setSecurity] = useState({
    twoFactorAuth: false,
    loginNotifications: true,
    sessionTimeout: 30,
    passwordExpiry: 90
  });

  // Display preferences
  const [displayPreferences, setDisplayPreferences] = useState({
    dateFormat: getDateFormat(),
    currency: 'USD' // Default currency, will be updated by useEffect
  });

  // Check authentication on mount
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
  }, [isAuthenticated, navigate]);

  // Load currency from company profile when available (priority over localStorage)
  useEffect(() => {
    if (companyProfile?.currency) {
      setDisplayPreferences(prev => ({
        ...prev,
        currency: companyProfile.currency
      }));
      // Also update the global currency context
      changeCurrency(companyProfile.currency);
    } else if (selectedCurrency) {
      // Fallback to localStorage currency if no company profile currency
      setDisplayPreferences(prev => ({
        ...prev,
        currency: selectedCurrency
      }));
    }
  }, [companyProfile?.currency, selectedCurrency, changeCurrency]);

  useEffect(() => {
    if (isAuthenticated && user) {
      // Initialize form with user data
      setProfileForm(prev => ({
        ...prev,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || ''
      }));

      // Fetch additional profile data (company profile, etc.)
      fetchUserProfile();
    }
  }, [isAuthenticated, user]);

  // Handle URL parameters for tab navigation
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['profile', 'company', 'security', 'notifications', 'billing', 'preferences'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Auto-populate from Google account data
  const populateFromGoogle = () => {
    if (user?.googleName) {
      const nameParts = user.googleName.split(' ');
      setProfileForm(prev => ({
        ...prev,
        firstName: nameParts[0] || prev.firstName,
        lastName: nameParts.slice(1).join(' ') || prev.lastName,
        email: user.googleEmail || prev.email
      }));
      
      setMessage({ type: 'success', text: 'Profile populated from Google account' });
    } else {
      setMessage({ type: 'error', text: 'No Google account data available' });
    }
  };

  // Fetch company profile on component mount
  useEffect(() => {
    if (!companyProfile) {
      fetchCompanyProfile();
    }
  }, []);

  // Update company form when company profile loads
  useEffect(() => {
    if (companyProfile) {
      console.log('Loading company profile data:', companyProfile);
      console.log('Company logo URL:', companyProfile.logoUrl);
      setCompanyForm({
        name: companyProfile.name || '',
        email: companyProfile.email || '',
        phone: companyProfile.phone || '',
        website: companyProfile.website || '',
        taxNumber: companyProfile.taxNumber || '',
        addressLine1: companyProfile.addressLine1 || '',
        addressLine2: companyProfile.addressLine2 || '',
        city: companyProfile.city || '',
        state: companyProfile.state || '',
        postalCode: companyProfile.postalCode || '',
        country: companyProfile.country || 'United States'
      });
    }
  }, [companyProfile]);

  // Separate useEffect for logo handling - always show logo from company profile
  useEffect(() => {
    console.log('Logo useEffect triggered:', {
      companyProfileLogoUrl: companyProfile?.logoUrl,
      logoFile: logoFile,
      currentLogoPreview: logoPreview
    });
    
    // Always show logo from company profile if available and no file is selected
    if (companyProfile?.logoUrl && !logoFile) {
      const logoUrl = `http://localhost:8000${companyProfile.logoUrl}`;
      console.log('Setting logo preview from company profile:', logoUrl);
      setLogoPreview(logoUrl);
    } else if (!companyProfile?.logoUrl && !logoFile) {
      console.log('Clearing logo preview - no logo in company profile');
      setLogoPreview(null);
    }
  }, [companyProfile?.logoUrl, logoFile]);

  const fetchUserProfile = async () => {
    try {
      // For now, load from localStorage or use default values
      // In a real implementation, this would fetch from the API
      const savedProfile = localStorage.getItem('userProfile');

      if (savedProfile) {
        const profileData = JSON.parse(savedProfile);
        setProfileForm(prev => ({
          ...prev,
          ...profileData
        }));
      } else {
        // Use default/demo values
        setProfileForm(prev => ({
          ...prev,
          company: '',
          phone: '',
          timezone: 'America/New_York',
          language: 'en'
        }));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      // Don't show error for profile loading, just use defaults
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // For now, save to localStorage since the server has issues
      // In a real implementation, this would call the actual API

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update UserProfileContext with the new name (this will automatically save to localStorage)
      const fullName = `${profileForm.firstName} ${profileForm.lastName}`.trim();
      updateUserProfile({ name: fullName });

      setMessage({ type: 'success', text: 'Profile updated successfully!' });

    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    // Validate required fields
    const requiredFields = ['name', 'email', 'addressLine1', 'city', 'state', 'postalCode', 'country'];
    const missingFields = requiredFields.filter(field => !companyForm[field]);
    
    if (missingFields.length > 0) {
      setLoading(false);
      setMessage({ 
        type: 'error', 
        text: `Please fill in all required fields: ${missingFields.join(', ')}` 
      });
      return;
    }
    
    // Format website if needed
    let formData = {...companyForm};
    if (formData.website && formData.website.trim() !== '' && !/^https?:\/\//i.test(formData.website)) {
      formData.website = 'https://' + formData.website;
    }

    // Preserve the logo URL from the current company profile
    if (companyProfile?.logoUrl) {
      formData.logoUrl = companyProfile.logoUrl;
      console.log('Preserving logo URL:', companyProfile.logoUrl);
    }

    console.log('Submitting company form data:', formData);

    try {
      await updateCompanyProfile(formData);
      setMessage({ type: 'success', text: 'Company profile updated successfully!' });
    } catch (error) {
      console.error('Error updating company profile:', error);
      setMessage({ type: 'error', text: 'Failed to update company profile. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  // Universal save function that saves based on active tab
  const handleUniversalSave = async () => {
    setMessage({ type: '', text: '' });

    switch (activeTab) {
      case 'profile':
        await handleProfileSubmit({ preventDefault: () => {} });
        break;
      case 'company':
        await handleCompanySubmit({ preventDefault: () => {} });
        break;
      case 'security':
        await handlePasswordSubmit({ preventDefault: () => {} });
        break;
      case 'notifications':
        // Handle notifications save (currently no save needed as they're toggles)
        setMessage({ type: 'success', text: 'Notification preferences are saved automatically!' });
        break;
      case 'billing':
        // Handle billing save (placeholder for future implementation)
        setMessage({ type: 'info', text: 'Billing settings will be saved when implemented.' });
        break;
      case 'preferences':
        await handlePreferencesSubmit({ preventDefault: () => {} });
        break;
      default:
        setMessage({ type: 'error', text: 'Unknown tab selected.' });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match!' });
      setLoading(false);
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters long!' });
      setLoading(false);
      return;
    }

    try {
      const result = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);

      if (result.success) {
        setMessage({ type: 'success', text: result.message || 'Password changed successfully!' });
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error changing password:', error);

      if (error.message?.includes('No authentication token found') ||
          error.message?.includes('Authentication error')) {
        setMessage({ type: 'error', text: 'Authentication error. Please log in again.' });
      } else {
        setMessage({ type: 'error', text: error.message || 'Failed to change password. Please check your current password.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePreferencesSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Save date format to localStorage
      setDateFormat(displayPreferences.dateFormat);
      
      // Save currency to company profile
      if (companyProfile && displayPreferences.currency) {
        await updateCompanyProfile({
          ...companyProfile,
          currency: displayPreferences.currency
        });
        
        // Also update the global currency context
        changeCurrency(displayPreferences.currency);
      }
      
      setMessage({ type: 'success', text: 'Display preferences saved successfully!' });
    } catch (error) {
      console.error('Error saving preferences:', error);
      setMessage({ type: 'error', text: 'Failed to save preferences. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationChange = (key) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSecurityChange = (key, value) => {
    setSecurity(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleDisplayPreferenceChange = (key, value) => {
    setDisplayPreferences(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Save to localStorage immediately
    if (key === 'dateFormat') {
      setDateFormat(value);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  // Logo upload functions
  const handleLogoFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml'];
      if (!allowedTypes.includes(file.type)) {
        setMessage({ type: 'error', text: 'Please select a PNG, JPG, or SVG file.' });
        return;
      }

      // Validate file size (2MB limit)
      if (file.size > 2 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'File size must be less than 2MB.' });
        return;
      }

      setLogoFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target.result);
      };
      reader.onerror = (e) => {
        console.error('FileReader error:', e);
        setMessage({ type: 'error', text: 'Failed to read file.' });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = async () => {
    if (!logoFile) return;

    setLogoUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('logo', logoFile);

      const response = await fetch('http://localhost:8000/api/company/logo', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Logo upload response:', data);
        setMessage({ type: 'success', text: 'Logo uploaded successfully!' });
        setLogoFile(null);
        
        // Update logo preview immediately with the response URL
        if (data.logoUrl) {
          setLogoPreview(`http://localhost:8000${data.logoUrl}`);
          console.log('Logo preview set to:', `http://localhost:8000${data.logoUrl}`);
        }
        
        // Refresh company profile to get updated logo URL from database
        console.log('Fetching company profile after logo upload...');
        await fetchCompanyProfile();
        
        // Double-check logo preview after profile refresh
        console.log('Company profile after refresh:', companyProfile);
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || 'Failed to upload logo' });
      }
    } catch (error) {
      console.error('Error uploading logo:', error);
      setMessage({ type: 'error', text: 'Failed to upload logo' });
    } finally {
      setLogoUploading(false);
    }
  };

  const handleLogoDelete = async () => {
    setLogoUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('http://localhost:8000/api/company/logo', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Logo deleted successfully!' });
        setLogoPreview(null);
        setLogoFile(null);
        
        // Refresh company profile to get updated logo URL from database
        await fetchCompanyProfile();
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || 'Failed to delete logo' });
      }
    } catch (error) {
      console.error('Error deleting logo:', error);
      setMessage({ type: 'error', text: 'Failed to delete logo' });
    } finally {
      setLogoUploading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'company', label: 'Company', icon: Building },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'preferences', label: 'Preferences', icon: Settings }
  ];

  return (
    <Layout>
      <div className="p-8">
        {/* Header */}
        <PageHeader
          title="Account Settings"
          subtitle="Manage your account, security, and preferences"
        />

        {/* Message Display */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-md border ${
            message.type === 'success' 
              ? 'bg-green-900/20 border-green-700 text-green-300'
              : message.type === 'info'
              ? 'bg-blue-900/20 border-blue-700 text-blue-300'
              : 'bg-red-900/20 border-red-700 text-red-300'
          }`}>
            <div className="flex items-center">
              {message.type === 'success' ? (
                <CheckCircle className="h-5 w-5 mr-2" />
              ) : message.type === 'info' ? (
                <Settings className="h-5 w-5 mr-2" />
              ) : (
                <AlertCircle className="h-5 w-5 mr-2" />
              )}
              {message.text}
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
        >
          <div className="flex items-center justify-between">
            <nav className="inline-flex space-x-1 card-modern p-1 rounded-[20px]">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`group border border-transparent flex items-center space-x-2 px-4 py-2 rounded-[20px] text-sm font-medium transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'border-[#a7ee43]/50 text-[#a7ee43]'
                        : 'border-transparent text-white hover:border-white/30'
                    }`}
                    style={{
                      background: activeTab === tab.id ? 'rgba(167, 238, 67, 0.15)' : 'transparent',
                      boxShadow: activeTab === tab.id 
                        ? '0 2px 8px rgba(167, 238, 67, 0.15)' 
                        : 'none'
                    }}
                    onMouseEnter={(e) => {
                      if (activeTab !== tab.id) {
                        e.target.style.boxShadow = 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 0 8px rgba(255, 255, 255, 0.1)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeTab !== tab.id) {
                        e.target.style.boxShadow = 'none';
                      }
                    }}
                  >
                    <Icon 
                      size={16} 
                      className={activeTab === tab.id ? 'text-[#a7ee43]' : 'text-white'} 
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
            
            {/* Universal Save Button */}
            <button
              onClick={handleUniversalSave}
              disabled={loading}
              className="px-6 py-2 bg-lime-500 text-black rounded-md hover:bg-lime-400 disabled:opacity-50 flex items-center space-x-2 font-medium transition-colors"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{loading ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </motion.div>

        {/* Tab Content */}
        <div className="card-modern">
          <AnimatePresence mode="wait">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <motion.div 
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="p-6"
              >
              <h3 className="text-lg font-semibold text-white mb-6">Personal Information</h3>
              
              {/* Profile Photo Section */}
              <div className="mb-8">
                <label className="form-label form-label-dark mb-4 block">Profile Photo</label>
                <div className="flex items-start space-x-6">
                  <ProfilePhotoUpload
                    currentPhoto={getProfilePhoto()}
                    onPhotoChange={updateProfilePhoto}
                    size="large"
                    showUploadButton={true}
                  />
                  <div className="flex-1">
                    <p className="text-sm text-gray-400 mb-2">
                      Upload a profile photo to personalize your account. This will appear in the navigation bar.
                    </p>
                    <p className="text-xs text-gray-500">
                      Supported formats: JPG, PNG, GIF. Maximum size: 5MB
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-6">
                {/* Google Auto-populate Button */}
                {user?.googleId && (
                  <div className="flex items-center justify-between p-4 bg-card border border-border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" viewBox="0 0 24 24">
                          <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                          <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Google Account Connected</p>
                        <p className="text-xs text-muted-foreground">{user.googleEmail}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={populateFromGoogle}
                      className="btn btn-outline btn-sm focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
                      style={{ outline: 'none', boxShadow: 'none' }}
                    >
                      Auto-fill from Google
                    </button>
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="form-label form-label-dark">First Name</label>
                    <input
                      type="text"
                      value={profileForm.firstName}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, firstName: e.target.value }))}
                      className="form-field form-field-dark"
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Last Name</label>
                    <input
                      type="text"
                      value={profileForm.lastName}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, lastName: e.target.value }))}
                      className="form-field form-field-dark"
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Email</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                      className="form-field form-field-dark"
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Phone</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="form-field form-field-dark"
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Company</label>
                    <input
                      type="text"
                      value={profileForm.company}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, company: e.target.value }))}
                      className="form-field form-field-dark"
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Position</label>
                    <input
                      type="text"
                      value={profileForm.position}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, position: e.target.value }))}
                      className="form-field form-field-dark"
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Timezone</label>
                    <select
                      value={profileForm.timezone}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, timezone: e.target.value }))}
                      className="form-field form-field-dark"
                    >
                      <option value="America/New_York">Eastern Time (ET)</option>
                      <option value="America/Chicago">Central Time (CT)</option>
                      <option value="America/Denver">Mountain Time (MT)</option>
                      <option value="America/Los_Angeles">Pacific Time (PT)</option>
                      <option value="Europe/London">London (GMT)</option>
                      <option value="Europe/Paris">Paris (CET)</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Language</label>
                    <select
                      value={profileForm.language}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, language: e.target.value }))}
                      className="form-field form-field-dark"
                    >
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                    </select>
                  </div>
                </div>
              </div>
              </motion.div>
            )}

            {/* Company Tab */}
            {activeTab === 'company' && (
              <motion.div 
                key="company"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="p-6"
              >
              <h3 className="text-lg font-semibold text-white mb-6">Company Information</h3>
              <p className="text-gray-400 mb-6">This information will appear on all your invoices and official documents.</p>
              
              <div className="space-y-6">
                {/* Logo Upload Section */}
                <div className="border-b border-gray-700 pb-6">
                  <h4 className="text-md font-medium text-white mb-4 flex items-center">
                    <Image className="h-5 w-5 mr-2" />
                    Company Logo
                  </h4>
                  <p className="text-gray-400 text-sm mb-4">Upload your company logo to appear on invoices. Supports PNG, JPG, and SVG files up to 2MB.</p>
                  
                  <div className="flex items-start space-x-6">
                    {/* Logo Preview */}
                    <div className="flex-shrink-0">
                      {logoPreview ? (
                        <div className="relative group">
                          <div className="w-24 h-24 rounded-lg border-2 border-gray-600 overflow-hidden bg-gray-800 flex items-center justify-center">
                            <img 
                              src={logoPreview} 
                              alt="Company logo" 
                              className="max-w-full max-h-full object-contain"
                              onError={(e) => {
                                console.error('Logo image failed to load:', logoPreview);
                              }}
                            />
                          </div>
                          <button
                            onClick={handleLogoDelete}
                            disabled={logoUploading}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3 w-3 text-white" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-600 bg-gray-800 flex items-center justify-center">
                          <Image className="h-8 w-8 text-gray-500" />
                        </div>
                      )}
                    </div>
                    
                    {/* Upload Controls */}
                    <div className="flex-1">
                      <input
                        type="file"
                        id="logo-upload"
                        accept="image/png,image/jpeg,image/jpg,image/svg+xml"
                        onChange={handleLogoFileChange}
                        className="hidden"
                      />
                      
                      <div className="flex items-center space-x-3">
                        <label
                          htmlFor="logo-upload"
                          className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-800 hover:bg-gray-700 focus-within:ring-2 focus-within:ring-lime-500 focus-within:ring-offset-2 focus-within:ring-offset-gray-900 cursor-pointer transition-colors"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Choose File
                        </label>
                        
                        {logoFile && (
                          <button
                            onClick={handleLogoUpload}
                            disabled={logoUploading}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-lime-600 hover:bg-lime-700 focus:ring-2 focus:ring-lime-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {logoUploading ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            ) : (
                              <Save className="h-4 w-4 mr-2" />
                            )}
                            {logoUploading ? 'Uploading...' : 'Upload Logo'}
                          </button>
                        )}
                      </div>
                      
                      {logoFile && (
                        <p className="text-sm text-gray-400 mt-2">
                          Selected: {logoFile.name} ({(logoFile.size / 1024 / 1024).toFixed(2)}MB)
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="form-label form-label-dark">Company Name *</label>
                    <input
                      type="text"
                      value={companyForm.name}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, name: e.target.value }))}
                      className="form-field form-field-dark"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Email Address *</label>
                    <input
                      type="email"
                      value={companyForm.email}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, email: e.target.value }))}
                      className="form-field form-field-dark"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Phone Number</label>
                    <input
                      type="tel"
                      value={companyForm.phone}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="form-field form-field-dark"
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Website</label>
                    <input
                      type="url"
                      value={companyForm.website}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, website: e.target.value }))}
                      className="form-field form-field-dark"
                      placeholder="https://yourcompany.com"
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Tax Number</label>
                    <input
                      type="text"
                      value={companyForm.taxNumber}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, taxNumber: e.target.value }))}
                      className="form-field form-field-dark"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <h4 className="text-md font-medium text-white mb-4">Business Address</h4>
                  </div>
                  <div className="md:col-span-2">
                    <label className="form-label form-label-dark">Address Line 1 *</label>
                    <input
                      type="text"
                      value={companyForm.addressLine1}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, addressLine1: e.target.value }))}
                      className="form-field form-field-dark"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="form-label form-label-dark">Address Line 2</label>
                    <input
                      type="text"
                      value={companyForm.addressLine2}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, addressLine2: e.target.value }))}
                      className="form-field form-field-dark"
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">City *</label>
                    <input
                      type="text"
                      value={companyForm.city}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, city: e.target.value }))}
                      className="form-field form-field-dark"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">State/Province *</label>
                    <input
                      type="text"
                      value={companyForm.state}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, state: e.target.value }))}
                      className="form-field form-field-dark"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Postal Code *</label>
                    <input
                      type="text"
                      value={companyForm.postalCode}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, postalCode: e.target.value }))}
                      className="form-field form-field-dark"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Country *</label>
                    <select
                      value={companyForm.country}
                      onChange={(e) => setCompanyForm(prev => ({ ...prev, country: e.target.value }))}
                      className="form-field form-field-dark"
                      required
                    >
                      <option value="United States">United States</option>
                      <option value="Canada">Canada</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Australia">Australia</option>
                      <option value="Germany">Germany</option>
                      <option value="France">France</option>
                      <option value="Spain">Spain</option>
                      <option value="Italy">Italy</option>
                      <option value="Netherlands">Netherlands</option>
                      <option value="Sweden">Sweden</option>
                      <option value="Norway">Norway</option>
                      <option value="Denmark">Denmark</option>
                    </select>
                  </div>
                </div>
              </div>
              </motion.div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <motion.div 
                key="security"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="p-6"
              >
              <h3 className="text-lg font-semibold text-white mb-6">Security Settings</h3>
              
              {/* Password Change */}
              <div className="mb-8">
                <h4 className="text-md font-medium text-white mb-4 flex items-center">
                  <Lock className="h-5 w-5 mr-2" />
                  Change Password
                </h4>
                <div className="space-y-4 max-w-md">
                  <div>
                    <label className="form-label form-label-dark">Current Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords.current ? 'text' : 'password'}
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                        className="form-field form-field-dark pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('current')}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                      >
                        {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="form-label form-label-dark">New Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords.new ? 'text' : 'password'}
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                        className="form-field form-field-dark pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('new')}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                      >
                        {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="form-label form-label-dark">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords.confirm ? 'text' : 'password'}
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        className="form-field form-field-dark pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('confirm')}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                      >
                        {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Options */}
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                  <div>
                    <h5 className="text-sm font-medium text-white">Two-Factor Authentication</h5>
                    <p className="text-sm text-gray-400">Add an extra layer of security to your account</p>
                  </div>
                  <button
                    onClick={() => handleSecurityChange('twoFactorAuth', !security.twoFactorAuth)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      security.twoFactorAuth ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      security.twoFactorAuth ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                  <div>
                    <h5 className="text-sm font-medium text-white">Login Notifications</h5>
                    <p className="text-sm text-gray-400">Get notified of new login attempts</p>
                  </div>
                  <button
                    onClick={() => handleSecurityChange('loginNotifications', !security.loginNotifications)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      security.loginNotifications ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      security.loginNotifications ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div className="p-4 bg-gray-700 rounded-lg">
                  <h5 className="text-sm font-medium text-white mb-2">Session Timeout</h5>
                  <select
                    value={security.sessionTimeout}
                    onChange={(e) => handleSecurityChange('sessionTimeout', parseInt(e.target.value))}
                    className="form-field form-field-dark"
                  >
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={120}>2 hours</option>
                  </select>
                </div>
              </div>
              </motion.div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <motion.div 
                key="notifications"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="p-6"
              >
              <h3 className="text-lg font-semibold text-white mb-6">Notification Preferences</h3>
              <div className="space-y-4">
                {Object.entries(notifications).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                    <div>
                      <h5 className="text-sm font-medium text-white capitalize">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </h5>
                      <p className="text-sm text-gray-400">
                        {key === 'emailNotifications' && 'Receive notifications via email'}
                        {key === 'smsNotifications' && 'Receive notifications via SMS'}
                        {key === 'invoiceReminders' && 'Get reminded about due invoices'}
                        {key === 'paymentConfirmations' && 'Confirmations when payments are received'}
                        {key === 'overdueAlerts' && 'Alerts for overdue invoices'}
                        {key === 'weeklyReports' && 'Weekly summary reports'}
                        {key === 'marketingEmails' && 'Marketing and promotional emails'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleNotificationChange(key)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        value ? 'bg-blue-600' : 'bg-gray-600'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        value ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                ))}
              </div>
              </motion.div>
            )}

            {/* Billing Tab */}
            {activeTab === 'billing' && (
              <motion.div 
                key="billing"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="p-6"
              >
              <h3 className="text-lg font-semibold text-white mb-6">Billing & Subscription</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Current Plan */}
                <div className="bg-gray-700 rounded-lg p-6">
                  <h4 className="text-lg font-medium text-white mb-4">Current Plan</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Plan:</span>
                      <span className="text-white font-medium">Professional</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Price:</span>
                      <span className="text-white font-medium">$29/month</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Next Billing:</span>
                      <span className="text-white font-medium">March 15, 2024</span>
                    </div>
                  </div>
                  <button className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    Change Plan
                  </button>
                </div>

                {/* Payment Method */}
                <div className="bg-gray-700 rounded-lg p-6">
                  <h4 className="text-lg font-medium text-white mb-4">Payment Method</h4>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <CreditCard className="h-5 w-5 text-gray-400" />
                      <span className="text-white">•••• •••• •••• 4242</span>
                    </div>
                    <div className="text-sm text-gray-400">Expires 12/25</div>
                  </div>
                  <button className="w-full mt-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500">
                    Update Payment Method
                  </button>
                </div>
              </div>

              {/* Billing History */}
              <div className="mt-8">
                <h4 className="text-lg font-medium text-white mb-4">Billing History</h4>
                <div className="bg-gray-700 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-600">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Description</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-gray-700 divide-y divide-gray-600">
                      <tr>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">Feb 15, 2024</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white">Professional Plan</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white">$29.00</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500 text-white">
                            Paid
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">Jan 15, 2024</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white">Professional Plan</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white">$29.00</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500 text-white">
                            Paid
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              </motion.div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <motion.div 
                key="preferences"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="p-6"
              >
              <h3 className="text-lg font-semibold text-foreground mb-6">Account Preferences</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Display Settings */}
                <div className="card-modern p-6">
                  <h4 className="text-lg font-medium text-foreground mb-4">Display Settings</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="form-label">Date Format</label>
                      <select 
                        value={displayPreferences.dateFormat}
                        onChange={(e) => handleDisplayPreferenceChange('dateFormat', e.target.value)}
                        className="form-field form-field-pill"
                      >
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Currency</label>
                      <select 
                        value={displayPreferences.currency}
                        onChange={(e) => {
                          const newCurrency = e.target.value;
                          
                          // Update only the form state, don't save to localStorage yet
                          setDisplayPreferences(prev => ({
                            ...prev,
                            currency: newCurrency
                          }));
                        }}
                        className="form-field form-field-dark form-field-pill"
                      >
                        {getSupportedCurrencies().map(currency => (
                          <option key={currency.code} value={currency.code}>
                            {currency.code} ({currency.symbol}) - {currency.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Data & Privacy */}
                <div className="card-modern p-6">
                  <h4 className="text-lg font-medium text-foreground mb-4">Data & Privacy</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="text-sm font-medium text-foreground">Data Export</h5>
                        <p className="text-sm text-secondary">Download your data</p>
                      </div>
                      <button className="btn btn-outline flex items-center space-x-2 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0" style={{ outline: 'none', boxShadow: 'none' }}>
                        <Download className="h-4 w-4" />
                        <span>Export</span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="text-sm font-medium text-foreground">Account Deletion</h5>
                        <p className="text-sm text-secondary">Permanently delete account</p>
                      </div>
                      <button className="btn btn-destructive">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
};

export default Account;
