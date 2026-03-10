// api/gameApi.ts
import { API_CONFIG } from '../../../config/api';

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

export interface GameUser {
  user_id: number;
  user_name: string;
  username: string;
  email: string;
  mobile: string;
  total_requests: number;
  total_tickets_requested: string;
  approved_tickets: string;
  total_amount_approved: number;
  paid_amount: number;
  payment_status: string;
}

export interface GameUsersResponse {
  success: boolean;
  game_id: string;
  game_name: string;
  game_date: string;
  ticket_type: string;
  host: string | null;
  summary: {
    total_users: number;
    total_approved_tickets: number;
    total_paid_amount: number;
    average_tickets_per_user: number;
  };
  users: GameUser[];
  message: string;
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

// Game Stats Interfaces
export interface GameTicketStats {
  total_generated: number;
  total_allocated: number;
  total_available: number;
  allocation_percentage: number;
}

export interface GameRequestStats {
  total_requests: number;
  total_tickets_requested: string;
  approved_tickets: string;
  pending_tickets: string;
  rejected_tickets: string;
  cancelled_tickets: string;
}

export interface GameRevenueStats {
  total_amount_requested: number;
  total_amount_approved: number;
  total_amount_paid: number;
}

export interface PaymentStatusStat {
  status: string;
  request_count: number;
  tickets_count: string;
  total_amount: number;
}

export interface GameStats {
  game_id: number;
  game_name: string;
  game_code: string;
  game_date: string;
  host: string | null;
  ticket_type: string;
  ticket_cost: string;
  max_tickets: number;
  stats: {
    tickets: GameTicketStats;
    requests: GameRequestStats;
    revenue: GameRevenueStats;
    payment_status: PaymentStatusStat[];
    status_counts: Array<{
      status: string;
      request_count: number;
      ticket_count: string;
    }>;
  };
}

export interface GameStatsResponse {
  success: boolean;
  game_id: number;
  game_name: string;
  game_code: string;
  game_date: string;
  host: string | null;
  ticket_type: string;
  ticket_cost: string;
  max_tickets: number;
  stats: {
    tickets: GameTicketStats;
    requests: GameRequestStats;
    revenue: GameRevenueStats;
    payment_status: PaymentStatusStat[];
    status_counts: Array<{
      status: string;
      request_count: number;
      ticket_count: string;
    }>;
  };
  message: string;
}

// Interface for transformed stats that matches GameDetailsModal expectations
export interface TransformedGameStats {
  total_tickets_generated: number;
  total_tickets_allocated: number;
  total_tickets_available: number;
  allocation_percentage: number;
  total_requests?: number;
  total_tickets_requested?: string;
  approved_tickets?: string;
  pending_tickets?: string;
  total_amount_paid?: number;
  payment_status?: Array<{
    status: string;
    request_count: number;
    tickets_count: string;
    total_amount: number;
  }>;
  stats?: GameStats['stats'];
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


   async getGameStats(token: string, gameId: number): Promise<TransformedGameStats> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/game-stats?game_id=${gameId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch game stats: ${response.statusText}`);
    }

    const data: GameStatsResponse = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch game stats');
    }

    return {
      total_tickets_generated: data.stats.tickets.total_generated,
      total_tickets_allocated: data.stats.tickets.total_allocated,
      total_tickets_available: data.stats.tickets.total_available,
      allocation_percentage: data.stats.tickets.allocation_percentage,
      total_requests: data.stats.requests.total_requests,
      total_tickets_requested: data.stats.requests.total_tickets_requested,
      approved_tickets: data.stats.requests.approved_tickets,
      pending_tickets: data.stats.requests.pending_tickets,
      total_amount_paid: data.stats.revenue.total_amount_paid,
      payment_status: data.stats.payment_status,
      stats: data.stats
    };
  },


 async getGameUsers(token: string, gameId: number): Promise<GameUsersResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/game/${gameId}/users`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch game users: ${response.statusText}`);
    }

    const data: GameUsersResponse = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch game users');
    }

    return data;
  },

};