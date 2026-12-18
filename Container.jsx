import React from 'react';

/**
 * Standard responsive container for consistent page padding and max-widths.
 */
export const Container = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Container;
