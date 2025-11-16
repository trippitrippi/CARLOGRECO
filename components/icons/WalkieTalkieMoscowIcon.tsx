
import React from 'react';

const WalkieTalkieMoscowIcon: React.FC = () => (
    <svg width="120" height="120" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style={{stopColor: '#3a3a5a', stopOpacity: 1}} />
                <stop offset="100%" style={{stopColor: '#2a2a42', stopOpacity: 1}} />
            </linearGradient>
            <linearGradient id="walkieBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4A5568" />
                <stop offset="100%" stopColor="#2D3748" />
            </linearGradient>
        </defs>
        
        {/* Background Sky */}
        <rect width="200" height="200" rx="30" fill="url(#skyGradient)" />

        {/* Moscow Skyline Silhouette */}
        <g opacity="0.4" fill="#1a1a2e">
            {/* Building 1 (Federation Tower style) */}
            <path d="M40 105 L 40 200 L 70 200 L 70 120 L 65 115 L 65 90 L 45 90 L 45 100 Z" />
            {/* Building 2 (Mercury City Tower style) */}
            <path d="M75 110 L 75 200 L 100 200 L 100 115 L 90 105 L 80 110 Z" />
            {/* Building 3 (Generic Skyscraper) */}
            <path d="M105 130 L 105 200 L 125 200 L 125 135 L 115 125 Z" />
            {/* Building 4 (Evolution Tower style) */}
            <path d="M130 100 L 135 200 L 160 200 L 155 90 L 140 95 Z" />
        </g>

        {/* Walkie Talkie */}
        <g transform="translate(65, 20)">
            {/* Antenna */}
            <rect x="29" y="0" width="8" height="35" rx="4" fill="#718096"/>
            <rect x="31" y="35" width="4" height="5" fill="#4A5568"/>
            
            {/* Body */}
            <rect x="10" y="40" width="46" height="110" rx="8" fill="url(#walkieBody)" stroke="#1A202C" strokeWidth="2"/>
            
            {/* Speaker Grill */}
            <g fill="#A0AEC0">
                <circle cx="21" cy="60" r="1.5"/>
                <circle cx="28" cy="60" r="1.5"/>
                <circle cx="35" cy="60" r="1.5"/>
                <circle cx="42" cy="60" r="1.5"/>
                <circle cx="21" cy="67" r="1.5"/>
                <circle cx="28" cy="67" r="1.5"/>
                <circle cx="35" cy="67" r="1.5"/>
                <circle cx="42" cy="67" r="1.5"/>
                <circle cx="21" cy="74" r="1.5"/>
                <circle cx="28" cy="74" r="1.5"/>
                <circle cx="35" cy="74" r="1.5"/>
                <circle cx="42" cy="74" r="1.5"/>
            </g>
            
            {/* Screen */}
            <rect x="18" y="85" width="30" height="20" rx="3" fill="#1A202C" opacity="0.7"/>
            <text x="22" y="99" fontFamily="monospace" fontSize="10" fill="#63B3ED">P2P</text>
            
            {/* Buttons */}
            <circle cx="25" cy="120" r="4" fill="#4A5568"/>
            <circle cx="41" cy="120" r="4" fill="#4A5568"/>
            
            {/* PTT Button */}
            <rect x="0" y="70" width="10" height="30" rx="3" fill="#4A5568" stroke="#1A202C" strokeWidth="1.5"/>
        </g>
    </svg>
);

export default WalkieTalkieMoscowIcon;
