import React, { useState, forwardRef } from 'react';

/**
 * Premium TextArea component with dynamic size toggling.
 * @param {Object} props
 * @param {string} [props.label]
 * @param {string} [props.placeholder='']
 * @param {string} props.value
 * @param {function(React.ChangeEvent<HTMLTextAreaElement>): void} props.onChange
 * @param {boolean} [props.error=false]
 * @param {string} [props.className='']
 */
const TextArea = forwardRef(({
  label,
  placeholder = '',
  value,
  onChange,
  error = false,
  className = '',
  ...props
}, ref) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`textarea-group ${error ? 'has-error' : ''} ${className}`}>
      <div className="textarea-header">
        {label && <label className="textarea-label">{label}</label>}
        <button
          type="button"
          className="textarea-expand-btn"
          onClick={() => setIsExpanded(!isExpanded)}
          title={isExpanded ? '작성란 축소' : '작성란 확장'}
        >
          {isExpanded ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
      </div>
      <div className="textarea-wrapper">
        <textarea
          ref={ref}
          className={`textarea-field ${isExpanded ? 'expanded' : ''}`}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          {...props}
        />
      </div>
    </div>
  );
});

TextArea.displayName = 'TextArea';

export default TextArea;
