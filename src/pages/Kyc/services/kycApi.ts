// src/services/kycApi.ts
import { API_CONFIG } from '../../../config/api';

export interface KYCRequest {
  id: number;
  name: string;
  username: string;
  email: string;
  mobile: string;
  dob: string;
  address: string;
  kyc_document: string;
  kyc_status: "pending" | "approved" | "rejected";
  profile_image: string;
  status: "active" | "inactive" | "suspended";
  subscription: string | null;
  created_at: string;
  updated_at: string;
  totalGames?: number;
  totalPlayers?: number;
  lastActive?: string;
  notes?: string;
}

export interface KYCResponse {
  status: boolean;
  message: string;
  data: KYCRequest[];
}

export interface KYCUpdateRequest {
  kyc_status: "approved" | "rejected";
  notes?: string;
}

export interface KYCUpdateResponse {
  message: string;
  host: KYCRequest;
}

export const kycApi = {
  async getPendingKYC(token: string): Promise<KYCRequest[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/hosts/kyc/pending`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch pending KYC: ${response.statusText}`);
    }

    const data: KYCResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch pending KYC');
    }

    return data.data;
  },

  async updateKYCStatus(token: string, hostId: number, updateData: KYCUpdateRequest): Promise<KYCUpdateResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/hosts/kyc/update/${hostId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update KYC status: ${response.statusText}`);
    }

    const data: KYCUpdateResponse = await response.json();
    
    return data;
  },

  async getKYCImageUrl(documentPath: string): Promise<string> {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://tambolatime.co.in/public/api';
    const storageBaseUrl = baseUrl.replace('/api', '');
    return `${storageBaseUrl}/storage/${documentPath}`;
  },

  async getProfileImageUrl(profileImagePath: string): Promise<string> {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://tambolatime.co.in/public/api';
    const storageBaseUrl = baseUrl.replace('/api', '');
    return `${storageBaseUrl}/storage/${profileImagePath}`;
  }
};