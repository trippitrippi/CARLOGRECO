import React from 'react';

const RadarIcon: React.FC = () => (
    <div className="relative w-40 h-40">
        {/* Static rings */}
        <div className="absolute inset-0 border-2 border-blue-500/20 rounded-full"></div>
        <div className="absolute inset-4 border-2 border-blue-500/20 rounded-full"></div>
        <div className="absolute inset-8 border-2 border-blue-500/20 rounded-full"></div>

        {/* Center point */}
        <div className="absolute top-1/2 left-1/2 w-2 h-2 -mt-1 -ml-1 bg-blue-300 rounded-full"></div>

        {/* Scanning arm */}
        <div className="absolute inset-0 animate-spin-slow" style={{ animationDuration: '4s' }}>
            <div
                className="absolute top-0 left-1/2 w-0.5 h-1/2 bg-gradient-to-b from-blue-400 to-transparent"
                style={{ transformOrigin: 'bottom center' }}
            ></div>
        </div>
        
        {/* Blips */}
        <div className="absolute w-2 h-2 bg-green-400 rounded-full top-1/4 left-1/4 animate-blip" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute w-1.5 h-1.5 bg-green-400 rounded-full top-1/2 right-4 animate-blip" style={{ animationDelay: '1.2s' }}></div>
        <div className="absolute w-1 h-1 bg-green-400 rounded-full bottom-8 left-8 animate-blip" style={{ animationDelay: '2s' }}></div>


        <style>{`
            @keyframes spin-slow {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
            .animate-spin-slow {
                animation: spin-slow 4s linear infinite;
            }
            @keyframes blip {
                0%, 50%, 100% { opacity: 0; }
                10%, 40% { opacity: 1; }
            }
            .animate-blip {
                animation: blip 4s infinite;
            }
        `}</style>
    </div>
);

export default RadarIcon;
