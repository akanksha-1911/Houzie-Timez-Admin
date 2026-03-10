import { API_CONFIG } from '../../../config/api';

export interface GameCallingStatus {
  game: {
    id: number;
    name: string;
    status: 'live' | 'paused' | 'completed';
    host_id: number;
    host_name: string;
  };
  calling: {
    is_started: boolean;
    is_running: boolean;
    is_paused: boolean;
    interval_seconds: number;
    mode: 'auto' | 'manual';
  };
  numbers: {
    remaining_count: number;
    called_count: number;
    total_called: number;
    last_called: number | null;
    last_called_at: string | null;
    call_sequence: number;
    remaining: number;
    sorted_numbers: number[];
    called_numbers: number[];
  };
}

export interface CalledNumbersData {
  called_numbers: number[];
  sorted_numbers: number[];
  last_called: number | null;
  last_called_at: string | null;
  total_called: number;
  call_sequence: number;
  is_paused: boolean;
  remaining_numbers: number;
  game_info: {
    id: number;
    name: string;
    host_id: number;
    host_name: string;
  };
}

// Winners API Types
export interface GameWinner {
  id: number;
  user_id: number;
  user_name: string;
  username: string;
  user_email: string;
  user_mobile: string;
  profile_image: string | null;
  ticket_id: number;
  ticket_number: number;
  game_pattern_id: number;
  pattern_name: string;
  reward_name: string;
  winning_amount: string;
  host_response: string;
  approved_at: string;
  approved_by: string | null;
  days_ago: string;
}

export interface WinnersSummary {
  total_winners: number;
  total_winnings: string;
  average_winning: number;
  unique_winners: number;
  pattern_count: number;
  today_winners: number;
  today_winnings: string;
}

export interface PatternDistribution {
  pattern_id: number;
  pattern_name: string;
  winner_count: number;
  total_amount: string;
  average_amount: string;
}

export interface WinnersPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface GameWinnersResponse {
  summary: WinnersSummary;
  pattern_distribution: PatternDistribution[];
  winners: GameWinner[];
  pagination: WinnersPagination;
}

// Claims API Types
export interface GameClaim {
  id: number;
  user_id: number;
  user_name: string;
  username: string;
  user_email: string;
  user_mobile: string;
  ticket_id: number;
  ticket_number: number;
  game_pattern_id: number;
  pattern_name: string;
  reward_name: string;
  winning_amount: string;
  claim_status: 'pending' | 'approved' | 'rejected';
  claim_evidence: string | null;
  host_response: string | null;
  claimed_at: string;
  approved_at: string | null;
  rejected_at: string | null;
  approved_by: string | null;
  created_at: string;
  status_badge: {
    label: string;
    color: string;
    class: string;
  };
}

export interface ClaimsSummary {
  total_claims: number;
  pending_claims: number;
  approved_claims: number;
  rejected_claims: number;
  total_winnings: string;
  unique_users: number;
  unique_patterns: number;
  today_claims: number;
  today_winnings: string;
}

export interface StatusDistribution {
  pending: number;
  approved: number;
  rejected?: number;
}

export interface DailyTrend {
  date: string;
  total_claims: number;
  approved_claims: string;
  pending_claims: string;
}

export interface ClaimsPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface GameClaimsResponse {
  summary: ClaimsSummary;
  status_distribution: StatusDistribution;
  daily_trend: DailyTrend[];
  claims: GameClaim[];
  pagination: ClaimsPagination;
}

// Approve/Reject Claim Types
export interface ApproveRejectClaimResponse {
  success: boolean;
  message: string;
  data: {
    claim_id: number;
    status: string;
    updated_at: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const gameAdminApi = {
  // Get game calling status
  async getGameCallingStatus(gameId: string, token: string): Promise<GameCallingStatus> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/games/${gameId}/calling-status`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch game calling status: ${response.statusText}`);
    }

    const data: ApiResponse<GameCallingStatus> = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch game calling status');
    }

    return data.data;
  },

  // Get called numbers
  async getCalledNumbers(gameId: string, token: string): Promise<CalledNumbersData> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/games/${gameId}/called-numbers`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch called numbers: ${response.statusText}`);
    }

    const data: ApiResponse<CalledNumbersData> = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch called numbers');
    }

    return data.data;
  },

  // Get game winners
  async getGameWinners(gameId: string, token: string): Promise<GameWinnersResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/games/${gameId}/winners`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch game winners: ${response.statusText}`);
    }

    const data: ApiResponse<GameWinnersResponse> = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch game winners');
    }

    return data.data;
  },

  // Get game claims
  async getGameClaims(gameId: string, token: string): Promise<GameClaimsResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/games/${gameId}/claims`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch game claims: ${response.statusText}`);
    }

    const data: ApiResponse<GameClaimsResponse> = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch game claims');
    }

    return data.data;
  },

  // Approve claim
  async approveClaim(gameId: string, claimId: number, token: string): Promise<ApproveRejectClaimResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/games/${gameId}/claims/${claimId}/approve`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to approve claim: ${response.statusText}`);
    }

    const data: ApproveRejectClaimResponse = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to approve claim');
    }

    return data;
  },

  // Reject claim
  async rejectClaim(gameId: string, claimId: number, token: string): Promise<ApproveRejectClaimResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/games/${gameId}/claims/${claimId}/reject`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to reject claim: ${response.statusText}`);
    }

    const data: ApproveRejectClaimResponse = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to reject claim');
    }

    return data;
  },
};

