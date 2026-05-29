import React from 'react';

type ArrowProps = {
  onClick?: () => void;
  direction: 'left' | 'right';
};

export const ArrowButton: React.FC<ArrowProps> = ({ onClick, direction }) => {
  return (
    <div
      className={`absolute ${
        direction === 'left' ? 'left-2' : 'right-2'
      } top-1/2 z-10 -translate-y-1/2 bg-white text-gray-700 p-2 rounded-full shadow-md cursor-pointer hover:bg-gray-200`}
      onClick={onClick}
      role="button"
      aria-label={`${direction} arrow`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d={direction === 'left' ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'}
        />
      </svg>
    </div>
  );
};
