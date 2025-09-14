import React, { createContext, useContext, useState, useEffect } from 'react';

const UserProfileContext = createContext();

export const useUserProfile = () => {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
};

export const UserProfileProvider = ({ children }) => {
  const [userProfile, setUserProfile] = useState({
    name: 'Admin User',
    email: 'admin@example.com',
    profilePhoto: null,
    role: 'Administrator',
    lastLogin: new Date().toISOString()
  });
  const [isInitialized, setIsInitialized] = useState(false);

  // Load profile data from localStorage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      try {
        const parsedProfile = JSON.parse(savedProfile);
        // Handle both old format (name) and new format (firstName, lastName)
        if (parsedProfile.firstName && parsedProfile.lastName) {
          parsedProfile.name = `${parsedProfile.firstName} ${parsedProfile.lastName}`.trim();
        }
        setUserProfile(prev => ({ ...prev, ...parsedProfile }));
      } catch (error) {
        console.error('Error parsing saved profile:', error);
      }
    }
    setIsInitialized(true);
  }, []);

  // Save profile data to localStorage whenever it changes (but not on initial load)
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('userProfile', JSON.stringify(userProfile));
    }
  }, [userProfile, isInitialized]);

  const updateProfile = (updates) => {
    setUserProfile(prev => ({ ...prev, ...updates }));
  };

  const updateProfilePhoto = (photoData) => {
    setUserProfile(prev => ({ ...prev, profilePhoto: photoData }));
  };

  const getDisplayName = () => {
    return userProfile.name || 'Admin User';
  };

  const getFirstName = () => {
    const name = getDisplayName();
    return name.split(' ')[0] || 'Admin';
  };

  const getFirstNameWithInitial = () => {
    const name = getDisplayName();
    const nameParts = name.split(' ');
    if (nameParts.length >= 2) {
      const firstName = nameParts[0];
      const surnameInitial = nameParts[nameParts.length - 1].charAt(0);
      return `${firstName} ${surnameInitial}`;
    }
    return nameParts[0] || 'Admin';
  };

  const getInitials = () => {
    const name = getDisplayName();
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getProfilePhoto = () => {
    return userProfile.profilePhoto;
  };

  const value = {
    userProfile,
    updateProfile,
    updateProfilePhoto,
    getDisplayName,
    getFirstName,
    getFirstNameWithInitial,
    getInitials,
    getProfilePhoto
  };

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
};
