import React from 'react';

const SoundWaveIcon: React.FC = () => (
    <div className="flex items-center justify-center space-x-0.5 w-5 h-5">
        <span className="w-0.5 h-2 bg-white/70 animate-wave delay-0"></span>
        <span className="w-0.5 h-3.5 bg-white/70 animate-wave delay-100"></span>
        <span className="w-0.5 h-2 bg-white/70 animate-wave delay-200"></span>
        <span className="w-0.5 h-3 bg-white/70 animate-wave delay-300"></span>
        <style>{`
        @keyframes wave {
          0%, 100% { transform: scaleY(0.5); }
          50% { transform: scaleY(1); }
        }
        .animate-wave {
          animation: wave 1.2s infinite ease-in-out;
        }
        `}</style>
    </div>
);

export default SoundWaveIcon;
