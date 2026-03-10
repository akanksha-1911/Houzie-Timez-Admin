import { API_CONFIG } from '../../../config/api';

// services/hostsApi.ts
export interface Host {
  id: number;
  name: string;
  username: string;
  email: string;
  mobile: string;
  dob: string | null;
  address: string | null;
  kyc_document: string | null;
  kyc_status: "pending" | "verified" | "rejected" | "not_submitted";
  profile_image: string | null;
  referral_code: string;
  under_referral: string | null;
  referral_points: number;
  ratings: string;
  status: "active" | "inactive" | "suspended";
  subscription: string | null;
  created_at: string;
  updated_at: string;
  totalGames?: number;
  totalPlayers?: number;
  lastActive?: string;
  notes?: string;
}

export interface HostsResponse {
  status: boolean;
  message: string;
  data: Host[];
}

export interface HostResponse {
  status: boolean;
  message: string;
  data: Host;
}

export const hostsApi = {
  async getAllHosts(token: string): Promise<Host[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/hosts`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch hosts: ${response.statusText}`);
    }

    const data: HostsResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch hosts');
    }

    return data.data;
  },

  async updateHost(token: string, hostId: number, data: any): Promise<Host> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/hosts/${hostId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to update host: ${response.statusText}`);
    }

    const result: HostResponse = await response.json();
    
    if (!result.status) {
      throw new Error(result.message || 'Failed to update host');
    }

    return result.data;
  },

  async updateHostStatus(token: string, hostId: number, status: string): Promise<Host> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/hosts/change-status/${hostId}`, {
      method: "PUT",
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update host status: ${response.statusText}`);
    }

    const result: HostResponse = await response.json();
    
    if (!result.status) {
      throw new Error(result.message || 'Failed to update host status');
    }

    return result.data;
  },

  async deleteHost(token: string, hostId: number): Promise<void> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/hosts/${hostId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete host: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (!result.status) {
      throw new Error(result.message || 'Failed to delete host');
    }
  }
};