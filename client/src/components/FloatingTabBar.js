import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { 
  Plus,
  Sun,
  Moon
} from 'lucide-react';

// Theme Toggle Component
const AnimatedThemeToggle = () => {
  const { toggleTheme, isDark } = useTheme();

  return (
    <div
      onClick={toggleTheme}
      className="relative w-12 h-6 rounded-full cursor-pointer transition-all duration-200 hover:opacity-80"
      style={{
        backgroundColor: isDark ? '#6b7280' : '#9ca3af'
      }}
    >
      <div
        className="absolute top-0.5 w-5 h-5 rounded-full flex items-center justify-center"
        style={{
          left: isDark ? '1.625rem' : '0.125rem',
          backgroundColor: isDark ? '#374151' : '#f9fafb',
          transition: 'left 0.2s ease'
        }}
      >
        {isDark ? (
          <Moon className="w-3 h-3" style={{ color: '#fbbf24' }} />
        ) : (
          <Sun className="w-3 h-3" style={{ color: '#fbbf24' }} />
        )}
      </div>
    </div>
  );
};

const FloatingTabBar = () => {
  const { isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('');

  // Navigation items - streamlined to invoice creation only
  const navigationTabs = [
    { 
      path: '/', 
      icon: Plus, 
      label: 'Create Invoice'
    }
  ];

  // Set active tab based on current path
  useEffect(() => {
    const currentPath = location.pathname;
    if (currentPath === '/') {
      setActiveTab('/');
    }
  }, [location.pathname]);

  return (
    <>
      {/* Desktop Floating Tab Bar */}
      <div className="hidden md:block fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
        <div className="flex items-center space-x-4">
          {/* Main Navigation Bar */}
            <motion.div 
              className="backdrop-blur-xl px-0.5 py-1.5 border border-white/10"
              style={{
                background: 'var(--nav-background)',
                boxShadow: 'var(--nav-shadow)',
                borderRadius: '9999px',
                height: '56px',
                minHeight: '56px'
              }}
          >
          <div className="flex items-center space-x-0.5" style={{ height: '100%', alignItems: 'center', paddingRight: '8px' }}>
          {/* Logo */}
          <div className="flex items-center px-2 py-1.5">
            <motion.div 
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer relative"
              style={{
                background: 'rgba(167, 238, 67, 0.15)',
                border: '1px solid rgba(167, 238, 67, 0.3)'
              }}
              onClick={() => navigate('/dashboard')}
            >
              <span 
                className="font-medium text-xs"
                style={{ 
                  color: 'var(--primary)'
                }}
              >
                invo
              </span>
            </motion.div>
          </div>

          {/* Divider */}
          <div className="h-6 w-px bg-white/20"></div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 p-1" style={{ height: '40px', alignItems: 'center' }}>
            {navigationTabs.map((tab) => (
              <div key={tab.path} className="relative">
                   <motion.button
                     onClick={() => navigate(tab.path)}
                     className={`group flex items-center space-x-2 px-4 py-2 rounded-[20px] text-sm font-medium transition-all duration-200 border ${
                       activeTab === tab.path
                         ? 'border-primary/50 text-primary'
                         : 'border-transparent nav-text hover:border-white/30'
                     }`}
                     style={{
                       background: activeTab === tab.path ? 'rgba(167, 238, 67, 0.12)' : 'transparent',
                       backdropFilter: activeTab === tab.path ? 'blur(20px)' : 'none',
                       WebkitBackdropFilter: activeTab === tab.path ? 'blur(20px)' : 'none',
                       boxShadow: activeTab === tab.path 
                         ? 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.1)' 
                         : 'none',
                       height: '36px',
                       minWidth: 'fit-content',
                       flexShrink: 0,
                       whiteSpace: 'nowrap'
                     }}
                   >
                  <tab.icon 
                    size={16} 
                    className={activeTab === tab.path ? 'text-primary' : 'nav-text'} 
                  />
                  <span className="hidden lg:block" style={{ 
                    textShadow: 'none',
                    WebkitTextStroke: 'none',
                    textStroke: 'none',
                    whiteSpace: 'nowrap'
                  }}>{tab.label}</span>
                </motion.button>

            </div>
          ))}
          </div>

          {/* Theme Toggle - Animated Switch */}
          <div className="relative mr-2">
            <AnimatedThemeToggle />
          </div>

          {/* Profile dropdown removed for MVP */}
        </div>
      </motion.div>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar - Hidden per user request */}
    </>
  );
};

export default FloatingTabBar;