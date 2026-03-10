// services/sliderApi.ts
import { API_CONFIG } from '../../../config/api';

export interface Slider {
  id: number;
  title?: string;
  description?: string;
  image: string;
  image_url: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SliderResponse {
  status: boolean;
  message: string;
  data: Slider[];
  count?: number;
}

export interface SingleSliderResponse {
  status: boolean;
  message: string;
  data: Slider;
}

export const sliderApi = {
  // Get all sliders
  async getAllSliders(token: string): Promise<Slider[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/sliders`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch sliders: ${response.statusText}`);
    }

    const data: SliderResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch sliders');
    }

    return data.data;
  },

  // Get slider by ID
  async getSliderById(token: string, sliderId: number): Promise<Slider> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/sliders/${sliderId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch slider: ${response.statusText}`);
    }

    const data: SingleSliderResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch slider');
    }

    return data.data;
  },

  // Create slider - FIXED VERSION
  // In sliderApi.ts - Update createSlider function
async createSlider(token: string, formData: FormData): Promise<Slider> {
  console.log('Creating slider with form data...');
  
  // Debug: Log FormData contents
  for (const pair of formData.entries()) {
    console.log(pair[0], typeof pair[1], pair[1]);
  }

  const response = await fetch(`${API_CONFIG.BASE_URL}/admin/sliders`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
    body: formData,
  });

  const responseText = await response.text();
  console.log('Raw API response:', responseText);

  let data;
  try {
    data = JSON.parse(responseText);
  } catch (e) {
    console.error('Failed to parse response as JSON:', e);
    throw new Error('Invalid response from server');
  }

  if (!response.ok) {
    console.error('API Error Response:', data);
    
    if (data.errors) {
      const validationErrors = Object.entries(data.errors)
        .map(([field, messages]) => `${field}: ${(messages as string[]).join(', ')}`)
        .join('\n');
      throw new Error(`Validation failed:\n${validationErrors}`);
    }
    
    throw new Error(data.message || `Failed to create slider: ${response.statusText}`);
  }

  if (!data.status) {
    throw new Error(data.message || 'Failed to create slider');
  }

  return data.data;
},

  // Update slider status
  async updateSliderStatus(token: string, sliderId: number, isActive: boolean): Promise<Slider> {
    // Convert boolean to correct format for backend
    const payload = { 
      is_active: isActive // Send as boolean
    };
    
    console.log('Updating slider status:', payload);

    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/sliders/${sliderId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    console.log('Raw update response:', responseText);

    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.error('Failed to parse response as JSON:', e);
      throw new Error('Invalid response from server');
    }

    if (!response.ok) {
      console.error('API Error Response:', data);
      
      if (data.errors) {
        const validationErrors = Object.entries(data.errors)
          .map(([field, messages]) => `${field}: ${(messages as string[]).join(', ')}`)
          .join('\n');
        throw new Error(`Validation failed:\n${validationErrors}`);
      }
      
      throw new Error(data.message || `Failed to update slider: ${response.statusText}`);
    }

    if (!data.status) {
      throw new Error(data.message || 'Failed to update slider');
    }

    return data.data;
  },

  // Delete slider
  async deleteSlider(token: string, sliderId: number): Promise<{ status: boolean; message: string }> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/sliders/${sliderId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete slider: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to delete slider');
    }

    return data;
  },
};