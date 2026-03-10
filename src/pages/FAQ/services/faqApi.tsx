// services/faqApi.ts
import { API_CONFIG } from '../../../config/api';

export interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
  for_user_type: "user" | "host" | "both";
}

export interface FAQListResponse {
  message: string;
  data: FAQ[];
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

export interface FAQResponse {
  message: string;
  data: FAQ;
}

export interface CreateFAQPayload {
  question: string;
  answer: string;
  category: string;
  for_user_type: "user" | "host" | "both";
}

export interface UpdateFAQPayload {
  question?: string;
  answer?: string;
  category?: string;
  for_user_type?: "user" | "host" | "both";
}

export const faqApi = {

   async createFAQ(token: string, faqData: CreateFAQPayload): Promise<FAQ> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/faqs`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(faqData),
    });

    if (!response.ok) {
      throw new Error(`Failed to create FAQ: ${response.statusText}`);
    }

    const result: FAQResponse = await response.json();
    
    return result.data;
  },

  async getAllFAQs(token: string, page: number = 1, perPage: number = 10, filters?: {
    status?: string;
    category?: string;
    search?: string;
  }): Promise<FAQListResponse> {
    // Build query parameters
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });

    if (filters?.status && filters.status !== 'all') {
      params.append('status', filters.status);
    }

    if (filters?.category && filters.category !== 'all') {
      params.append('category', filters.category);
    }

    if (filters?.search) {
      params.append('search', filters.search);
    }

    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/faqs?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch FAQs: ${response.statusText}`);
    }

    const data: FAQListResponse = await response.json();

    return data;
  },

  async getFAQById(token: string, id: number): Promise<FAQ> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/faqs/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch FAQ: ${response.statusText}`);
    }

    const result: FAQResponse = await response.json();

    return result.data;
  },

  async updateFAQ(token: string, id: number, updateData: UpdateFAQPayload): Promise<FAQ> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/faqs/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update FAQ: ${response.statusText}`);
    }

    const result: FAQResponse = await response.json();

    return result.data;
  },

  async deleteFAQ(token: string, id: number): Promise<void> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/faqs/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete FAQ: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (!result.status) {
      throw new Error(result.message || 'Failed to delete FAQ');
    }
  },

  async updateFAQStatus(token: string, id: number, status: "active" | "inactive"): Promise<FAQ> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/faqs/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update FAQ status: ${response.statusText}`);
    }

    const result: FAQResponse = await response.json();

    return result.data;
  },
};

// Utility functions
export const getUserTypeOptions = () => [
  { value: "user", label: "User Only" },
  { value: "host", label: "Host Only" },
  { value: "both", label: "Both User & Host" },
];

export const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    "Games": "success",
    "Payment": "warning",
    "Technical": "error",
    "General": "info",
    "Account": "primary",
    "Rules": "purple",
    "Prizes": "pink"
  };
  return colors[category] || "primary";
};