import React from 'react';

const RefreshIcon: React.FC = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 4v5h5M20 20v-5h-5M20 4h-5v5M4 20h5v-5M15 4h5v5M4 9V4h5"
            transform="rotate(90 12 12)"
        />
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20 12A8 8 0 1012 4"
        />
    </svg>
);

export default RefreshIcon;
