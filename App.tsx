

import React, { useState, useRef, useCallback, useEffect } from 'react';
// Fix: The 'LiveSession' type is not exported by the '@google/genai' package.
import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from '@google/genai';
import { Language, Turn, AppState, User, ChatMessage, UserStatus } from './types';
import { LANGUAGES } from './constants/languages';
import { AURA_USER } from './constants/ai';
import LanguageSelector from './components/LanguageSelector';
import MicrophoneIcon from './components/icons/MicrophoneIcon';
import StopIcon from './components/icons/StopIcon';
import SwapIcon from './components/icons/SwapIcon';
import TrashIcon from './components/icons/TrashIcon';
import SpinnerIcon from './components/icons/SpinnerIcon';
import PhoneHangupIcon from './components/icons/PhoneHangupIcon';
import SoundWaveIcon from './components/icons/SoundWaveIcon';
import CallingScreen from './components/CallingScreen';
import LoginScreen from './components/LoginScreen';
import LobbyScreen from './components/LobbyScreen';
import IncomingCallScreen from './components/IncomingCallScreen';
import UserIcon from './components/icons/UserIcon';
import CameraIcon from './components/icons/CameraIcon';
import CameraOffIcon from './components/icons/CameraOffIcon';
import MicrophoneMuteIcon from './components/icons/MicrophoneMuteIcon';
import ChatPanel from './components/ChatPanel';
import RemoteParticipantView from './components/RemoteParticipantView';
import CameraModal from './components/CameraModal';
import ImageModal from './components/ImageModal';
import Notification from './components/Notification';
import IncomingCallToast from './components/IncomingCallToast';

// Make PeerJS available in the component
declare var Peer: any;

type Speaker = 'you' | 'them';

const generateImageFunctionDeclaration: FunctionDeclaration = {
  name: 'generateImage',
  parameters: {
    type: Type.OBJECT,
    description: 'Generates an image based on a textual description.',
    properties: {
      prompt: {
        type: Type.STRING,
        description:
          'A detailed description of the image to be generated. Include subject, style, colors, atmosphere, and any other relevant details.',
      },
    },
    required: ['prompt'],
  },
};


