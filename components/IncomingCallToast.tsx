
import React, { useEffect } from 'react';
import { User } from '../types';
import PhoneIcon from './icons/PhoneIcon';
import PhoneHangupIcon from './icons/PhoneHangupIcon';

interface IncomingCallToastProps {
    caller: User;
    onAccept: () => void;
    onDecline: () => void;
}

const IncomingCallToast: React.FC<IncomingCallToastProps> = ({ caller, onAccept, onDecline }) => {
    
    useEffect(() => {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        let isMounted = true;
        let ringInterval: number;

        const playRing = () => {
            if (!isMounted || audioCtx.state !== 'running') return;
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(941, audioCtx.currentTime); // Standard ring frequency
            gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime); // Subtle volume
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.15);
        };
        
        // Browsers require user interaction to start audio context, we try to resume it.
        audioCtx.resume().then(() => {
            if (isMounted) {
                playRing();
                ringInterval = window.setInterval(playRing, 2500); // Ring every 2.5 seconds
            }
        });
        
        const declineTimeout = setTimeout(onDecline, 30000); // Auto-decline after 30 seconds

        return () => {
            isMounted = false;
            clearInterval(ringInterval);
            clearTimeout(declineTimeout);
            audioCtx.close();
        };
    }, [onDecline]);
    
    return (
        <div className="fixed bottom-6 right-6 w-full max-w-sm bg-gray-800 border border-blue-500/50 rounded-lg shadow-2xl p-4 flex items-center gap-4 animate-fade-in z-[60]">
            <div className="flex-shrink-0">
                 <div className="w-14 h-14 bg-gray-700 rounded-full flex items-center justify-center relative">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    <div className="absolute top-0 left-0 w-full h-full border border-green-400 rounded-full animate-ping-slow"></div>
                 </div>
            </div>

            <div className="flex-grow overflow-hidden">
                <p className="text-sm text-gray-400">Incoming call from</p>
                <p className="font-bold text-lg truncate">{caller.nickname}</p>
            </div>
            
            <div className="flex items-center gap-3">
                 <button onClick={onDecline} className="w-12 h-12 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center transition-colors flex-shrink-0" aria-label="Decline">
                    <PhoneHangupIcon />
                </button>
                 <button onClick={onAccept} className="w-12 h-12 bg-green-600 hover:bg-green-700 text-white rounded-full flex items-center justify-center transition-colors flex-shrink-0" aria-label="Accept">
                    <PhoneIcon />
                </button>
            </div>
             <style>{`
                @keyframes ping-slow {
                    75%, 100% {
                        transform: scale(1.5);
                        opacity: 0;
                    }
                }
                .animate-ping-slow {
                    animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
                }
            `}</style>
        </div>
    );
};

export default IncomingCallToast;
