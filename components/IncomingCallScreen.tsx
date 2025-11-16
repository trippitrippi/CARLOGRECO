import React from 'react';
import { User } from '../types';
import UserIcon from './icons/UserIcon';

interface IncomingCallScreenProps {
    caller: User;
    onAccept: () => void;
    onDecline: () => void;
}

const IncomingCallScreen: React.FC<IncomingCallScreenProps> = ({ caller, onAccept, onDecline }) => {
    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4 font-sans">
            <div className="flex flex-col items-center gap-6">
                <div className="relative">
                    <div className="w-40 h-40 bg-gray-700 rounded-full flex items-center justify-center">
                        <UserIcon />
                    </div>
                    <div className="absolute top-0 left-0 w-40 h-40 border-2 border-green-400 rounded-full animate-ping-slow"></div>
                </div>

                <div className="text-center">
                    <p className="text-xl text-gray-400">Incoming Call From</p>
                    <h1 className="text-3xl font-bold text-white mt-1 font-mono">{caller.nickname}</h1>
                </div>
            </div>

            <div className="absolute bottom-16 flex items-center gap-8">
                <button
                    onClick={onDecline}
                    className="flex flex-col items-center gap-2 text-red-400 hover:text-red-300 transition-colors"
                    aria-label="Decline Call"
                >
                    <div className="w-20 h-20 bg-red-600 hover:bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <span>Decline</span>
                </button>
                 <button
                    onClick={onAccept}
                    className="flex flex-col items-center gap-2 text-green-400 hover:text-green-300 transition-colors"
                    aria-label="Accept Call"
                >
                    <div className="w-20 h-20 bg-green-600 hover:bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg animate-pulse-strong">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                    </div>
                    <span>Accept</span>
                </button>
            </div>
             <style>{`
                @keyframes ping-slow {
                    75%, 100% {
                        transform: scale(1.3);
                        opacity: 0;
                    }
                }
                .animate-ping-slow {
                    animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
                }
                @keyframes pulse-strong {
                    0%, 100% {
                        transform: scale(1);
                        box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
                    }
                    50% {
                        transform: scale(1.05);
                        box-shadow: 0 0 0 10px rgba(34, 197, 94, 0);
                    }
                }
                .animate-pulse-strong {
                    animation: pulse-strong 2s infinite;
                }
            `}</style>
        </div>
    );
};

export default IncomingCallScreen;
