import React from 'react';
import FloatingTabBar from './FloatingTabBar';

const NewLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Floating Tab Bar - Hidden */}
      {/* <FloatingTabBar /> */}
      
      {/* Main Content Area */}
      <div className="pt-4 pb-20 md:pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default NewLayout;
