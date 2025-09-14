import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, AlertCircle, XCircle, Clock, Info } from 'lucide-react';

// Badge variants
export type BadgeVariant = 
  | 'success' 
  | 'warning' 
  | 'danger' 
  | 'info' 
  | 'pending' 
  | 'active' 
  | 'inactive' 
  | 'archived';

// Badge sizes
export type BadgeSize = 'sm' | 'md' | 'lg';

// Badge props interface
export interface StatusBadgeProps {
  variant: BadgeVariant;
  text: string;
  size?: BadgeSize;
  showIcon?: boolean;
  className?: string;
}

// Badge variant styles
const badgeVariants = {
  success: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
    icon: CheckCircle,
    iconColor: 'text-green-600'
  },
  warning: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border-yellow-200',
    icon: AlertCircle,
    iconColor: 'text-yellow-600'
  },
  danger: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200',
    icon: XCircle,
    iconColor: 'text-red-600'
  },
  info: {
    bg: 'bg-info',
    text: 'text-info',
    border: 'border-info',
    icon: Info,
    iconColor: 'text-blue-600'
  },
  pending: {
    bg: 'bg-orange-100',
    text: 'text-orange-800',
    border: 'border-orange-200',
    icon: Clock,
    iconColor: 'text-orange-600'
  },
  active: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
    icon: CheckCircle,
    iconColor: 'text-green-600'
  },
  inactive: {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    border: 'border-border',
    icon: AlertCircle,
    iconColor: 'text-gray-600'
  },
  archived: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200',
    icon: XCircle,
    iconColor: 'text-red-600'
  }
};

// Badge size styles
const badgeSizes = {
  sm: {
    padding: 'px-2 py-1',
    text: 'text-xs',
    icon: 'h-3 w-3'
  },
  md: {
    padding: 'px-3 py-1.5',
    text: 'text-sm',
    icon: 'h-4 w-4'
  },
  lg: {
    padding: 'px-4 py-2',
    text: 'text-base',
    icon: 'h-5 w-5'
  }
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  variant,
  text,
  size = 'md',
  showIcon = true,
  className = ''
}) => {
  const variantStyles = badgeVariants[variant];
  const sizeStyles = badgeSizes[size];
  const IconComponent = variantStyles.icon;

  const baseStyles = `
    inline-flex items-center font-medium rounded-full border
    transition-all duration-200 ease-in-out
    ${variantStyles.bg}
    ${variantStyles.text}
    ${variantStyles.border}
    ${sizeStyles.padding}
    ${sizeStyles.text}
    ${className}
  `;

  return (
    <motion.span
      className={baseStyles}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      role="status"
      aria-label={`Status: ${text}`}
    >
      {showIcon && (
        <IconComponent 
          className={`${sizeStyles.icon} ${variantStyles.iconColor} mr-1.5 flex-shrink-0`} 
          aria-hidden="true"
        />
      )}
      <span>{text}</span>
    </motion.span>
  );
};

export default StatusBadge;
