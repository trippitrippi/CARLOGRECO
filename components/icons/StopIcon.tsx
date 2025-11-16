import React from 'react';

interface StopIconProps {
  size?: 'small' | 'large';
}

const StopIcon: React.FC<StopIconProps> = ({ size = 'small' }) => {
  const sizeClass = size === 'large' ? 'h-10 w-10' : 'h-5 w-5';
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`${sizeClass} text-white`}
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <rect x="3" y="3" width="14" height="14" rx="2" />
    </svg>
  );
};

export default StopIcon;