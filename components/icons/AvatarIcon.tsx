import React from 'react';

const AvatarIcon: React.FC = () => (
    <svg 
        viewBox="0 0 24 24" 
        className="w-24 h-24 text-purple-400"
        fill="none" 
        stroke="currentColor" 
        strokeWidth="1" 
        strokeLinecap="round" 
        strokeLinejoin="round"
    >
        <path d="M20 16.5A6.5 6.5 0 0 0 13.5 10H10" />
        <path d="M4 7.5A6.5 6.5 0 0 1 10.5 1H14" />
        <path d="M10 10c-3.314 0-6 2.686-6 6v2" />
        <path d="M14 1c3.314 0 6 2.686 6 6v2" />
        <circle cx="10" cy="10" r="2" />
        <circle cx="14" cy="1" r="1" />
    </svg>
);

export default AvatarIcon;
