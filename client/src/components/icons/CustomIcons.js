import React from 'react';

export const DashboardIcon = ({ className = "w-6 h-6", ...props }) => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 48 48" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <rect x="8" y="28" width="8" height="10" rx="1" ry="1"/>
    <rect x="20" y="20" width="8" height="18" rx="1" ry="1"/>
    <rect x="32" y="14" width="8" height="24" rx="1" ry="1"/>
  </svg>
);

export const UsersIcon = ({ className = "w-6 h-6", ...props }) => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 48 48" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <circle cx="24" cy="16" r="8"/>
    <path d="M16 32c0-4 16-4 16 0v6H16v-6z"/>
  </svg>
);

export const InvoiceIcon = ({ className = "w-6 h-6", ...props }) => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 48 48" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <rect x="8" y="6" width="32" height="36" rx="3" ry="3" />
    <line x1="16" y1="14" x2="32" y2="14"/>
    <line x1="16" y1="22" x2="32" y2="22"/>
    <line x1="16" y1="30" x2="24" y2="30"/>
  </svg>
);

export const PaymentIcon = ({ className = "w-6 h-6", ...props }) => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 48 48" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <rect x="6" y="14" width="36" height="20" rx="3" ry="3"/>
    <line x1="6" y1="22" x2="42" y2="22"/>
    <rect x="12" y="28" width="8" height="4" fill="currentColor"/>
  </svg>
);

export const ReportsIcon = ({ className = "w-6 h-6", ...props }) => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 48 48" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <rect x="10" y="10" width="28" height="28" rx="2" ry="2"/>
    <line x1="16" y1="20" x2="32" y2="20"/>
    <line x1="16" y1="28" x2="32" y2="28"/>
    <line x1="16" y1="36" x2="28" y2="36"/>
  </svg>
);

export const SettingsIcon = ({ className = "w-6 h-6", ...props }) => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 48 48" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <circle cx="24" cy="24" r="10"/>
    <path d="M34 24l10 0m-10 0l-10 0m10 0l0 10m0-10l0-10"/>
    <circle cx="24" cy="24" r="3" fill="currentColor"/>
  </svg>
);

export const TimeTrackingIcon = ({ className = "w-6 h-6", ...props }) => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 48 48" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <circle cx="24" cy="24" r="18"/>
    <line x1="24" y1="12" x2="24" y2="24"/>
    <line x1="24" y1="24" x2="32" y2="30"/>
  </svg>
);
