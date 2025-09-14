import React from 'react';

const StatusBadge = ({ status, size = 'default', className = '' }) => {
  const getStatusConfig = (status) => {
    const configs = {
      'Draft': {
        circleColor: 'bg-gray-400',
        badgeColor: 'bg-gray-100 text-gray-700 border-gray-300',
        text: 'Draft'
      },
      'Sent': {
        circleColor: 'bg-blue-400',
        badgeColor: 'bg-blue-400/25 text-blue-200 border-blue-400/40',
        text: 'Sent'
      },
      'Paid': {
        circleColor: 'bg-emerald-400',
        badgeColor: 'bg-emerald-400/25 text-emerald-200 border-emerald-400/40',
        text: 'Paid'
      },
      'Overdue': {
        circleColor: 'bg-red-400',
        badgeColor: 'bg-red-400/25 text-red-200 border-red-400/40',
        text: 'Overdue'
      },
      'Cancelled': {
        circleColor: 'bg-gray-500',
        badgeColor: 'bg-gray-100 text-gray-700 border-gray-400',
        text: 'Cancelled'
      },
      'Pending': {
        circleColor: 'bg-amber-400',
        badgeColor: 'bg-amber-400/25 text-amber-200 border-amber-400/40',
        text: 'Pending'
      },
      'Completed': {
        circleColor: 'bg-emerald-400',
        badgeColor: 'bg-emerald-400/25 text-emerald-200 border-emerald-400/40',
        text: 'Completed'
      },
      'Failed': {
        circleColor: 'bg-red-400',
        badgeColor: 'bg-red-400/25 text-red-200 border-red-400/40',
        text: 'Failed'
      },
      'Partially Paid': {
        circleColor: 'bg-amber-400',
        badgeColor: 'bg-amber-400/25 text-amber-200 border-amber-400/40',
        text: 'Partially Paid'
      },
      'Processing': {
        circleColor: 'bg-blue-400',
        badgeColor: 'bg-blue-400/25 text-blue-200 border-blue-400/40',
        text: 'Processing'
      },
      'Refunded': {
        circleColor: 'bg-violet-400',
        badgeColor: 'bg-violet-400/25 text-violet-200 border-violet-400/40',
        text: 'Refunded'
      }
    };

    return configs[status] || configs['Draft'];
  };

  const getSizeClasses = (size) => {
    const sizes = {
      'small': {
        circle: 'w-2 h-2',
        badge: 'px-2 py-0.5 text-xs',
        text: 'text-xs'
      },
      'default': {
        circle: 'w-2.5 h-2.5',
        badge: 'px-3 py-1 text-sm',
        text: 'text-sm'
      },
      'large': {
        circle: 'w-3 h-3',
        badge: 'px-4 py-1.5 text-base',
        text: 'text-base'
      }
    };

    return sizes[size] || sizes['default'];
  };

  const config = getStatusConfig(status);
  const sizeClasses = getSizeClasses(size);

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      {/* Status circle */}
      <div className={`${config.circleColor} ${sizeClasses.circle} rounded-full ring-2 ring-white/10 transition-all duration-200`}></div>
      
      {/* Status badge */}
      <span className={`${config.badgeColor} ${sizeClasses.badge} rounded-full font-medium ${sizeClasses.text} leading-none border backdrop-blur-sm bg-gradient-to-r from-white/10 to-white/5 transition-all duration-200 relative overflow-hidden min-w-[60px] text-center`}>
        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 transition-opacity duration-200"></div>
        <span className="relative z-10">{config.text}</span>
      </span>
    </div>
  );
};

export default StatusBadge;
