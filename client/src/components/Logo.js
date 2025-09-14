import React from 'react';

const Logo = ({ size = 32, className = "", onClick }) => {
  return (
    <div 
      className={`relative ${className} ${onClick ? 'cursor-pointer' : ''}`} 
      style={{ width: size, height: size }}
      onClick={onClick}
    >
      {/* Subtle rotating glow effect */}
      <div 
        className="absolute inset-0 rounded-lg"
        style={{
          background: 'conic-gradient(from 0deg, transparent 0deg, transparent 60deg, rgba(150, 255, 1, 0.7) 90deg, rgba(150, 255, 1, 0.7) 110deg, transparent 140deg)',
          animation: 'subtle-glow-rotate 4s linear infinite',
          filter: 'blur(1px)',
          transform: 'scale(1.2)',
          zIndex: -1
        }}
      />
      
      {/* Main square with lime green background */}
      <div 
        className="relative w-full h-full rounded-lg flex items-center justify-center"
        style={{
          background: 'rgba(167, 238, 67, 0.12)',
          border: `${Math.max(0.5, size * 0.02)}px solid #96ff01`,
          position: 'relative',
          zIndex: 1
        }}
      >
        {/* Text "invo" */}
        <span 
          className="font-semibold tracking-tight"
          style={{ 
            color: '#96ff01',
            fontSize: `${size * 0.24}px`,
            lineHeight: 1
          }}
        >
          invo
        </span>
      </div>
    </div>
  );
};

export default Logo;
