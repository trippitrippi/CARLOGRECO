
import React, { useState } from 'react';
import { User, UserStatus } from '../types';
import { COUNTRIES } from '../constants/countries';
import PhoneIcon from './icons/PhoneIcon';
import LogoutIcon from './icons/LogoutIcon';
import CopyIcon from './icons/CopyIcon';
import CheckIcon from './icons/CheckIcon';
import ChatIcon from './icons/ChatIcon';
import SparklesIcon from './icons/SparklesIcon';
import RadarIcon from './icons/RadarIcon';
import UserStatusControl from './UserStatusControl';
import BellIcon from './icons/BellIcon';
import BellOffIcon from './icons/BellOffIcon';

interface LobbyScreenProps {
    currentUser: User;
    peerId: string;
    onlineUsers: User[];
    userStatus: UserStatus;
    onStatusChange: (status: UserStatus) => void;
    areNotificationsEnabled: boolean;
    onNotificationsToggle: () => void;
    onPlaceCall: (targetPeerId: string, targetUser: User) => void;
    onGoOffline: () => void;
    onOpenChat: (userId: string) => void;
    unreadMessages: Record<string, boolean>;
}

const getFlagEmoji = (countryCode?: string) => {
    if (!countryCode) return null;
    if (countryCode === 'AI') return <SparklesIcon />;
    return COUNTRIES.find(c => c.code === countryCode)?.flag || null;
}

const LobbyScreen: React.FC<LobbyScreenProps> = ({ 
    currentUser, 
    peerId, 
    onlineUsers,
    userStatus,
    onStatusChange,
    areNotificationsEnabled,
    onNotificationsToggle,
    onPlaceCall, 
    onGoOffline, 
    onOpenChat, 
    unreadMessages 
}) => {
    const [directCallId, setDirectCallId] = useState('');
    const [callError, setCallError] = useState('');
    const [justCopied, setJustCopied] = useState(false);

    const handleDirectCall = (e: React.FormEvent) => {
        e.preventDefault();
        setCallError('');
        const targetId = directCallId.trim();
        if (targetId) {
            if (targetId === peerId) {
                setCallError("You can't call yourself.");
                return;
            }
            const tempRemoteUser: User = {
                id: targetId,
                nickname: targetId.split('-')[0],
                isVisible: true,
                isChatAvailable: true,
                status: 'Online', // We assume they are online if we try to call
            };
            onPlaceCall(targetId, tempRemoteUser);
        } else {
            setCallError('Please enter a valid Peer ID.');
        }
    };
    
    const handleCopyId = () => {
        navigator.clipboard.writeText(peerId);
        setJustCopied(true);
        setTimeout(() => setJustCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-4 font-sans">
            <div className="w-full max-w-5xl mx-auto bg-gray-800 rounded-xl shadow-2xl p-6 md:p-8 border border-gray-700">
                <header className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                        Walkie-Talkie P2P Lobby
                    </h1>
                </header>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left Column: User Controls */}
                    <div className="flex flex-col gap-6">
                        <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700 text-center">
                            <p className="text-gray-400">Your Nickname</p>
                            <p className="text-2xl font-bold font-mono flex items-center justify-center gap-3">
                                <span className="text-3xl">{getFlagEmoji(currentUser.countryCode)}</span>
                                <span>{currentUser.nickname}</span>
                            </p>
                            <p className="text-gray-400 mt-4">Your Unique Peer ID</p>
                            <div className="mt-2 text-gray-300 text-sm font-mono flex items-center justify-center gap-2 bg-gray-700 p-2 rounded-md">
                                <span className="truncate">{peerId}</span>
                                <button onClick={handleCopyId} aria-label="Copy Peer ID" className="p-1 text-gray-400 hover:text-white flex-shrink-0">
                                    {justCopied ? <CheckIcon /> : <CopyIcon />}
                                </button>
                            </div>
                        </div>

                        <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                            <UserStatusControl status={userStatus} onStatusChange={onStatusChange} />
                        </div>

                        <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                           <h3 className="text-lg font-semibold text-gray-300 mb-3 text-center">Direct Call</h3>
                           <form onSubmit={handleDirectCall}>
                               <input
                                   type="text"
                                   value={directCallId}
                                   onChange={(e) => setDirectCallId(e.target.value)}
                                   placeholder="Paste peer's ID to call"
                                   className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                               />
                               <button
                                   type="submit"
                                   disabled={!directCallId.trim()}
                                   className="w-full mt-3 py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                               >
                                   <PhoneIcon />
                                   Call Peer
                               </button>
                               {callError && <p className="text-red-400 text-sm text-center mt-2">{callError}</p>}
                           </form>
                        </div>
                         <button 
                            onClick={onGoOffline}
                            className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                           <LogoutIcon />
                           Leave Network
                        </button>
                    </div>

                    {/* Right Column: Radar and User List */}
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700 flex flex-col">
                        <h3 className="text-lg font-semibold text-gray-300 mb-4 text-center">Network Radar</h3>
                        <div className="flex justify-center mb-4">
                            <RadarIcon />
                        </div>
                        <div className="flex-grow flex flex-col">
                            <div className="flex justify-between items-center mb-2 px-2">
                               <h4 className="font-semibold text-gray-400">Available Users</h4>
                               <button onClick={onNotificationsToggle} className="p-1.5 text-gray-400 hover:text-white" aria-label={areNotificationsEnabled ? "Disable Notifications" : "Enable Notifications"}>
                                    {areNotificationsEnabled ? <BellIcon /> : <BellOffIcon />}
                               </button>
                            </div>
                            <ul className="flex-grow bg-gray-800/50 rounded-md p-2 min-h-[150px] overflow-y-auto">
                                {onlineUsers.length > 0 ? onlineUsers.map(user => (
                                    <li key={user.id} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-700/50">
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center text-2xl">
                                                    {getFlagEmoji(user.countryCode)}
                                                </div>
                                                <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-gray-800 bg-green-400`} title="Online"></span>
                                            </div>
                                            <span className="font-medium">{user.nickname}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                             <button 
                                                onClick={() => onOpenChat(user.id)}
                                                className="p-2 text-gray-400 hover:text-white bg-gray-700 hover:bg-gray-600 rounded-full transition-colors" 
                                                aria-label={`Chat with ${user.nickname}`}
                                                title={`Chat with ${user.nickname}`}
                                            >
                                                <ChatIcon className="w-5 h-5" />
                                            </button>
                                            <button 
                                                disabled={user.countryCode === 'AI'}
                                                onClick={() => onPlaceCall(user.id, user)}
                                                className="p-2 text-gray-400 hover:text-white bg-gray-700 hover:bg-gray-600 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                                                aria-label={`Call ${user.nickname}`}
                                                title={user.countryCode === 'AI' ? 'Calling AI is not available' : `Call ${user.nickname}`}
                                            >
                                                <PhoneIcon />
                                            </button>
                                        </div>
                                    </li>
                                )) : (
                                     <div className="flex items-center justify-center h-full text-center text-gray-500">
                                        <p>Scanning for nearby peers...<br/>Other users will appear here.</p>
                                    </div>
                                )}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LobbyScreen;
