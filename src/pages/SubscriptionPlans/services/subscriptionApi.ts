import { API_CONFIG } from '../../../config/api';

export interface SubscriptionPlan {
  id: number;
  name: string;
  slug: string;
  duration: 'months' | 'days' | 'years';
  duration_value: number;
  original_price: string;
  discounted_price: string | null;
  description: string;
  features: string[];
  is_popular: boolean;
  is_active: boolean;
  sort_order: number;
  has_discount: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatePlanData {
  name: string;
  duration: 'months' | 'days' | 'years';
  duration_value: number;
  original_price: number;
  discounted_price?: number;
  description: string;
  features: string[];
  is_popular: boolean;
  sort_order: number;
}

export interface UpdatePlanData extends Partial<CreatePlanData> {
  is_active?: boolean;
}

export interface ApiResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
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

export const subscriptionPlansApi = {
  // Get all subscription plans
  async getAllPlans(token: string): Promise<SubscriptionPlan[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/subscription-plans`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch subscription plans: ${response.statusText}`);
    }

    const data: ApiResponse<PaginatedResponse<SubscriptionPlan>> = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch subscription plans');
    }

    // Return the array of plans from the paginated response
    return data.data.data;
  },

  // Create a new subscription plan
  async createPlan(token: string, planData: CreatePlanData): Promise<SubscriptionPlan> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/subscription-plans`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(planData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || `Failed to create subscription plan: ${response.statusText}`);
    }

    const data: ApiResponse<SubscriptionPlan> = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to create subscription plan');
    }

    return data.data;
  },

  // Update an existing subscription plan
  async updatePlan(token: string, planId: number, planData: UpdatePlanData): Promise<SubscriptionPlan> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/subscription-plans/${planId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(planData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || `Failed to update subscription plan: ${response.statusText}`);
    }

    const data: ApiResponse<SubscriptionPlan> = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to update subscription plan');
    }

    return data.data;
  },


  //Delete subscription plan

    async deletePlan(token: string, planId: number): Promise<{ status: boolean; message: string }> {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/subscription-plans/${planId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `Failed to delete subscription plan: ${response.statusText}`);
      }

      const data: ApiResponse<null> = await response.json();
      
      if (!data.status) {
        throw new Error(data.message || 'Failed to delete subscription plan');
      }

      return { status: data.status, message: data.message };
    },

  
};