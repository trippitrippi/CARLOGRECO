
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, User } from '../types';
import { COUNTRIES } from '../constants/countries';
import XIcon from './icons/XIcon';
import SendIcon from './icons/SendIcon';
import CameraIcon from './icons/CameraIcon';
import SparklesIcon from './icons/SparklesIcon';
import SpinnerIcon from './icons/SpinnerIcon';
import PlusIcon from './icons/PlusIcon';
import MicrophoneIcon from './icons/MicrophoneIcon';
import SpeakerIcon from './icons/SpeakerIcon';
import SoundWaveIcon from './icons/SoundWaveIcon';
import VideoIcon from './icons/VideoIcon';
import ScreenshotIcon from './icons/ScreenshotIcon';


interface ChatPanelProps {
    isOpen: boolean;
    onClose: () => void;
    conversations: Record<string, ChatMessage[]>;
    onSendMessage: (receiverId: string, text: string, image?: string | null) => void;
    currentUser: User;
    onlineUsers: User[];
    activeChatId: string | null;
    setActiveChatId: (id: string) => void;
    unreadMessages: Record<string, boolean>;
    onOpenCameraModal: () => void;
    onCaptureScreenshot: () => void;
    isConnecting: boolean;
    isRecording: boolean;
    onStartRecording: () => void;
    onStopRecording: () => void;
    transcript: string;
    setTranscript: (text: string) => void;
    onPlayAudio: (messageId: string, text: string) => void;
    playingMessageId: string | null;
    onViewImage: (imageUrl: string) => void;
}

const getFlagEmoji = (countryCode?: string) => {
    if (!countryCode) return null;
    if (countryCode === 'AI') return <SparklesIcon />;
    return COUNTRIES.find(c => c.code === countryCode)?.flag || null;
}

