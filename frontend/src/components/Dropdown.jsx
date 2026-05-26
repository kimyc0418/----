import React, { useState, useRef, useEffect } from 'react';

/**
 * Premium custom Dropdown component with smooth transition, icon support,
 * and click-outside-to-close behavior.
 * @param {Object} props
 * @param {Array<{value: string, label: string, icon?: string}>} props.options
 * @param {string} props.value
 * @param {function(string): void} props.onChange
 * @param {string} [props.placeholder='선택해주세요']
 * @param {string} [props.label]
 * @param {string} [props.className='']
 */
export default function Dropdown({
  options = [],
  value,
  onChange,
  placeholder = '선택해주세요',
  label,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div className={`dropdown-container ${className}`} ref={dropdownRef}>
      {label && <label className="dropdown-label">{label}</label>}
      <div
        className={`dropdown-trigger ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            setIsOpen(!isOpen);
          }
        }}
      >
        <div className="dropdown-trigger-content">
          {selectedOption ? (
            <>
              {selectedOption.icon && <span className="dropdown-option-icon">{selectedOption.icon}</span>}
              <span className="dropdown-selected-text">{selectedOption.label}</span>
            </>
          ) : (
            <span className="dropdown-placeholder">{placeholder}</span>
          )}
        </div>
        <span className="dropdown-caret">
          <svg
            width="12"
            height="8"
            viewBox="0 0 12 8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--transition)' }}
          >
            <path
              d="M1 1.5L6 6.5L11 1.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      {isOpen && (
        <ul className="dropdown-menu">
          {options.length === 0 ? (
            <li className="dropdown-no-options">옵션이 없습니다</li>
          ) : (
            options.map((opt) => (
              <li
                key={opt.value}
                className={`dropdown-item ${opt.value === value ? 'selected' : ''}`}
                onClick={() => handleSelect(opt.value)}
              >
                {opt.icon && <span className="dropdown-option-icon">{opt.icon}</span>}
                <span className="dropdown-item-label">{opt.label}</span>
                {opt.value === value && (
                  <span className="dropdown-check-icon">
                    <svg width="12" height="10" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M1 5L4.5 8.5L11 1.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
