import React, { useState } from 'react';
import Button from './Button';

/**
 * Premium BottomBar component with control actions (Favorite, Preview, Copy).
 * @param {Object} props
 * @param {boolean} props.isFavorite
 * @param {function(): void} props.onFavoriteToggle
 * @param {function(): void} props.onPreview
 * @param {function(): void} props.onCopy
 * @param {string} [props.className='']
 */
export default function BottomBar({
  isFavorite,
  onFavoriteToggle,
  onPreview,
  onCopy,
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyClick = async () => {
    if (onCopy) {
      await onCopy();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={`bottom-bar-container ${className}`}>
      <div className="bottom-bar-left">
        <button
          type="button"
          className={`icon-btn ${isFavorite ? 'favorite-active' : ''}`}
          onClick={onFavoriteToggle}
          title={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
        >
          {isFavorite ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          )}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onPreview}
          title="미리보기"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div className="bottom-bar-right">
        <Button
          variant={copied ? 'success' : 'primary'}
          size="md"
          onClick={handleCopyClick}
          icon={
            copied ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )
          }
        >
          {copied ? '복사 완료!' : '복사하기'}
        </Button>
      </div>
    </div>
  );
}
