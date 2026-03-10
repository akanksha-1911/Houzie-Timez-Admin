import { API_CONFIG } from '../../../config/api';

export interface DashboardCounts {
  total_users: number;
  total_hosts: number;
  total_games: number;
  total_referrals?: number;
  total_subscriptions?: number;
}

export interface DashboardCountsResponse {
  status: boolean;
  message: string;
  data: DashboardCounts;
}

export const dashboardApi = {
  async getDashboardCounts(token: string): Promise<DashboardCounts> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/dashboard/counts`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch dashboard counts: ${response.statusText}`);
    }

    const data: DashboardCountsResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch dashboard counts');
    }

    return data.data;
  },
};