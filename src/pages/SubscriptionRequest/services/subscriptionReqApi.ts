import { API_CONFIG } from '../../../config/api';

export interface SubscriptionRequest {
  id: number;
  host_id: number;
  admin_id: number | null;
  plan_id: number;
  plan_price: string;
  original_price: string;
  discounted_price: string | null;
  discount_percentage: string;
  requested_start_date: string;
  requested_end_date: string;
  approved_start_date: string | null;
  approved_end_date: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  rejection_reason: string | null;
  admin_notes: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  created_at: string;
  updated_at: string;
  host: {
    id: number;
    name: string;
    email: string;
    mobile: string;
  };
  admin: {
    id: number;
    name: string;
    email: string;
  } | null;
  plan: {
    id: number;
    name: string;
    original_price: string;
    discounted_price: string | null;
    duration: string;
    duration_value: number;
  };
}

export interface PaginationInfo {
  current_page: number;
  total_pages: number;
  total_records: number;
  per_page: number;
  has_more: boolean;
}

export interface StatusCounts {
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
}

export interface SubscriptionRequestsResponse {
  status: boolean;
  message: string;
  data: {
    requests: SubscriptionRequest[];
    pagination: PaginationInfo;
    counts: StatusCounts;
  };
}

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

export interface PlansResponse {
  status: boolean;
  message: string;
  data: SubscriptionPlan[];
}

export interface ApproveRequestData {
  admin_notes?: string;
  approved_start_date?: string;
  approved_end_date?: string;
}

export interface RejectRequestData {
  rejection_reason?: string;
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

    const data: PlansResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch subscription plans');
    }

    return data.data;
  },
};

export const subscriptionService = {
  // Fetch subscription requests
  async getSubscriptionRequests(
    token: string,
    status?: string,
    page: number = 1,
    perPage: number = 15,
    search?: string
  ): Promise<SubscriptionRequestsResponse> {
    let url = `${API_CONFIG.BASE_URL}/admin/subscription-requests?page=${page}&per_page=${perPage}`;
    
    if (status && status !== 'all') {
      url += `&status=${status}`;
    }
    
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch subscription requests: ${response.statusText}`);
    }

    return await response.json();
  },

  // Approve a subscription request
  async approveRequest(
    token: string,
    requestId: number,
    approveData?: ApproveRequestData
  ): Promise<any> {
    const url = `${API_CONFIG.BASE_URL}/admin/subscription-requests/${requestId}/approve`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: approveData ? JSON.stringify(approveData) : undefined,
    });

    if (!response.ok) {
      throw new Error(`Failed to approve subscription request: ${response.statusText}`);
    }

    return await response.json();
  },

  // Reject a subscription request
  async rejectRequest(
    token: string,
    requestId: number,
    rejectData?: RejectRequestData
  ): Promise<any> {
    const url = `${API_CONFIG.BASE_URL}/admin/subscription-requests/${requestId}/reject`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: rejectData ? JSON.stringify(rejectData) : undefined,
    });

    if (!response.ok) {
      throw new Error(`Failed to reject subscription request: ${response.statusText}`);
    }

    return await response.json();
  },
};