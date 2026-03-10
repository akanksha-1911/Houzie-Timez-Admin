//adminService.ts


import { API_CONFIG, API_ENDPOINTS } from '../config/api';

export interface RegisterAdminRequest {
  name: string;
  username: string;
  email: string;
  mobile: string;
  password: string;
}

export interface RegisterAdminResponse {
  message: string;
}

export interface LoginAdminRequest {
  username: string;
  password: string;
}

export interface LoginAdminResponse {
  message: string;
  token: string;
  admin: {
    id: number;
    name: string;
    username: string;
    email: string;
    mobile: string;
  };
}

export interface LogoutResponse {
  message: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export interface Admin {
  id: number;
  name: string;
  username: string;
  email: string;
  mobile: string;
  created_at: string;
  updated_at: string;
}

export interface AdminProfileResponse {
  admin: Admin;
}

export interface UpdateAdminProfileRequest {
  name: string;
  username: string;
  email: string;
  mobile: string;
  password?: string;
}

export interface UpdateAdminProfileResponse {
  message: string;
  admin: Admin;
}


export const adminService = {

   async getAdminProfile(token: string): Promise<AdminProfileResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.ADMIN.PROFILE}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData: ApiError = await response.json();
      throw new Error(errorData.message || 'Failed to fetch profile');
    }

    return response.json();
  },

  async updateAdminProfile(token: string, data: UpdateAdminProfileRequest): Promise<UpdateAdminProfileResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.ADMIN.PROFILE_UPDATE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData: ApiError = await response.json();
      throw new Error(errorData.message || 'Failed to update profile');
    }

    return response.json();
  },
  
  async registerAdmin(data: RegisterAdminRequest): Promise<RegisterAdminResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.ADMIN.REGISTER}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData: ApiError = await response.json();
      throw new Error(errorData.message || 'Registration failed');
    }

    return response.json();
  },

  async loginAdmin(data: LoginAdminRequest): Promise<LoginAdminResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.ADMIN.LOGIN}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData: ApiError = await response.json();
      throw new Error(errorData.message || 'Login failed');
    }

    return response.json();
  },

  async logoutAdmin(token: string): Promise<LogoutResponse> {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.ADMIN.LOGOUT}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData: ApiError = await response.json();
      throw new Error(errorData.message || 'Logout failed');
    }

    return response.json();
  },
};