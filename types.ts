
export interface Language {
  code: string;
  name: string;
}

export interface Turn {
  id: number;
  speaker: 'you' | 'them';
  sourceText: string;
  translatedText: string;
  isSynthesizing: boolean;
}

export type UserStatus = 'Online' | 'Do Not Disturb' | 'Invisible';

export interface User {
  id: string;
  nickname: string;
  isVisible: boolean;
  isChatAvailable: boolean;
  countryCode?: string;
  status: UserStatus;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  imageUrl?: string | null;
  isLoading?: boolean;
}

export type AppState = 'login' | 'lobby' | 'calling' | 'receiving_call' | 'in_call';
