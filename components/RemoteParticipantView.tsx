import React, { useEffect, useRef } from 'react';
import { User } from '../types';
import LanguageSelector from './LanguageSelector';
import { LANGUAGES } from '../constants/languages';
import AvatarIcon from './icons/AvatarIcon';

interface RemoteParticipantViewProps {
    user: User | null;
    stream: MediaStream | null;
    isSpeaking: boolean;
    language: string;
    onLanguageChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
    disabled: boolean;
}

const RemoteParticipantView: React.FC<RemoteParticipantViewProps> = ({
    user,
    stream,
    isSpeaking,
    language,
    onLanguageChange,
    disabled,
}) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <div className="flex-1 flex flex-col items-center p-4 bg-gray-800/50 rounded-lg border border-gray-700">
            <h2 className="text-2xl font-semibold text-purple-300 mb-3">{user?.nickname || 'Remote Participant'}</h2>
            <div className="w-full aspect-video bg-black rounded-lg overflow-hidden mb-4 shadow-lg flex items-center justify-center relative">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                {!stream && (
                    <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${isSpeaking ? 'opacity-100' : 'opacity-70'}`}>
                        <AvatarIcon />
                    </div>
                )}
                {isSpeaking && (
                    <>
                        <div className="absolute w-full h-full rounded-lg border-2 border-purple-400 animate-pulse-slow"></div>
                        <div className="absolute w-full h-full rounded-lg border-2 border-purple-400 animate-pulse-slow delay-500"></div>
                    </>
                )}
            </div>
            <LanguageSelector
                label="They Speak"
                languages={LANGUAGES}
                value={language}
                onChange={onLanguageChange}
                disabled={disabled}
            />
            {/* Placeholder for mic button to keep layout consistent */}
            <div className="mt-4 w-16 h-16" /> 
             <style>{`
                @keyframes pulse-slow {
                    0% { transform: scale(0.95); opacity: 0.7; }
                    70% { transform: scale(1.02); opacity: 0; }
                    100% { transform: scale(1.02); opacity: 0; }
                }
                .animate-pulse-slow {
                    animation: pulse-slow 2s infinite cubic-bezier(0.4, 0, 0.6, 1);
                }
                 .delay-500 {
                    animation-delay: 1s;
                }
            `}</style>
        </div>
    );
};

export default RemoteParticipantView;