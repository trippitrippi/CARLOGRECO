import React from 'react';
import PhoneHangupIcon from './icons/PhoneHangupIcon';
import UserIcon from './icons/UserIcon';
import { User } from '../types';

interface CallingScreenProps {
    remoteUser: User;
    onCancel: () => void;
}

const CallingScreen: React.FC<CallingScreenProps> = ({ remoteUser, onCancel }) => {
    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4 font-sans">
            <div className="flex flex-col items-center gap-6">
                <div className="relative">
                    <div className="w-40 h-40 bg-gray-700 rounded-full flex items-center justify-center">
                        <UserIcon />
                    </div>
                    <div className="absolute top-0 left-0 w-40 h-40 border-2 border-blue-400 rounded-full animate-ping-slow"></div>
                    <div className="absolute top-0 left-0 w-40 h-40 border border-blue-400 rounded-full animate-ping-slow delay-500"></div>
                </div>

                <div className="text-center">
                    <p className="text-xl text-gray-400">Calling</p>
                    <h1 className="text-3xl font-bold text-white mt-1 font-mono">{remoteUser.nickname}</h1>
                </div>
            </div>

            <button
                onClick={onCancel}
                className="absolute bottom-16 flex items-center gap-3 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full transition-colors shadow-lg"
                aria-label="Cancel Call"
            >
                <PhoneHangupIcon />
                Cancel Call
            </button>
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
                .delay-500 {
                    animation-delay: 0.5s;
                }
            `}</style>
        </div>
    );
};

export default CallingScreen;