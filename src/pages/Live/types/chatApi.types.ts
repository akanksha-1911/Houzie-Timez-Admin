// types/chatApi.types.ts
export interface ChatParticipant {
  id: number;
  type: 'host' | 'user';
  name: string;
  is_online: boolean;
  is_muted?: boolean;
  joined_at?: string;
  last_active?: string;
}

export interface GetParticipantsResponse {
  success: boolean;
  data: ChatParticipant[];
  total_participants: number;
  message?: string;
}

// In your game.types.ts file
export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: string;
  type: "system" | "message";
  attachment?: {
    url: string;
    name: string;
    type: string;
    size: number;
    formattedSize: string;
    mimeType: string;
    isImage: boolean;
    isVideo: boolean;
    isAudio: boolean;
  };
}

export interface GetMessagesResponse {
  success: boolean;
  data: ChatMessage[];
  message?: string;
}

export interface JoinLeaveResponse {
  success: boolean;
  message: string;
  participant_count?: number;
}