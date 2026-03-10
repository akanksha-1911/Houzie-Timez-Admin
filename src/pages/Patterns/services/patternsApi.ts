// services/patternsApi.ts
import { API_CONFIG } from '../../../config/api';

export interface PatternPosition {
  row: number;
  position: number;
}

export interface PatternRules {
  type: string;
  row_number?: number;
  positions?: PatternPosition[];
  count?: number;
  required_numbers?: number;
  min?: number;
  max?: number;
  validation_code?: string;
}

export interface CreatePatternRequest {
  pattern_name: string;
  description: string;
  logic_type: string;
  rules: PatternRules;
  is_active: boolean;
}

export interface PatternLogic {
  description: string;
  logic_type: string;
  rules: PatternRules;
  validation_code: string;
  created_at: string;
}

export interface Pattern {
  id: number;
  pattern_name: string;
  description: string;
  pattern_logic: PatternLogic;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface PatternsResponse {
  status: boolean;
  message: string;
  data: {
    current_page: number;
    data: Pattern[];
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
  };
  logic_types: {
    [key: string]: string;
  };
}

export interface CreatePatternResponse {
  status: boolean;
  message: string;
  data: Pattern;
}

export interface CreateTemplateResponse {
  status: boolean;
  data: {
    logic_types: {
      [key: string]: string;
    };
    sample_patterns: {
      [key: string]: {
        description: string;
        logic_type: string;
        rules: PatternRules;
      };
    };
    position_examples: Array<{
      row: number;
      position: number;
      label: string;
    }>;
    ticket_structure: {
      rows: 3;
      positions_per_row: 5;
      total_numbers: 15;
      number_range: "1-90";
    };
  };
}



export interface SamplePattern {
  key: string;
  description: string;
  logic_type: string;
  rules: PatternRules;
}


export const patternsApi = {

  //get all patterns
  async getAllPatterns(token: string): Promise<PatternsResponse['data']> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/patterns`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch patterns: ${response.statusText}`);
    }

    const data: PatternsResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to fetch patterns');
    }

    return data.data;
  },

  //create pattern
  async createPattern(token: string, patternData: CreatePatternRequest): Promise<Pattern> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/patterns`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(patternData),
    });

    if (!response.ok) {
      let errorMessage = `Failed to create pattern: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        console.error('API Error Response:', errorData);
        
        if (errorData.message) {
          errorMessage = errorData.message;
        }
        if (errorData.errors) {
          const validationErrors = Object.values(errorData.errors).flat();
          errorMessage = `Validation failed: ${validationErrors.join(', ')}`;
        }
      } catch (e) {
        console.error('Error parsing error response:', e);
      }
      
      throw new Error(errorMessage);
    }

    const data: CreatePatternResponse = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to create pattern');
    }

    return data.data;
  },

  //get all logic types
  async getCreateTemplate(token: string): Promise<CreateTemplateResponse['data']> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/patterns/create-template`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch create template: ${response.statusText}`);
    }

    const data: CreateTemplateResponse = await response.json();
    
    if (!data.status) {
      throw new Error('Failed to fetch create template');
    }

    return data.data;
  },

  //delete pattern
  async deletePattern(token: string, patternId: number): Promise<{ status: boolean; message: string }> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/patterns/${patternId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete pattern: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to delete pattern');
    }

    return data;
  },

  //create bulk claim patterns
   async createBulkSamples(token: string): Promise<{ status: boolean; message: string; data: Pattern[] }> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/patterns/bulk-samples`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to create bulk samples: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to create bulk samples');
    }

    return data;
  },

  //update pattern
   async updatePattern(token: string, patternId: number, patternData: CreatePatternRequest): Promise<Pattern> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/patterns/${patternId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(patternData),
    });

    if (!response.ok) {
      let errorMessage = `Failed to update pattern: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        console.error('API Error Response:', errorData);
        
        if (errorData.message) {
          errorMessage = errorData.message;
        }
        if (errorData.errors) {
          const validationErrors = Object.values(errorData.errors).flat();
          errorMessage = `Validation failed: ${validationErrors.join(', ')}`;
        }
      } catch (e) {
        console.error('Error parsing error response:', e);
      }
      
      throw new Error(errorMessage);
    }

    const data = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to update pattern');
    }

    return data.data;
  },

  //update pattern status
   async togglePatternStatus(token: string, patternId: number, status: boolean): Promise<Pattern> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/patterns/${patternId}/toggle-status`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      let errorMessage = `Failed to toggle pattern status: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        console.error('API Error Response:', errorData);
        
        if (errorData.message) {
          errorMessage = errorData.message;
        }
        if (errorData.errors) {
          const validationErrors = Object.values(errorData.errors).flat();
          errorMessage = `Validation failed: ${validationErrors.join(', ')}`;
        }
      } catch (e) {
        console.error('Error parsing error response:', e);
      }
      
      throw new Error(errorMessage);
    }

    const data = await response.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to toggle pattern status');
    }

    return data.data;
  },
};