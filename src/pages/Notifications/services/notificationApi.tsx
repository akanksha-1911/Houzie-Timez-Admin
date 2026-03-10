// services/notificationApi.ts
import { API_CONFIG } from '../../../config/api';

export interface Notification {
  id: number;
  title: string;
  message: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationListResponse {
  message: string;
  data: Notification[];
  current_page: number;
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface NotificationResponse {
  status: boolean;
  message: string;
  data: Notification;
}

export interface CreateNotificationPayload {
  title: string;
  message: string;
}

export interface UpdateNotificationPayload {
  title?: string;
  message?: string;
}

export interface DeleteNotificationResponse {
  status: boolean;
  message: string;
}

export const notificationApi = {
 
// Create a new notification
  async createNotification(token: string, notificationData: CreateNotificationPayload): Promise<Notification> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/notifications`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(notificationData),
    });

    if (!response.ok) {
      throw new Error(`Failed to create notification: ${response.statusText}`);
    }

    const result: NotificationResponse = await response.json();
    
    if (!result.status) {
      throw new Error(result.message || 'Failed to create notification');
    }
    
    return result.data;
  },


   // Get all notifications with pagination and filters
   
  async getAllNotifications(
    token: string, 
    page: number = 1, 
    perPage: number = 10, 
    filters?: {
      status?: string;
      search?: string;
      start_date?: string;
      end_date?: string;
    }
  ): Promise<NotificationListResponse> {
   
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });

    if (filters?.status && filters.status !== 'all') {
      params.append('status', filters.status);
    }

    if (filters?.search) {
      params.append('search', filters.search);
    }

    if (filters?.start_date) {
      params.append('start_date', filters.start_date);
    }

    if (filters?.end_date) {
      params.append('end_date', filters.end_date);
    }

    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/notifications?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch notifications: ${response.statusText}`);
    }

    const data: NotificationListResponse = await response.json();

    return data;
  },

 
   // Get notification by ID
  async getNotificationById(token: string, id: number): Promise<Notification> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/notifications/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch notification: ${response.statusText}`);
    }

    const result: NotificationResponse = await response.json();

    if (!result.status) {
      throw new Error(result.message || 'Failed to fetch notification');
    }

    return result.data;
  },

  //Update notification
  async updateNotification(token: string, id: number, updateData: UpdateNotificationPayload): Promise<Notification> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/notifications/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update notification: ${response.statusText}`);
    }

    const result: NotificationResponse = await response.json();

    if (!result.status) {
      throw new Error(result.message || 'Failed to update notification');
    }

    return result.data;
  },

  //Delete notification
  async deleteNotification(token: string, id: number): Promise<void> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/notifications/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete notification: ${response.statusText}`);
    }

    const result: DeleteNotificationResponse = await response.json();
    
    if (!result.status) {
      throw new Error(result.message || 'Failed to delete notification');
    }
  },
};

