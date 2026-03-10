// api/gameApi.ts
import { API_CONFIG } from '../config/api';

export interface PatternReward {
  pattern_id: number;
  pattern_name?: string;
  reward_name: string;
  description: string;
  amount: number;
  reward_count: number;
  min_tickets_required: number;
  logic_type?: string;
  validation_code?: string;
  updated_at?: string;
  added_at?: string;
}

export interface Reward {
  reward_category: string;
  reward_sub_type: string;
  reward_name: string;
  description: string;
  amount: number;
  reward_count: number;
  minimum_tickets_required: number;
}

export interface Game {
  id: number;
  user_id: number;
  game_name: string;
  game_code: string;
  game_date: string;
  game_start_time: string;
  ticket_request_end_date: string;
  ticket_request_end_time: string;
  message: string;
  limited_type_game: boolean;
  verified_phone_only: boolean;
  allow_late_claims: boolean;
  promote_brand: boolean;
  ticket_type: "paid" | "free";
  reward_type: "fixed" | "percentage";
  ticket_cost: string;
  max_players: number;
  max_tickets: number;
  max_winners: number;
  rewards: Reward[] | null;
  selected_patterns: number[] | null;
  pattern_rewards: PatternReward[] | null;
  allow_sharing_claims: boolean;
  set_reward_limit: boolean;
  is_active: boolean;
  status: "scheduled" | "live" | "completed" | "cancelled" | "paused";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface GamesResponse {
  status: boolean;
  message: string;
  data: Game[];
}

export interface GameResponse {
  status: boolean;
  message: string;
  data: Game;
}

export interface UpdateGameData {
  game_name: string;
  game_date: string;
  game_start_time: string;
  ticket_request_end_date: string;
  ticket_request_end_time: string;
  message: string;
  limited_type_game: boolean;
  verified_phone_only: boolean;
  allow_late_claims: boolean;
  promote_brand: boolean;
  ticket_type: "paid" | "free";
  reward_type: "fixed" | "percentage";
  ticket_cost: string;
  max_players: number;
  max_tickets: number;
  max_winners: number;
  allow_sharing_claims: boolean;
  set_reward_limit: boolean;
  is_active: boolean;
  status: "scheduled" | "live" | "completed" | "cancelled" | "paused";
}

export const gameApi = {
  async getAllGames(token: string): Promise<Game[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/games/all`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch games: ${response.statusText}`);
    }

    const data: GamesResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch games');
    }

    return data.data;
  },

  async getGamesByStatus(token: string, status: string): Promise<Game[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/games/status?status=${status}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch ${status} games: ${response.statusText}`);
    }

    const data: GamesResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || `Failed to fetch ${status} games`);
    }

    return data.data;
  },
};