const App: React.FC = () => {
    const [appState, setAppState] = useState<AppState>('login');
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [remoteUser, setRemoteUser] = useState<User | null>(null);
    const [receivingCallFrom, setReceivingCallFrom] = useState<User | null>(null);

    const [sourceLang, setSourceLang] = useState<string>('it-IT');
    const [targetLang, setTargetLang] = useState<string>('en-US');
    const [voiceGender, setVoiceGender] = useState<'male' | 'female'>('male');
    const [isRecording, setIsRecording] = useState<Record<Speaker, boolean>>({ you: false, them: false });
    const [isLoading, setIsLoading] = useState<Record<Speaker, boolean>>({ you: false, them: false });
    const [error, setError] = useState<string | null>(null);
    const [conversation, setConversation] = useState<Turn[]>([]);
    const [nextSpeaker, setNextSpeaker] = useState<Speaker>('you');
    const [isTurnInProgress, setIsTurnInProgress] = useState<boolean>(false);
    const [isCameraOn, setIsCameraOn] = useState(true);
    const [isMicrophoneMuted, setIsMicrophoneMuted] = useState(false);
    const [isThemSpeaking, setIsThemSpeaking] = useState<boolean>(false);
    const [userStatus, setUserStatus] = useState<UserStatus>('Online');
    const [areNotificationsEnabled, setAreNotificationsEnabled] = useState(true);
    const [notificationMessage, setNotificationMessage] = useState<string>('');


    // Chat State
    const [isChatPanelOpen, setIsChatPanelOpen] = useState(false);
    const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({ [AURA_USER.id]: [] });
    const [activeChatId, setActiveChatId] = useState<string | null>(null);
    const [unreadMessages, setUnreadMessages] = useState<Record<string, boolean>>({});
    const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
    const [isChatRecording, setIsChatRecording] = useState(false);
    const [isConnectingChatMic, setIsConnectingChatMic] = useState(false);
    const [chatTranscript, setChatTranscript] = useState('');
    const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
    const [viewingImage, setViewingImage] = useState<string | null>(null);
    const [peerId, setPeerId] = useState('');
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
    const [incomingCallToast, setIncomingCallToast] = useState<User | null>(null);

    
    const MAX_CONVERSATION_TURNS = 10;

    const videoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const transcriptEndRef = useRef<HTMLDivElement>(null);
    const audioPlayerRef = useRef<AudioBufferSourceNode | null>(null);

    const peerRef = useRef<any>(null);
    const mediaConnectionRef = useRef<any>(null);
    const dataConnectionRef = useRef<any>(null);
    const incomingCallRef = useRef<any>(null);
    const isChatPanelOpenRef = useRef(isChatPanelOpen);
    useEffect(() => {
        isChatPanelOpenRef.current = isChatPanelOpen;
    }, [isChatPanelOpen]);

    // Fix: Using `any` for the session ref because `LiveSession` type is not exported.
    const yourSessionRef = useRef<any | null>(null);
    const yourAudioContextRef = useRef<AudioContext | null>(null);
    const yourTranscriptionRef = useRef<string>('');
    const chatSessionRef = useRef<any | null>(null);
    const chatAudioContextRef = useRef<AudioContext | null>(null);
    const chatAudioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const chatAudioProcessorRef = useRef<ScriptProcessorNode | null>(null);
    
    const outputAudioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation]);

    const setupMedia = useCallback(async (audioOnly = false) => {
        try {
            if (mediaStreamRef.current) {
                 mediaStreamRef.current.getTracks().forEach(track => track.stop());
            }
            const constraints = audioOnly ? { audio: true } : { audio: true, video: true };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            mediaStreamRef.current = stream;
            if (videoRef.current && !audioOnly) {
                videoRef.current.srcObject = stream;
            }
            return stream;
        } catch (err) {
            console.error("Error accessing media devices.", err);
            setError("Camera and/or microphone access are required. Please enable them and refresh the page.");
            return null;
        }
    }, []);
    
    // Fix: Moved playAudio before handleTranslate to resolve usage before declaration error.
    const playAudio = useCallback(async (text: string, turnId: number, turnSpeaker: Speaker, nextTurnSpeaker: Speaker) => {
        if (!text) {
            setIsTurnInProgress(false);
            setNextSpeaker(nextTurnSpeaker);
            return;
        }
        
        setConversation(prev => prev.map(t => t.id === turnId ? { ...t, isSynthesizing: true } : t));
        setError(null);

        try {
            if (!process.env.API_KEY) throw new Error("API_KEY environment variable not set.");
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const voiceName = voiceGender === 'male' ? 'Puck' : 'Kore';

            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
                },
            });

            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (!base64Audio) throw new Error("No audio data received from API.");

            if (!outputAudioContextRef.current || outputAudioContextRef.current.state === 'closed') {
                outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            const ctx = outputAudioContextRef.current;
            
            const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
            
            if (turnSpeaker === 'them') {
                setIsThemSpeaking(true);
            }
            
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.start();
            source.onended = () => {
                if (turnSpeaker === 'them') {
                    setIsThemSpeaking(false);
                }
                setConversation(prev => prev.map(t => t.id === turnId ? { ...t, isSynthesizing: false } : t));
                setNextSpeaker(nextTurnSpeaker);
                setIsTurnInProgress(false);
            };

        } catch (err: any) {
            console.error("Audio generation failed:", err);
            setError("Failed to generate audio for translation.");
            if (turnSpeaker === 'them') {
                setIsThemSpeaking(false);
            }
            setConversation(prev => prev.map(t => t.id === turnId ? { ...t, isSynthesizing: false } : t));
            setNextSpeaker(nextTurnSpeaker);
            setIsTurnInProgress(false);
        }
    }, [voiceGender]);

    // Fix: Moved handleTranslate before handleDataReceived to fix declaration order and prevent stale closures.
    const handleTranslate = useCallback(async (textToTranslate: string, fromLang: string, toLang: string, speaker: Speaker) => {
        if (!textToTranslate) return;
        
        setIsTurnInProgress(true);
        const turnId = Date.now();
        const initialTurn: Turn = {
            id: turnId,
            speaker,
            sourceText: textToTranslate,
            translatedText: '...',
            isSynthesizing: false,
        };
        
        setConversation(prev => {
            const newConversation = [...prev, initialTurn];
            if (newConversation.length > MAX_CONVERSATION_TURNS) {
                return newConversation.slice(newConversation.length - MAX_CONVERSATION_TURNS);
            }
            return newConversation;
        });

        setError(null);

        try {
            if (!process.env.API_KEY) throw new Error("API_KEY environment variable not set.");
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const fromLangName = LANGUAGES.find(l => l.code === fromLang)?.name || fromLang;
            const toLangName = LANGUAGES.find(l => l.code === toLang)?.name || toLang;
            const systemInstruction = `You are an expert, concise interpreter. Translate the user's message from ${fromLangName} to ${toLangName}. Provide only the final translation text.`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: textToTranslate,
                config: { systemInstruction },
            });

            const translatedText = response.text;
            setConversation(prev => prev.map(t => t.id === turnId ? { ...t, translatedText } : t));
            playAudio(translatedText, turnId, speaker, speaker === 'you' ? 'them' : 'you');

        } catch (err: any) {
            console.error("Translation failed:", err);
            setError(`Failed to get translation. ${err.message}`);
            setConversation(prev => prev.map(t => t.id === turnId ? { ...t, translatedText: '--- Translation Failed ---' } : t));
            setIsTurnInProgress(false);
            setNextSpeaker(speaker === 'you' ? 'them' : 'you');
        }
    }, [playAudio]);

    // Fix: Added handleTranslate to dependency array to prevent stale closures.
    const handleDataReceived = useCallback((data: any) => {
        switch(data.type) {
            case 'transcript':
                handleTranslate(data.text, data.sourceLang, targetLang, 'them');
                break;
            case 'chat':
                 const newMessage: ChatMessage = {
                    id: `${Date.now()}`,
                    senderId: data.senderId,
                    text: data.text,
                    imageUrl: data.imageUrl,
                    timestamp: Date.now()
                };
                 setConversations(prev => ({
                    ...prev,
                    [data.senderId]: [...(prev[data.senderId] || []), newMessage]
                }));
                if (activeChatId !== data.senderId || !isChatPanelOpen) {
                    setUnreadMessages(prev => ({...prev, [data.senderId]: true }));
                }
                break;
        }
    }, [targetLang, activeChatId, isChatPanelOpen, handleTranslate]);

    const stopRecording = useCallback(async (speaker: Speaker) => {
        setIsRecording(prev => ({ ...prev, [speaker]: false }));
        
        const sessionRef = speaker === 'you' ? yourSessionRef : null;
        const audioContextRef = speaker === 'you' ? yourAudioContextRef : null;
        const transcriptionRef = speaker === 'you' ? yourTranscriptionRef : null;

        if (sessionRef?.current) {
            sessionRef.current.close();
            sessionRef.current = null;
        }
        
        if (audioContextRef?.current && audioContextRef.current.state !== 'closed') {
            await audioContextRef.current.close().catch(console.error);
            audioContextRef.current = null;
        }

        if (transcriptionRef) {
            const textToSend = transcriptionRef.current.trim();
            if(textToSend && dataConnectionRef.current) {
                const payload = { type: 'transcript', text: textToSend, sourceLang: sourceLang };
                dataConnectionRef.current.send(payload);
                handleTranslate(textToSend, sourceLang, targetLang, 'you');
            } else {
                 setIsTurnInProgress(false);
                 setNextSpeaker('them');
            }
            transcriptionRef.current = '';
        }

    }, [handleTranslate, sourceLang, targetLang]);

    const startRecording = useCallback(async (speaker: Speaker) => {
        setError(null);
        setIsLoading(prev => ({ ...prev, [speaker]: true }));
        
        const sessionRef = speaker === 'you' ? yourSessionRef : null;
        const audioContextRef = speaker === 'you' ? yourAudioContextRef : null;
        const transcriptionRef = speaker === 'you' ? yourTranscriptionRef : null;
        
        if (!sessionRef || !audioContextRef || !transcriptionRef) return;

        transcriptionRef.current = '';

        try {
            if (!process.env.API_KEY) throw new Error("API_KEY environment variable not set.");
            if (!mediaStreamRef.current) {
                await setupMedia();
                if (!mediaStreamRef.current) throw new Error("Media stream not available.");
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const handleMessage = (message: LiveServerMessage) => {
                if (message.serverContent?.inputTranscription) {
                    transcriptionRef.current += message.serverContent.inputTranscription.text;
                }
            };

            const sessionPromise = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                },
                callbacks: {
                    onopen: () => {
                        setIsLoading(prev => ({ ...prev, [speaker]: false }));
                        setIsRecording(prev => ({ ...prev, [speaker]: true }));
                    },
                    onmessage: handleMessage,
                    onerror: (e: ErrorEvent) => {
                        console.error('API Error:', e);
                        setError('An API error occurred. Please try again.');
                        stopRecording(speaker);
                    },
                    onclose: () => {},
                },
            });
            
            sessionRef.current = await sessionPromise;

            const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            audioContextRef.current = context;
            
            const source = context.createMediaStreamSource(mediaStreamRef.current);
            const processor = context.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
                 const inputData = e.inputBuffer.getChannelData(0);
                 const pcmBlob = {
                    data: encode(float32ToInt16(inputData)),
                    mimeType: 'audio/pcm;rate=16000',
                };
                 sessionPromise.then((session) => {
                    session.sendRealtimeInput({ media: pcmBlob });
                 }).catch(err => {
                    console.error("Failed to send audio data:", err);
                    setError('Connection error. Could not send audio.');
                    stopRecording(speaker);
                 });
            };

            source.connect(processor);
            processor.connect(context.destination);

        } catch (err: any) {
            console.error(err);
            setError(`Failed to start session: ${err.message}`);
            setIsLoading(prev => ({ ...prev, [speaker]: false }));
        }
    }, [setupMedia, stopRecording]);
    
    const stopChatMessageAudio = useCallback(() => {
        if (audioPlayerRef.current) {
            audioPlayerRef.current.stop();
            audioPlayerRef.current = null;
        }
        if (outputAudioContextRef.current && outputAudioContextRef.current.state === 'running') {
            outputAudioContextRef.current.suspend();
        }
        setPlayingMessageId(null);
    }, []);

    const handlePlayMessageAudio = useCallback(async (messageId: string, text: string) => {
        if (playingMessageId === messageId) {
            stopChatMessageAudio();
            return;
        }

        stopChatMessageAudio();
        setPlayingMessageId(messageId);

        try {
            if (!process.env.API_KEY) throw new Error("API_KEY environment variable not set.");
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const voiceName = 'Kore'; // Consistent voice for Aura

            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
                },
            });

            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (!base64Audio) throw new Error("No audio data received from API.");

            if (!outputAudioContextRef.current || outputAudioContextRef.current.state === 'closed') {
                outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            const ctx = outputAudioContextRef.current;
            if (ctx.state === 'suspended') {
                 await ctx.resume();
            }

            const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.start();
            audioPlayerRef.current = source;
            source.onended = () => {
                if (playingMessageId === messageId) {
                    setPlayingMessageId(null);
                    audioPlayerRef.current = null;
                }
            };
        } catch (err: any) {
            console.error("Chat audio generation failed:", err);
            setError("Failed to play message audio.");
            setPlayingMessageId(null);
        }
    }, [playingMessageId, stopChatMessageAudio]);
    
    const stopChatRecording = useCallback(async () => {
        setIsChatRecording(false);
        setIsConnectingChatMic(false); 

        if (chatSessionRef.current) {
            chatSessionRef.current.close();
            chatSessionRef.current = null;
        }

        if (chatAudioSourceRef.current) {
            chatAudioSourceRef.current.disconnect();
            chatAudioSourceRef.current = null;
        }
        if (chatAudioProcessorRef.current) {
            chatAudioProcessorRef.current.disconnect();
            chatAudioProcessorRef.current = null;
        }
        if (chatAudioContextRef.current && chatAudioContextRef.current.state !== 'closed') {
            await chatAudioContextRef.current.close().catch(console.error);
            chatAudioContextRef.current = null;
        }
    }, []);

    const startChatRecording = useCallback(async () => {
        if (isChatRecording || isConnectingChatMic) return;
        
        setChatTranscript('');
        setIsConnectingChatMic(true);
        setError(null);
        
        try {
            if (!process.env.API_KEY) throw new Error("API_KEY environment variable not set.");
            if (!mediaStreamRef.current || mediaStreamRef.current.getAudioTracks().length === 0) {
                 await setupMedia(true);
                 if (!mediaStreamRef.current) throw new Error("Media stream not available.");
            }
            
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const sessionPromise = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                },
                callbacks: {
                    onopen: () => { 
                        setIsConnectingChatMic(false);
                        setIsChatRecording(true); 
                    },
                    onmessage: (message: LiveServerMessage) => {
                        if (message.serverContent?.inputTranscription) {
                            setChatTranscript(prev => prev + message.serverContent.inputTranscription.text);
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Chat Recording Error:', e);
                        setError('An error occurred with voice input. Please try again.');
                        setIsConnectingChatMic(false);
                        setIsChatRecording(false);
                    },
                    onclose: () => {
                        setIsConnectingChatMic(false);
                        setIsChatRecording(false);
                    },
                },
            });

            chatSessionRef.current = await sessionPromise;
            
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            chatAudioContextRef.current = audioContext;
            const source = audioContext.createMediaStreamSource(mediaStreamRef.current);
            chatAudioSourceRef.current = source;
            const processor = audioContext.createScriptProcessor(4096, 1, 1);
            chatAudioProcessorRef.current = processor;

            processor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcmBlob = {
                    data: encode(float32ToInt16(inputData)),
                    mimeType: 'audio/pcm;rate=16000',
                };
                if (chatSessionRef.current) {
                    chatSessionRef.current.sendRealtimeInput({ media: pcmBlob });
                }
            };

            source.connect(processor);
            processor.connect(audioContext.destination);

        } catch (err: any) {
            console.error(err);
            setError(`Failed to start chat recording: ${err.message}`);
            setIsConnectingChatMic(false);
            setIsChatRecording(false);
        }
    }, [isChatRecording, isConnectingChatMic, setupMedia]);

    const handleMicClick = (speaker: Speaker) => {
        if (isRecording[speaker]) {
            stopRecording(speaker);
        } else {
            startRecording(speaker);
        }
    };
    
    const handleSwapLanguages = () => {
        if (isTurnInProgress || Object.values(isRecording).some(Boolean) || Object.values(isLoading).some(Boolean)) return;
        setSourceLang(targetLang);
        setTargetLang(sourceLang);
        setConversation([]);
    };

    const handleClearResult = () => {
        if (isTurnInProgress || Object.values(isRecording).some(Boolean) || Object.values(isLoading).some(Boolean)) return;
        setConversation([]);
    };
    
    const handleLogin = (user: User) => {
        if (peerRef.current) return;
        
        const peer = new Peer(user.id);
        peerRef.current = peer;

        peer.on('open', (id: string) => {
            setPeerId(id);
            setCurrentUser(user);
            setAppState('lobby');
        });

        peer.on('error', (err: any) => {
            console.error("PeerJS Error:", err);
            setError(`Connection Error: ${err.message}. Please refresh.`);
        });

        peer.on('call', (mediaConn: any) => {
            if (userStatus === 'Do Not Disturb' || userStatus === 'Invisible') {
                console.log(`Incoming call from ${mediaConn.peer} ignored due to status: ${userStatus}`);
                return;
            }
            
            if (isChatPanelOpenRef.current) {
                incomingCallRef.current = mediaConn;
                setIncomingCallToast(mediaConn.metadata.user);
            } else {
                incomingCallRef.current = mediaConn;
                setReceivingCallFrom(mediaConn.metadata.user);
                setAppState('receiving_call');
            }
        });

        peer.on('connection', (dataConn: any) => {
            dataConnectionRef.current = dataConn;
            dataConn.on('open', () => {
                if (areNotificationsEnabled) {
                    const remoteNickname = dataConn.metadata?.user?.nickname || 'A new user';
                    setNotificationMessage(`${remoteNickname} has connected to you.`);
                }
            });
            dataConn.on('data', (data) => handleDataReceived(data));
        });
    };

    const handleGoOffline = () => {
        if (peerRef.current) {
            peerRef.current.destroy();
            peerRef.current = null;
        }
        setCurrentUser(null);
        setPeerId('');
        setAppState('login');
    };
    
    const handlePlaceCall = async (targetPeerId: string, targetUser: User) => {
        if (targetUser.status === 'Do Not Disturb' || targetUser.status === 'Invisible') {
            setError(`${targetUser.nickname} is not available for calls right now.`);
            return;
        }
        
        const stream = await setupMedia();
        if (!stream || !peerRef.current) return;

        mediaConnectionRef.current = peerRef.current.call(targetPeerId, stream, {
            metadata: { user: currentUser }
        });

        dataConnectionRef.current = peerRef.current.connect(targetPeerId, {
            metadata: { user: currentUser }
        });
        
        setRemoteUser(targetUser);
        setAppState('calling');

        mediaConnectionRef.current.on('stream', (stream: MediaStream) => {
            setRemoteStream(stream);
            setAppState('in_call');
            setNextSpeaker('you');
            setIsTurnInProgress(false);
        });

        dataConnectionRef.current.on('data', (data) => handleDataReceived(data));
    };

    const handleCancelCall = () => {
        if (mediaConnectionRef.current) mediaConnectionRef.current.close();
        if (dataConnectionRef.current) dataConnectionRef.current.close();
        setAppState('lobby');
        setRemoteUser(null);
    };

    const handleAcceptCall = useCallback(async () => {
        const stream = await setupMedia();
        if (!stream || !incomingCallRef.current) return;
        
        const callerUser = incomingCallRef.current.metadata.user;

        incomingCallRef.current.answer(stream);
        mediaConnectionRef.current = incomingCallRef.current;
        
        setRemoteUser(callerUser);
        setReceivingCallFrom(null);
        setIncomingCallToast(null);

        mediaConnectionRef.current.on('stream', (stream: MediaStream) => {
            setRemoteStream(stream);
            setAppState('in_call');
            setNextSpeaker('them'); // The caller goes first
            setIsTurnInProgress(false);
        });
        
        if (!dataConnectionRef.current) {
             const dataConn = peerRef.current.connect(mediaConnectionRef.current.peer, {
                metadata: { user: currentUser }
            });
            dataConnectionRef.current = dataConn;
            dataConn.on('data', (data: any) => handleDataReceived(data));
        }
    }, [setupMedia, currentUser, handleDataReceived]);


    const handleDeclineCall = () => {
        if(incomingCallRef.current) incomingCallRef.current.close();
        setReceivingCallFrom(null);
        setAppState('lobby');
    };

    const handleAcceptCallFromToast = useCallback(async () => {
        if (isChatPanelOpen) {
            if (isChatRecording) stopChatRecording();
            if (playingMessageId) stopChatMessageAudio();
            setIsChatPanelOpen(false);
        }
        setIncomingCallToast(null);
        await handleAcceptCall();
    }, [isChatPanelOpen, isChatRecording, playingMessageId, stopChatRecording, stopChatMessageAudio, handleAcceptCall]);

    const handleDeclineCallFromToast = useCallback(() => {
        if (incomingCallRef.current) {
            incomingCallRef.current.close();
            incomingCallRef.current = null;
        }
        setIncomingCallToast(null);
    }, []);
    
    // Fix: Removed duplicate handleDataReceived function.
    
    const handleDisconnect = () => {
        if(isRecording.you) stopRecording('you');
        if (mediaConnectionRef.current) mediaConnectionRef.current.close();
        if (dataConnectionRef.current) dataConnectionRef.current.close();
        
        mediaConnectionRef.current = null;
        dataConnectionRef.current = null;
        
        setConversation([]);
        setRemoteUser(null);
        setReceivingCallFrom(null);
        setNextSpeaker('you');
        setIsTurnInProgress(false);
        setRemoteStream(null);
        setAppState('lobby');

        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
    }

    const toggleCamera = () => {
        const videoTrack = mediaStreamRef.current?.getVideoTracks()[0];
        if (videoTrack) {
            videoTrack.enabled = !videoTrack.enabled;
            setIsCameraOn(prev => !prev);
        }
    };

    const toggleMicrophoneMute = () => {
        const audioTrack = mediaStreamRef.current?.getAudioTracks()[0];
        if (audioTrack) {
            audioTrack.enabled = !audioTrack.enabled;
            setIsMicrophoneMuted(prev => !prev);
        }
    };

    const handleOpenChat = (userId: string) => {
        if (!conversations[userId]) {
            setConversations(prev => ({ ...prev, [userId]: [] }));
        }
        setActiveChatId(userId);
        setIsChatPanelOpen(true);
        setUnreadMessages(prev => ({ ...prev, [userId]: false }));
    };

    const handleSendMessage = async (receiverId: string, text: string, image?: string | null) => {
        if (!currentUser) return;

        const newMessage: ChatMessage = {
            id: `${Date.now()}`,
            senderId: currentUser.id,
            text,
            imageUrl: image,
            timestamp: Date.now()
        };

        setConversations(prev => ({
            ...prev,
            [receiverId]: [...(prev[receiverId] || []), newMessage]
        }));
        
        if (dataConnectionRef.current) {
            const payload = { type: 'chat', ...newMessage };
            dataConnectionRef.current.send(payload);
        }
        
        if (receiverId.startsWith("Aura")) {
            // Handle AI interaction locally
            const loadingMessage: ChatMessage = {
                id: `${Date.now()}-loading`,
                senderId: receiverId,
                text: '...',
                timestamp: Date.now(),
                isLoading: true,
            };
            setConversations(prev => ({ ...prev, [receiverId]: [...prev[receiverId], loadingMessage] }));
            
            try {
                if (!process.env.API_KEY) throw new Error("API_KEY environment variable not set.");
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                
                const parts: ({ text: string } | { inlineData: { mimeType: string; data: string } })[] = [{ text }];
                if (image) {
                     const mimeType = image.split(';')[0].split(':')[1];
                     const data = image.split(',')[1];
                     parts.unshift({ inlineData: { mimeType, data } });
                }

                const systemInstruction = `You are Aura, an AI assistant. You are extremely concise, colloquial, and direct. You can analyze and answer questions about images the user provides. You also have a tool to generate new images. If the user asks you to create, draw, or generate an image, you MUST use the generateImage tool. Do not describe the image you *would* create; use the tool. For all other queries, respond with text.`;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: { parts },
                    config: {
                        systemInstruction,
                        tools: [{functionDeclarations: [generateImageFunctionDeclaration]}],
                    },
                });

                if (response.functionCalls && response.functionCalls.length > 0) {
                    const functionCall = response.functionCalls[0];
                    if (functionCall.name === 'generateImage') {
                        const { prompt } = functionCall.args;
                        
                        const imageResponse = await ai.models.generateImages({
                            model: 'imagen-4.0-generate-001',
                            prompt: prompt as string,
                            config: {
                                numberOfImages: 1,
                                outputMimeType: 'image/jpeg',
                            },
                        });
    
                        const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
                        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
                        
                        const imageReply: ChatMessage = {
                             id: `${Date.now()}-ai-image`,
                             senderId: receiverId,
                             text: '',
                             imageUrl: imageUrl,
                             timestamp: Date.now()
                        };
    
                        setConversations(prev => ({
                            ...prev,
                            [receiverId]: prev[receiverId].map(m => m.id === loadingMessage.id ? imageReply : m)
                        }));
                        return; 
                    }
                }
    
                const aiReply: ChatMessage = {
                    id: `${Date.now()}-ai-reply`,
                    senderId: receiverId,
                    text: response.text,
                    timestamp: Date.now()
                };

                setConversations(prev => ({
                    ...prev,
                    [receiverId]: prev[receiverId].map(m => m.id === loadingMessage.id ? aiReply : m)
                }));

            } catch (err: any) {
                 console.error("Aura AI Error:", err);
                 const errorMessage: ChatMessage = {
                    id: `${Date.now()}-ai-error`,
                    senderId: receiverId,
                    text: `Sorry, I encountered an error: ${err.message}`,
                    timestamp: Date.now()
                };
                 setConversations(prev => ({
                    ...prev,
                    [receiverId]: prev[receiverId].map(m => m.id === loadingMessage.id ? errorMessage : m)
                }));
            }
        }
    };
    
    const handleCaptureImage = (imageDataUrl: string) => {
        if (!activeChatId) return;
        handleSendMessage(activeChatId, '', imageDataUrl);
        setIsCameraModalOpen(false);
    }

    const handleCaptureScreenshot = async () => {
        if (!activeChatId) return;
        
        let stream: MediaStream | null = null;
        try {
            stream = await navigator.mediaDevices.getDisplayMedia({
                video: { cursor: "always" } as any,
                audio: false,
            });
            
            const track = stream.getVideoTracks()[0];
            
            // @ts-ignore - ImageCapture might not be in default TS lib DOM types yet
            const imageCapture = new ImageCapture(track);
            const bitmap = await imageCapture.grabFrame();

            const canvas = document.createElement('canvas');
            canvas.width = bitmap.width;
            canvas.height = bitmap.height;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(bitmap, 0, 0, bitmap.width, bitmap.height);
                const screenshotDataUrl = canvas.toDataURL('image/jpeg', 0.9);
                handleSendMessage(activeChatId!, 'Ecco uno screenshot.', screenshotDataUrl);
            }
        } catch (err: any) {
            console.error("Error capturing screen:", err);
            if (err.name !== 'NotAllowedError') {
                 setError("Failed to capture screen. Please grant permission and try again.");
            }
        } finally {
            stream?.getTracks().forEach(track => track.stop());
        }
    };


    if (appState === 'login') {
        return <LoginScreen onLogin={handleLogin} />;
    }

    if (appState === 'lobby' && currentUser) {
        return (
            <>
                {notificationMessage && <Notification message={notificationMessage} onClose={() => setNotificationMessage('')} />}
                <LobbyScreen 
                    currentUser={{...currentUser, status: userStatus}} 
                    peerId={peerId}
                    onPlaceCall={handlePlaceCall} 
                    onGoOffline={handleGoOffline}
                    onOpenChat={handleOpenChat}
                    unreadMessages={unreadMessages}
                    onlineUsers={[AURA_USER]}
                    userStatus={userStatus}
                    onStatusChange={setUserStatus}
                    areNotificationsEnabled={areNotificationsEnabled}
                    onNotificationsToggle={() => setAreNotificationsEnabled(prev => !prev)}
                />
                <ChatPanel
                    isOpen={isChatPanelOpen}
                    onClose={() => {
                        if (isChatRecording) stopChatRecording();
                        if (playingMessageId) stopChatMessageAudio();
                        setIsChatPanelOpen(false);
                    }}
                    conversations={conversations}
                    onSendMessage={handleSendMessage}
                    currentUser={currentUser}
                    onlineUsers={[AURA_USER]} 
                    activeChatId={activeChatId}
                    setActiveChatId={(id) => {
                        setActiveChatId(id);
                        setUnreadMessages(prev => ({ ...prev, [id]: false }));
                    }}
                    unreadMessages={unreadMessages}
                    onOpenCameraModal={() => setIsCameraModalOpen(true)}
                    onCaptureScreenshot={handleCaptureScreenshot}
                    isConnecting={isConnectingChatMic}
                    isRecording={isChatRecording}
                    onStartRecording={startChatRecording}
                    onStopRecording={stopChatRecording}
                    transcript={chatTranscript}
                    setTranscript={setChatTranscript}
                    onPlayAudio={handlePlayMessageAudio}
                    playingMessageId={playingMessageId}
                    onViewImage={(url) => setViewingImage(url)}
                />
                {isCameraModalOpen && (
                    <CameraModal 
                        onCapture={handleCaptureImage}
                        onClose={() => setIsCameraModalOpen(false)}
                    />
                )}
                {viewingImage && (
                    <ImageModal 
                        imageUrl={viewingImage}
                        onClose={() => setViewingImage(null)}
                    />
                )}
                 {incomingCallToast && (
                    <IncomingCallToast
                        caller={incomingCallToast}
                        onAccept={handleAcceptCallFromToast}
                        onDecline={handleDeclineCallFromToast}
                    />
                )}
            </>
        );
    }
    
    if (appState === 'calling' && remoteUser) {
        return <CallingScreen remoteUser={remoteUser} onCancel={handleCancelCall} />;
    }
    
    if (appState === 'receiving_call' && receivingCallFrom) {
        return <IncomingCallScreen caller={receivingCallFrom} onAccept={handleAcceptCall} onDecline={handleDeclineCall} />;
    }

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col p-4 font-sans">
            <header className="w-full text-center mb-4 flex items-center justify-center relative">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                        Walkie Talkie
                    </h1>
                    <p className="text-gray-400 mt-2">With <span className="font-bold text-white">{remoteUser?.nickname || 'Remote Participant'}</span></p>
                </div>
                <button
                    onClick={handleDisconnect}
                    className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                    <PhoneHangupIcon />
                    End Call
                </button>
            </header>

            <div className="w-full max-w-7xl mx-auto flex-grow flex flex-col md:flex-row gap-6 mb-4">
                {/* You */}
                <div className="flex-1 flex flex-col items-center p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                    <h2 className="text-2xl font-semibold text-blue-300 mb-3">{currentUser?.nickname || 'You'}</h2>
                    <div className="w-full aspect-video bg-black rounded-lg overflow-hidden mb-2 shadow-lg relative flex items-center justify-center">
                        <video ref={videoRef} autoPlay muted playsInline className={`w-full h-full object-cover transition-opacity ${isCameraOn ? 'opacity-100' : 'opacity-0'}`}></video>
                        {!isCameraOn && (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-600">
                                <UserIcon />
                            </div>
                        )}
                    </div>
                     <div className="flex items-center gap-3 mb-2">
                        <button onClick={toggleCamera} className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors" aria-label={isCameraOn ? "Turn off camera" : "Turn on camera"}>
                            {isCameraOn ? <CameraIcon /> : <CameraOffIcon />}
                        </button>
                        <button onClick={toggleMicrophoneMute} className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors" aria-label={isMicrophoneMuted ? "Unmute microphone" : "Mute microphone"}>
                             {isMicrophoneMuted ? <MicrophoneMuteIcon /> : <MicrophoneIcon size='small' />}
                        </button>
                    </div>
                    <LanguageSelector
                        label="You Speak"
                        languages={LANGUAGES}
                        value={sourceLang}
                        onChange={(e) => setSourceLang(e.target.value)}
                        disabled={isTurnInProgress || Object.values(isRecording).some(Boolean) || Object.values(isLoading).some(Boolean)}
                    />
                    <button
                        onClick={() => handleMicClick('you')}
                        disabled={isTurnInProgress || isLoading.you || isLoading.them || isRecording.them || (!isRecording.you && nextSpeaker !== 'you')}
                        className={`mt-4 relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out shadow-lg focus:outline-none focus:ring-4 focus:ring-opacity-50
                        ${isRecording.you ? 'bg-red-600 hover:bg-red-700 focus:ring-red-400' : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-400'}
                        ${isLoading.you ? 'animate-pulse' : ''} disabled:opacity-50 disabled:cursor-not-allowed`}
                        aria-label={isRecording.you ? 'Stop Recording' : 'Start Recording'}
                    >
                        {isLoading.you ? <SpinnerIcon /> : (isRecording.you ? <StopIcon size="large" /> : <MicrophoneIcon />)}
                        {isRecording.you && <span className="absolute w-full h-full bg-red-600 rounded-full animate-ping opacity-75"></span>}
                    </button>
                </div>

                {/* Remote */}
                <RemoteParticipantView
                    user={remoteUser}
                    stream={remoteStream}
                    isSpeaking={isThemSpeaking}
                    language={targetLang}
                    onLanguageChange={(e) => setTargetLang(e.target.value)}
                    disabled={isTurnInProgress || Object.values(isRecording).some(Boolean) || Object.values(isLoading).some(Boolean)}
                />
            </div>

            <div className="w-full max-w-4xl mx-auto flex items-center justify-center gap-4 my-4 p-2 bg-gray-800 rounded-lg">
                <button
                    onClick={handleSwapLanguages}
                    disabled={isTurnInProgress || Object.values(isRecording).some(Boolean) || Object.values(isLoading).some(Boolean)}
                    className="p-3 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    aria-label="Swap Languages"
                >
                    <SwapIcon />
                </button>
                <div>
                    <label htmlFor="voiceGender" className="sr-only">Translation Voice</label>
                    <select
                        id="voiceGender"
                        value={voiceGender}
                        onChange={(e) => setVoiceGender(e.target.value as 'male' | 'female')}
                        disabled={isTurnInProgress || Object.values(isRecording).some(Boolean) || Object.values(isLoading).some(Boolean)}
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-600 bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <option value="male">Male Voice</option>
                        <option value="female">Female Voice</option>
                    </select>
                </div>
                <button
                    onClick={handleClearResult}
                    disabled={isTurnInProgress || Object.values(isRecording).some(Boolean) || Object.values(isLoading).some(Boolean)}
                    className="p-3 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    aria-label="Clear Conversation"
                >
                    <TrashIcon />
                </button>
            </div>

            <main className="w-full max-w-4xl mx-auto flex-grow flex flex-col bg-gray-800 rounded-lg border border-gray-700 h-96">
                <div className="flex-grow p-4 w-full overflow-y-auto flex flex-col space-y-4">
                    {conversation.length === 0 && (
                        <div className="flex-grow flex items-center justify-center">
                            <p className="text-gray-500 text-center">
                                {nextSpeaker === 'you' ? "It's your turn. Press the microphone to begin." : `Waiting for ${remoteUser?.nickname || 'them'} to speak...`}
                            </p>
                        </div>
                    )}
                    {conversation.map((turn) => (
                        <div key={turn.id} className={`flex flex-col select-none ${turn.speaker === 'you' ? 'items-start' : 'items-end'}`}>
                            <div className={`rounded-lg p-3 max-w-lg ${turn.speaker === 'you' ? 'bg-blue-600 rounded-bl-none' : 'bg-gray-600 rounded-br-none'}`}>
                                <p className="text-lg">{turn.sourceText}</p>
                                <div className="border-t border-white/20 mt-2 pt-2 flex items-center space-x-2">
                                    <p className="flex-grow text-white/80 italic">{turn.translatedText}</p>
                                     {turn.isSynthesizing && (
                                        <div className="flex-shrink-0 p-2">
                                            <SoundWaveIcon />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div ref={transcriptEndRef} />
                </div>
            </main>

            {error && <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-md mx-auto">
                <p className="text-red-400 bg-red-900/80 backdrop-blur-sm px-4 py-3 rounded-md text-center shadow-lg">{error}</p>
            </div>}
        </div>
    );
};

function encode(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function decode(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

function float32ToInt16(buffer: Float32Array): Uint8Array {
    const l = buffer.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = buffer[i] * 32768;
    }
    return new Uint8Array(int16.buffer);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


export default App;