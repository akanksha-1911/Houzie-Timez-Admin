// // services/chatApi.ts
// import { API_CONFIG } from '../../../config/api';
// import { ChatParticipant, GetParticipantsResponse } from '../types/chatApi.types';

// // Chat message interface
// export interface ChatMessage {
//   id?: number;
//   type: 'system' | 'chat';
//   message: string;
//   timestamp: string;
//   sender?: {
//     id: number;
//     name: string;
//     type: 'host' | 'user';
//   };
//   metadata?: {
//     user_id?: number;
//     user_type?: string;
//     action?: string;
//     player_id?: string;
//     player_name?: string;
//   };
// }

// export interface ChatResponse {
//   success: boolean;
//   message: string;
//   data?: any;
// }

// export interface GetMessagesResponse {
//   success: boolean;
//   data: ChatMessage[];
//   message?: string;
// }

// export interface JoinLeaveResponse {
//   success: boolean;
//   message: string;
//   participant_count?: number;
// }

// class ChatApi {
//   private baseUrl: string;
//   private token: string | null;

//   constructor() {
//     this.baseUrl = API_CONFIG.BASE_URL;
//     this.token = null;
//   }

//   // Method to set token (call this after login)
//   setToken(token: string) {
//     this.token = token;
//   }

//   // Get token from localStorage as fallback
//   private getToken(): string | null {
//     if (this.token) {
//       return this.token;
//     }
//     return localStorage.getItem('authToken');
//   }

//   private async request<T>(
//     endpoint: string,
//     method: string = 'GET',
//     body?: any,
//     requiresAuth: boolean = true
//   ): Promise<T> {
//     const url = `${this.baseUrl}${endpoint}`;
//     const headers: HeadersInit = {
//       'Content-Type': 'application/json',
//     };

//     if (requiresAuth) {
//       const token = this.getToken();
//       if (token) {
//         headers['Authorization'] = `Bearer ${token}`;
//       }
//     }

//     const options: RequestInit = {
//       method,
//       headers,
//       credentials: 'include', // Include cookies if needed
//     };

//     if (body) {
//       options.body = JSON.stringify(body);
//     }

//     try {
//       const response = await fetch(url, options);
      
//       // Check if response is JSON
//       const contentType = response.headers.get('content-type');
//       let data;
      
//       if (contentType && contentType.includes('application/json')) {
//         data = await response.json();
//       } else {
//         const text = await response.text();
//         throw new Error(`Invalid response format: ${text.substring(0, 100)}`);
//       }

//       if (!response.ok) {
//         throw new Error(data.message || `HTTP error! status: ${response.status}`);
//       }

//       return data;
//     } catch (error) {
//       console.error(`API request failed (${method} ${endpoint}):`, error);
//       throw error;
//     }
//   }

//   // Join chat as admin/host
//   async joinChat(gameId: string): Promise<JoinLeaveResponse> {
//     try {
//       const response = await this.request<JoinLeaveResponse>(
//         `/games/${gameId}/chat/join`,
//         'POST',
//         {},
//         true
//       );
//       return response;
//     } catch (error: any) {
//       console.error('Error joining chat:', error);
//       return {
//         success: false,
//         message: error.message || 'Failed to join chat'
//       };
//     }
//   }

//   // Leave chat
//   async leaveChat(gameId: string): Promise<JoinLeaveResponse> {
//     try {
//       const response = await this.request<JoinLeaveResponse>(
//         `/games/${gameId}/chat/leave`,
//         'POST',
//         {},
//         true
//       );
//       return response;
//     } catch (error: any) {
//       console.error('Error leaving chat:', error);
//       return {
//         success: false,
//         message: error.message || 'Failed to leave chat'
//       };
//     }
//   }

//   // Get chat messages (admin endpoint)
//   async getMessages(gameId: string): Promise<GetMessagesResponse> {
//     try {
//       const response = await this.request<GetMessagesResponse>(
//         `/admin/games/${gameId}/chat/messages`,
//         'GET',
//         undefined,
//         true
//       );
//       return response;
//     } catch (error: any) {
//       console.error('Error fetching chat messages:', error);
//       return {
//         success: false,
//         message: error.message || 'Failed to fetch chat messages',
//         data: []
//       };
//     }
//   }

//   // Get chat participants
//   async getParticipants(gameId: string): Promise<GetParticipantsResponse> {
//     try {
//       const response = await this.request<GetParticipantsResponse>(
//         `/games/${gameId}/chat/participants`,
//         'GET',
//         undefined,
//         true
//       );
//       return response;
//     } catch (error: any) {
//       console.error('Error fetching participants:', error);
//       return {
//         success: false,
//         message: error.message || 'Failed to fetch participants',
//         data: [],
//         total_participants: 0
//       };
//     }
//   }

//   // Mute a participant
//   async muteParticipant(gameId: number, userId: number): Promise<ChatResponse> {
//     try {
//       const response = await this.request<ChatResponse>(
//         `/admin/games/${gameId}/chat/participants/${userId}/mute`,
//         'POST',
//         {},
//         true
//       );
//       return response;
//     } catch (error: any) {
//       console.error('Error muting participant:', error);
//       return {
//         success: false,
//         message: error.message || 'Failed to mute participant'
//       };
//     }
//   }

//   // Unmute a participant
//   async unmuteParticipant(gameId: number, userId: number): Promise<ChatResponse> {
//     try {
//       const response = await this.request<ChatResponse>(
//         `/admin/games/${gameId}/chat/participants/${userId}/unmute`,
//         'POST',
//         {},
//         true
//       );
//       return response;
//     } catch (error: any) {
//       console.error('Error unmuting participant:', error);
//       return {
//         success: false,
//         message: error.message || 'Failed to unmute participant'
//       };
//     }
//   }

//   // Send message (if admin needs to send, but your requirement says view-only)
//   async sendMessage(gameId: string, messageData: { message: string }): Promise<ChatResponse> {
//     try {
//       const response = await this.request<ChatResponse>(
//         `/games/${gameId}/chat/send`,
//         'POST',
//         messageData,
//         true
//       );
//       return response;
//     } catch (error: any) {
//       console.error('Error sending message:', error);
//       return {
//         success: false,
//         message: error.message || 'Failed to send message'
//       };
//     }
//   }

//   // Get chat status
//   async getChatStatus(gameId: string): Promise<ChatResponse> {
//     try {
//       const response = await this.request<ChatResponse>(
//         `/games/${gameId}/chat/status`,
//         'GET',
//         undefined,
//         true
//       );
//       return response;
//     } catch (error: any) {
//       console.error('Error getting chat status:', error);
//       return {
//         success: false,
//         message: error.message || 'Failed to get chat status'
//       };
//     }
//   }
// }

// // Create and export a singleton instance
// export const chatApi = new ChatApi();

// // Also export utility function to initialize with token from AuthContext
// export const initializeChatApi = (token: string) => {
//   chatApi.setToken(token);
// };

// // Hook to use chat API with auth token
// export const useChatApi = () => {
//   const getToken = () => {
//     const token = localStorage.getItem('authToken');
//     if (token) {
//       chatApi.setToken(token);
//     }
//     return chatApi;
//   };

//   return getToken();
// };