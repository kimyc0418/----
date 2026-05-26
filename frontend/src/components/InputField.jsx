import React from 'react';

/**
 * Premium text InputField component.
 * @param {Object} props
 * @param {string} props.label
 * @param {string} [props.error]
 * @param {boolean} [props.required=false]
 * @param {string} [props.className='']
 * @param {React.ReactNode} [props.icon]
 */
export default function InputField({
  label,
  error,
  required = false,
  className = '',
  icon,
  ...props
}) {
  return (
    <div className={`input-group ${error ? 'has-error' : ''} ${className}`}>
      {label && (
        <label className="input-label">
          {label}
          {required && <span className="required-indicator"> *</span>}
        </label>
      )}
      <div className="input-field-wrapper">
        {icon && <span className="input-icon-left">{icon}</span>}
        <input
          className={`input-field ${icon ? 'has-icon-left' : ''}`}
          required={required}
          {...props}
        />
      </div>
    </div>
  );
}