const ChatPanel: React.FC<ChatPanelProps> = ({
    isOpen,
    onClose,
    conversations,
    onSendMessage,
    currentUser,
    onlineUsers,
    activeChatId,
    setActiveChatId,
    unreadMessages,
    onOpenCameraModal,
    onCaptureScreenshot,
    isConnecting,
    isRecording,
    onStartRecording,
    onStopRecording,
    transcript,
    setTranscript,
    onPlayAudio,
    playingMessageId,
    onViewImage,
}) => {
    const [message, setMessage] = useState('');
    const [pendingImage, setPendingImage] = useState<string | null>(null);
    const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const conversationIds = Object.keys(conversations);
    const activeConversation = activeChatId ? conversations[activeChatId] : null;
    
    // Combine onlineUsers with users from existing conversations if they aren't in onlineUsers list
    const allUserIds = [...new Set([...conversationIds, ...onlineUsers.map(u => u.id)])];
    const userList = allUserIds.map(id => {
        // Fix: The fallback user object was missing properties ('countryCode', 'isVisible'), causing type errors.
        // Added the missing properties to make the object compatible with the 'User' type.
        return onlineUsers.find(u => u.id === id) || { 
            id,
            nickname: id.split('-')[0],
            isChatAvailable: false,
            status: 'Invisible',
            isVisible: false,
            countryCode: undefined,
        };
    });

    const activeChatPartner = activeChatId ? userList.find(u => u.id === activeChatId) : null;
    const isChattingWithAura = activeChatPartner?.countryCode === 'AI';
    
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeConversation]);
    
    useEffect(() => {
        setPendingImage(null);
    }, [activeChatId]);

    // Sync transcript with message input
    useEffect(() => {
        if (isRecording) {
            setMessage(transcript);
        }
    }, [transcript, isRecording]);
    
    // Clear transcript when message is sent or chat partner changes
    useEffect(() => {
        setTranscript('');
    }, [activeChatId, conversations, setTranscript]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if ((message.trim() || pendingImage) && activeChatId) {
            onSendMessage(activeChatId, message.trim(), pendingImage);
            setMessage('');
            setPendingImage(null);
            setTranscript('');
        }
    };
    
    const handleMicPress = () => {
        onStartRecording();
    };
    
    const handleMicRelease = () => {
        onStopRecording();
    };

    const isMicBusy = isRecording || isConnecting;

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="w-full max-w-4xl h-[80vh] bg-gray-800 border border-gray-700 rounded-lg shadow-2xl flex" onClick={(e) => e.stopPropagation()}>
                {/* Sidebar: Conversations List */}
                <div className="w-1/3 border-r border-gray-700 flex flex-col">
                    <div className="p-4 border-b border-gray-700">
                        <h2 className="text-xl font-bold">Conversations</h2>
                    </div>
                    <ul className="flex-grow overflow-y-auto">
                        {userList.length === 0 && (
                            <p className="text-gray-500 text-center p-4">No active chats. Start a conversation from the lobby.</p>
                        )}
                        {userList.map(user => {
                            const lastMessage = conversations[user.id]?.[conversations[user.id]?.length - 1];
                            const isUnread = unreadMessages[user.id];
                            const isAura = user.countryCode === 'AI';
                            return (
                                <li key={user.id}>
                                    <button
                                        onClick={() => setActiveChatId(user.id)}
                                        className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${activeChatId === user.id ? 'bg-blue-900/50' : 'hover:bg-gray-700/50'}`}
                                    >
                                        <div className="relative">
                                            <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center text-lg">
                                                {isAura ? <SparklesIcon /> : getFlagEmoji(user?.countryCode)}
                                            </div>
                                            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-gray-800 ${isAura || user?.isChatAvailable ? 'bg-green-400' : 'bg-gray-500'}`}></span>
                                        </div>
                                        <div className="flex-grow overflow-hidden">
                                            <div className="flex justify-between items-center">
                                                <p className={`font-semibold truncate ${isUnread ? 'text-white' : 'text-gray-200'}`}>{user?.nickname || 'Unknown User'}</p>
                                                {isUnread && <span className="w-2.5 h-2.5 bg-blue-400 rounded-full flex-shrink-0"></span>}
                                            </div>
                                            <p className="text-sm text-gray-400 truncate">{lastMessage?.imageUrl ? '[Image]' : (lastMessage ? lastMessage.text : 'No messages yet')}</p>
                                        </div>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                {/* Main: Chat Window */}
                <div className="w-2/3 flex flex-col">
                    {activeChatPartner ? (
                        <>
                            <header className="p-4 border-b border-gray-700 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center text-lg">
                                      {isChattingWithAura ? <SparklesIcon /> : getFlagEmoji(activeChatPartner.countryCode)}
                                    </div>
                                    <h3 className="text-lg font-bold">{activeChatPartner.nickname}</h3>
                                </div>
                                <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-700">
                                    <XIcon />
                                </button>
                            </header>
                            <main className="flex-grow p-4 overflow-y-auto flex flex-col space-y-4">
                               {activeConversation?.map(msg => (
                                    <div key={msg.id} className={`flex items-end gap-2 ${msg.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-md p-3 rounded-lg flex items-center gap-2 ${msg.senderId === currentUser.id ? 'bg-blue-600 rounded-br-none' : 'bg-gray-600 rounded-bl-none'}`}>
                                            <div>
                                                {msg.isLoading && <div className="flex items-center justify-center p-2"><SpinnerIcon /></div>}
                                                {msg.imageUrl && (
                                                    <button onClick={() => onViewImage(msg.imageUrl!)} className="block w-full">
                                                        <img src={msg.imageUrl} alt="Generated by Aura" className="rounded-md mb-2 max-w-xs hover:opacity-80 transition-opacity cursor-pointer" />
                                                    </button>
                                                )}
                                                {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}
                                            </div>
                                            {msg.senderId !== currentUser.id && msg.text && (
                                                <button 
                                                    onClick={() => onPlayAudio(msg.id, msg.text)}
                                                    className="p-1 text-gray-300 hover:text-white self-start flex-shrink-0"
                                                >
                                                    {playingMessageId === msg.id ? <SoundWaveIcon /> : <SpeakerIcon />}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                               ))}
                                <div ref={messagesEndRef} />
                            </main>
                            <footer className="p-4 border-t border-gray-700">
                                {pendingImage && (
                                    <div className="relative w-24 h-24 mb-2 p-1 border border-gray-600 rounded-md">
                                        <img src={pendingImage} alt="Preview" className="w-full h-full object-cover rounded" />
                                        <button onClick={() => setPendingImage(null)} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5">
                                            <XIcon />
                                        </button>
                                    </div>
                                )}
                                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                                     {isChattingWithAura && (
                                        <div className="relative">
                                            <button 
                                                type="button" 
                                                onClick={() => setIsAttachMenuOpen(prev => !prev)}
                                                className="w-10 h-10 flex-shrink-0 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-full transition-colors flex items-center justify-center"
                                                aria-label="Attach File"
                                            >
                                                <PlusIcon />
                                            </button>
                                            {isAttachMenuOpen && (
                                                <div 
                                                    onMouseLeave={() => setIsAttachMenuOpen(false)}
                                                    className="absolute bottom-12 left-0 bg-gray-700 border border-gray-600 rounded-lg shadow-lg py-2 w-48 animate-fade-in-up"
                                                >
                                                    <button onClick={() => { onOpenCameraModal(); setIsAttachMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2 text-left text-sm text-gray-200 hover:bg-gray-600">
                                                        <CameraIcon /> Scatta Foto
                                                    </button>
                                                     <button onClick={() => { onCaptureScreenshot(); setIsAttachMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2 text-left text-sm text-gray-200 hover:bg-gray-600" title="Invia Screenshot">
                                                        <ScreenshotIcon /> Invia Screenshot
                                                    </button>
                                                    <button disabled className="w-full flex items-center gap-3 px-4 py-2 text-left text-sm text-gray-500 cursor-not-allowed" title="Funzionalità in arrivo!">
                                                        <VideoIcon /> Video in Diretta
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <div className="relative flex-grow">
                                        <input
                                            type="text"
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            placeholder={isRecording ? 'Sto ascoltando...' : isConnecting ? 'Connessione microfono...' : `Messaggio a ${activeChatPartner.nickname}...`}
                                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                                            disabled={isMicBusy}
                                        />
                                        <button
                                            type="button"
                                            onMouseDown={handleMicPress}
                                            onMouseUp={handleMicRelease}
                                            onTouchStart={handleMicPress}
                                            onTouchEnd={handleMicRelease}
                                            disabled={isConnecting}
                                            className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full transition-colors disabled:cursor-not-allowed
                                                ${isRecording ? 'bg-red-500 text-white animate-pulse' : 
                                                 isConnecting ? 'bg-yellow-500 text-white' : 
                                                 'text-gray-400 hover:text-white'}`}
                                            aria-label={isRecording ? 'Stop Recording' : isConnecting ? 'Connecting...' : 'Start Recording'}
                                        >
                                            {isConnecting ? <SpinnerIcon /> : <MicrophoneIcon size="small" />}
                                        </button>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={!message.trim() && !pendingImage}
                                        className="w-10 h-10 flex-shrink-0 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-full transition-colors flex items-center justify-center"
                                        aria-label="Send Message"
                                    >
                                        <SendIcon />
                                    </button>
                                </form>
                            </footer>
                        </>
                    ) : (
                        <div className="flex-grow flex flex-col items-center justify-center text-gray-500">
                            <p className="text-lg">Select a conversation</p>
                            <p>or start a new chat from the lobby.</p>
                             <button onClick={onClose} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-700">
                                <XIcon />
                            </button>
                        </div>
                    )}
                </div>
            </div>
             <style>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up { animation: fade-in-up 0.2s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default ChatPanel;
