import React from 'react';

/**
 * Premium Warning text component for missing required fields or validation warnings.
 * @param {Object} props
 * @param {string} props.message
 * @param {string} [props.className='']
 */
export default function WarningText({ message, className = '' }) {
  if (!message) return null;

  return (
    <div className={`warning-container ${className}`}>
      <span className="warning-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="12" y1="8" x2="12.01" y2="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="warning-message">{message}</span>
    </div>
  );
}
