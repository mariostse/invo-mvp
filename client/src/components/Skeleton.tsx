import React from 'react';
import { motion } from 'motion/react';

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
  animate?: boolean;
}

const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width = '100%',
  height = '1rem',
  rounded = true,
  animate = true
}) => {
  const baseClasses = `bg-muted ${rounded ? 'rounded' : ''}`;
  
  return (
    <motion.div
      className={`${baseClasses} ${className}`}
      style={{ width, height }}
      animate={animate ? {
        opacity: [0.5, 1, 0.5],
      } : {}}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    />
  );
};

// Pre-built skeleton components
export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`bg-card border border-border rounded-xl p-4 ${className}`}>
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center space-x-2">
        <Skeleton width={32} height={32} className="rounded-lg" />
        <div className="space-y-1">
          <Skeleton width={100} height={14} />
          <Skeleton width={80} height={12} />
        </div>
      </div>
      <Skeleton width={20} height={20} className="rounded" />
    </div>
    <div className="space-y-2">
      <Skeleton width="100%" height={16} />
      <Skeleton width="60%" height={14} />
    </div>
  </div>
);

export const SkeletonTableRow: React.FC<{ columns?: number }> = ({ columns = 4 }) => (
  <tr className="bg-card border border-border">
    {Array.from({ length: columns }).map((_, index) => (
      <td key={index} className="px-4 py-3">
        <Skeleton width="80%" height={14} />
      </td>
    ))}
  </tr>
);

export const SkeletonDashboardCard: React.FC = () => (
  <div className="bg-card border border-border rounded-xl p-4">
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center space-x-2">
        <Skeleton width={16} height={16} className="rounded" />
        <Skeleton width={80} height={14} />
      </div>
      <Skeleton width={14} height={14} className="rounded" />
    </div>
    <div className="space-y-1">
      <Skeleton width={100} height={20} />
      <div className="flex items-center space-x-1">
        <Skeleton width={12} height={12} className="rounded" />
        <Skeleton width={60} height={12} />
      </div>
    </div>
  </div>
);

export const SkeletonCustomerCard: React.FC = () => (
  <div className="bg-card border border-border rounded-xl p-4">
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center space-x-3">
        <Skeleton width={40} height={40} className="rounded-full" />
        <div className="space-y-1">
          <Skeleton width={120} height={14} />
          <Skeleton width={100} height={12} />
        </div>
      </div>
      <div className="flex space-x-2">
        <Skeleton width={24} height={24} className="rounded" />
        <Skeleton width={24} height={24} className="rounded" />
      </div>
    </div>
    <div className="grid grid-cols-3 gap-3 mb-3">
      <div className="text-center space-y-1">
        <Skeleton width={60} height={14} />
        <Skeleton width={80} height={12} />
      </div>
      <div className="text-center space-y-1">
        <Skeleton width={60} height={14} />
        <Skeleton width={80} height={12} />
      </div>
      <div className="text-center space-y-1">
        <Skeleton width={40} height={14} />
        <Skeleton width={80} height={12} />
      </div>
    </div>
  </div>
);

export const SkeletonInvoiceCard: React.FC = () => (
  <div className="bg-card border border-border rounded-xl p-4">
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center space-x-3">
        <Skeleton width={32} height={32} className="rounded-full" />
        <div className="space-y-1">
          <Skeleton width={100} height={14} />
          <Skeleton width={80} height={12} />
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <Skeleton width={60} height={20} className="rounded-full" />
        <Skeleton width={20} height={20} className="rounded" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1">
        <Skeleton width={80} height={12} />
        <Skeleton width={100} height={14} />
      </div>
      <div className="space-y-1">
        <Skeleton width={80} height={12} />
        <Skeleton width={100} height={14} />
      </div>
    </div>
  </div>
);

export const SkeletonChart: React.FC<{ height?: number }> = ({ height = 300 }) => (
  <div className="bg-card border border-border rounded-xl p-4">
    <div className="flex items-center justify-between mb-4">
      <div className="space-y-1">
        <Skeleton width={120} height={16} />
        <Skeleton width={80} height={14} />
      </div>
      <Skeleton width={24} height={24} className="rounded" />
    </div>
    <div className="space-y-3" style={{ height }}>
      <Skeleton width="100%" height={height * 0.8} className="rounded" />
      <div className="flex justify-between">
        <Skeleton width={60} height={12} />
        <Skeleton width={60} height={12} />
        <Skeleton width={60} height={12} />
        <Skeleton width={60} height={12} />
      </div>
    </div>
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number; columns?: number }> = ({ 
  rows = 5, 
  columns = 4 
}) => (
  <div className="bg-card border border-border rounded-xl overflow-hidden">
    <div className="px-4 py-3 border-b border-border">
      <div className="flex space-x-4">
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} width={80} height={14} />
        ))}
      </div>
    </div>
    <div className="divide-y divide-border">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="px-4 py-3">
          <div className="flex space-x-4">
            {Array.from({ length: columns }).map((_, colIndex) => (
              <Skeleton key={colIndex} width={60} height={14} />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default Skeleton;
