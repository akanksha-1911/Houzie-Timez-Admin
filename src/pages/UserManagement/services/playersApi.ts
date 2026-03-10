// services/playersApi.ts
import { API_CONFIG } from '../../../config/api';

export interface Player {
  id: number;
  name: string;
  username: string;
  email: string;
  mobile: string;
  profile_image: string | null;
  referral_code: string;
  under_referral: string | null;
  referral_points: number;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
  gamesPlayed?: number;
  ticketsOwned?: number;
  totalWinnings?: string;
  address?: string;
  notes?: string;
  lastActive?: string;
}

export interface PlayersResponse {
  status: boolean;
  message: string;
  data: Player[];
}

export interface PlayerResponse {
  status: boolean;
  message: string;
  data: Player;
}

export interface UpdatePlayerData {
  name: string;
  username: string;
  email: string;
  mobile: string;
  status: "active" | "inactive";
}

export const playersApi = {
  async getAllPlayers(token: string): Promise<Player[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/users`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch players: ${response.statusText}`);
    }

    const data: PlayersResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch players');
    }

    return data.data;
  },

  async updatePlayer(token: string, playerId: number, playerData: UpdatePlayerData): Promise<Player> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/users/${playerId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(playerData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update player: ${response.statusText}`);
    }

    const data: PlayerResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to update player');
    }

    return data.data;
  },

  async deletePlayer(token: string, playerId: number): Promise<void> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/users/${playerId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete player: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to delete player');
    }
  },

  async updatePlayerStatus(token: string, playerId: number, status: "active" | "inactive"): Promise<Player> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/users/${playerId}/status`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update player status: ${response.statusText}`);
    }

    const data: PlayerResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to update player status');
    }

    return data.data;
  },
};