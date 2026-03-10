export interface Game {
  id: string;
  title: string;
  gameCode: string;
  status: "live" | "paused" | "completed";
  currentNumber: number | null;
  calledNumbers: number[];
  totalPlayers: number;
  activePlayers: number;
  startTime: string;
  poolAmount: number;
  duration: number;
}


export interface Player {
  id: string;
  name: string;
  avatar: string;
  tickets: number;
  isOnline: boolean;
  isMuted: boolean;
  joinedAt: string;
  lastActive: string;
  type?: 'host' | 'user' | 'admin';
}

export interface Claim {
  id: string;
  playerId: string;
  playerName: string;
  pattern: string;
  ticketId: string;
  status: "pending" | "approved" | "rejected";
  claimedAt: string;
  numbers: number[];
}

export interface Winner {
  id: string;
  playerId: string;
  playerName: string;
  pattern: string;
  amount: number;
  announcedAt: string;
  ticketId: string;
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
export interface Reward {
  id: string;
  name: string;
  pattern: string;
  amount: number;
  count: number;
  claimed: number;
  remaining: number;
}