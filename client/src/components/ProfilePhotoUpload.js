import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, X, User } from 'lucide-react';
import { customAlert } from '../utils/alertUtils';

const ProfilePhotoUpload = ({ 
  currentPhoto, 
  onPhotoChange, 
  size = 'large',
  className = '',
  showUploadButton = true 
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const sizeClasses = {
    small: 'w-8 h-8',
    medium: 'w-12 h-12',
    large: 'w-24 h-24',
    xlarge: 'w-32 h-32'
  };

  const iconSizes = {
    small: 'w-4 h-4',
    medium: 'w-6 h-6',
    large: 'w-8 h-8',
    xlarge: 'w-10 h-10'
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        await customAlert('Please select a valid image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        await customAlert('Image size must be less than 5MB');
        return;
      }

      setIsUploading(true);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target.result);
        setIsUploading(false);
        
        // Convert to base64 for storage
        const base64 = e.target.result;
        onPhotoChange(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setPreview(null);
    onPhotoChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const displayPhoto = preview || currentPhoto;

  return (
    <div className={`relative ${className}`}>
      {/* Profile Photo Display */}
      <div className={`${sizeClasses[size]} rounded-full overflow-hidden border-2 border-border bg-card flex items-center justify-center relative group`}>
        {displayPhoto ? (
          <img 
            src={displayPhoto} 
            alt="Profile" 
            className="w-full h-full object-cover"
          />
        ) : (
          <User className={`${iconSizes[size]} text-muted-foreground`} />
        )}

        {/* Upload Overlay */}
        {showUploadButton && (
          <motion.div 
            className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            whileHover={{ scale: 1.05 }}
          >
            <div className="flex flex-col items-center space-y-1">
              <Camera className="w-4 h-4 text-white" />
              <span className="text-xs text-white font-medium">Change</span>
            </div>
          </motion.div>
        )}

        {/* Loading Overlay */}
        <AnimatePresence>
          {isUploading && (
            <motion.div 
              className="absolute inset-0 bg-black/50 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Action Buttons */}
      {showUploadButton && (
        <div className="flex items-center justify-center space-x-2 mt-3">
          <motion.button
            onClick={handleUploadClick}
            className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-800 hover:bg-gray-700 focus-within:ring-2 focus-within:ring-lime-500 focus-within:ring-offset-2 focus-within:ring-offset-gray-900 cursor-pointer transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Upload className="h-4 w-4 mr-2" />
            <span>Choose File</span>
          </motion.button>
          
          {displayPhoto && (
            <motion.button
              onClick={handleRemovePhoto}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <X className="h-4 w-4 mr-2" />
              <span>Remove</span>
            </motion.button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfilePhotoUpload;
