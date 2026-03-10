// services/WebSocketService.ts
import Pusher from 'pusher-js';

// Define types for callbacks and event data
interface NumberCalledData {
  number: number;
  sequence?: number;
  total_called?: number;
  remaining?: number;
  called_at?: string;
  call_type?: string;
  caller_id?: number;
  caller_name?: string;
  call_history?: CallHistoryItem[];
  [key: string]: any;
}

interface CallHistoryItem {
  number: number;
  sequence: number;
  called_at: string;
  call_type: string;
  caller_name: string;
}

interface StatusUpdatedData {
  is_running: boolean;
  is_paused: boolean;
  interval?: number;
  remaining?: number;
  last_number?: number;
  next_call_in_seconds?: number;
  [key: string]: any;
}

interface ClaimSubmittedData {
  id: number;
  user_id: number;
  user_name: string;
  username: string;
  ticket_id: number;
  ticket_number: number;
  pattern_name: string;
  reward_name: string;
  winning_amount: string;
  claim_status: string;
  claimed_at: string;
  [key: string]: any;
}

interface ClaimApprovedData {
  id: number;
  user_id: number;
  claim_status: string;
  approved_at: string;
  host_response?: string;
  [key: string]: any;
}

interface ClaimRejectedData {
  id: number;
  user_id: number;
  claim_status: string;
  rejected_at: string;
  host_response?: string;
  [key: string]: any;
}

interface ClaimUpdatedData {
  id: number;
  user_id: number;
  claim_status: string;
  [key: string]: any;
}

interface WinnerCreatedData {
  id: number;
  user_id: number;
  user_name: string;
  username: string;
  ticket_id: number;
  ticket_number: number;
  pattern_name: string;
  reward_name: string;
  winning_amount: string;
  approved_at: string;
  [key: string]: any;
}

// Chat event types
interface ChatMessageData {
  id: number;
  type: "system" | "chat";
  message: string;
  message_type: "system" | "text" | "image" | "media" | "audio" | "file";
  timestamp: string;
  created_at: string;
  metadata?: {
    user_id?: number;
    user_type?: string;
    action?: string;
    player_id?: string;
    player_name?: string;
  };
  sender?: {
    id: number;
    type: string;
    name: string;
  };
  is_muted: boolean;
  attachment?: {
    url: string;
    name: string;
    type: string;
    size: number;
    formatted_size: string;
    mime_type: string;
    is_image: boolean;
    is_audio: boolean;
    is_video: boolean;
  };
}

interface ChatParticipantData {
  id: number;
  type: string;
  name: string;
  is_online: boolean;
  last_seen: string;
  is_host: boolean;
  is_admin: boolean;
  is_muted?: boolean;
}

interface ChatJoinedData {
  user_id: number;
  user_type: string;
  user_name: string;
  participant_count: number;
  is_admin: boolean;
}

interface ChatLeftData {
  user_id: number;
  user_type: string;
  user_name: string;
  participant_count: number;
}

interface ChatMutedData {
  user_id: number;
  user_name: string;
  muted_by: number;
  muted_by_name: string;
  expires_at: string;
  reason: string;
  duration_minutes: number;
  remaining_time?: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    formatted: string;
  };
}

interface ChatUnmutedData {
  user_id: number;
  user_name: string;
  unmuted_by: number;
  unmuted_by_name: string;
}

// Update GameCallbacks interface
interface GameCallbacks {
  onNumberCalled?: (data: NumberCalledData) => void;
  onStatusUpdated?: (data: StatusUpdatedData) => void;
  onClaimSubmitted?: (data: ClaimSubmittedData) => void;
  onClaimApproved?: (data: ClaimApprovedData) => void;
  onClaimRejected?: (data: ClaimRejectedData) => void;
  onClaimUpdated?: (data: ClaimUpdatedData) => void;
  onWinnerCreated?: (data: WinnerCreatedData) => void;
  onChatMessage?: (data: ChatMessageData) => void;
  onChatParticipantJoined?: (data: ChatJoinedData) => void;
  onChatParticipantLeft?: (data: ChatLeftData) => void;
  onChatParticipantUpdated?: (data: ChatParticipantData) => void;
  onChatMuted?: (data: ChatMutedData) => void;
  onChatUnmuted?: (data: ChatUnmutedData) => void;
  onChatParticipantsList?: (data: { participants: ChatParticipantData[], total: number }) => void;
}

type ListenerEvent = 'connection' | 'error' | 'numberCalled' | 'statusUpdated' | 
                     'claimSubmitted' | 'claimApproved' | 'claimRejected' | 'claimUpdated' |
                     'winnerCreated' | 'chatMessage' | 'chatParticipantJoined' | 
                     'chatParticipantLeft' | 'chatParticipantUpdated' | 'chatMuted' | 
                     'chatUnmuted' | 'chatParticipantsList';

type ListenerCallback = (data: any) => void;

interface Channels {
  [key: string]: any; // Pusher channel
}

interface Listeners {
  [key: string]: ListenerCallback[];
}

// Event buffer to store missed events during disconnection
interface BufferedEvent {
  event: ListenerEvent;
  data: any;
  timestamp: number;
  channel: string;
}

class WebSocketService {
  private pusher: any | null;
  private channels: Channels;
  private listeners: Listeners;
  private connected: boolean;
  private authEndpoint: string;
  private appKey: string;
  private cluster: string;
  private heartbeatInterval: NodeJS.Timeout | null;
  private reconnectAttempts: number;
  private maxReconnectAttempts: number;
  private lastActivityTime: number;
  private getToken: (() => string | null) | null;
  
  // New: Event buffering for missed events
  private eventBuffer: BufferedEvent[];
  private maxBufferSize: number;
  private lastSequenceNumber: Map<string, number>; // Track last sequence per channel
  private isReconnecting: boolean;

  constructor() {
    this.pusher = null;
    this.channels = {};
    this.listeners = {
      connection: [],
      error: [],
      numberCalled: [],
      statusUpdated: [],
      claimSubmitted: [],
      claimApproved: [],
      claimRejected: [],
      claimUpdated: [],
      winnerCreated: [],
      chatMessage: [],
      chatParticipantJoined: [],
      chatParticipantLeft: [],
      chatParticipantUpdated: [],
      chatMuted: [],
      chatUnmuted: [],
      chatParticipantsList: []
    };
    this.connected = false;
    this.appKey = '9c1d16690beded57332a';
    this.cluster = 'ap2';
    this.authEndpoint = 'https://tambolatime.co.in/public/api/pusher/auth';
    this.heartbeatInterval = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10; // Increased max attempts
    this.lastActivityTime = Date.now();
    this.getToken = null;
    
    // Initialize buffering
    this.eventBuffer = [];
    this.maxBufferSize = 100; // Store up to 100 events
    this.lastSequenceNumber = new Map();
    this.isReconnecting = false;
  }

  /**
   * Set the token getter function from AuthContext
   */
  setTokenGetter(tokenGetter: () => string | null): void {
    this.getToken = tokenGetter;
    console.log('✅ Token getter set in WebSocketService');
  }

  /**
   * Set custom auth endpoint
   */
  setAuthEndpoint(endpoint: string): void {
    this.authEndpoint = endpoint;
  }

  /**
   * Get auth headers with current token from AuthContext
   */
  private getAuthHeaders(): Record<string, string> {
    const token = this.getToken ? this.getToken() : null;
    
    if (!token) {
      console.warn('⚠️ No auth token available for WebSocket authentication');
    }
    
    return {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    };
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    this.heartbeatInterval = setInterval(() => {
      if (this.pusher && this.connected) {
        const timeSinceLastActivity = Date.now() - this.lastActivityTime;
        
        // If no activity for 20 seconds, send a ping
        if (timeSinceLastActivity > 20000) {
          this.sendPing();
        }
      }
    }, 10000); // Check every 10 seconds
  }

  /**
   * Send ping to keep connection alive
   */
  private sendPing(): void {
    try {
      if (this.pusher && this.pusher.connection && this.pusher.connection.socket_id) {
        // Pusher automatically handles ping/pong, but we can manually check
        this.lastActivityTime = Date.now();
      } else {
        // Connection might be dead, attempt reconnect
        this.handleConnectionLoss();
      }
    } catch (error) {
      console.error('Error sending ping:', error);
      this.handleConnectionLoss();
    }
  }

  /**
   * Handle connection loss
   */
  private handleConnectionLoss(): void {
    if (!this.isReconnecting && this.connected) {
      console.log('🔌 Connection loss detected, initiating reconnect...');
      this.isReconnecting = true;
      this.reconnect();
    }
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * Update last activity time
   */
  private updateActivityTime(): void {
    this.lastActivityTime = Date.now();
  }

  /**
   * Buffer an event that was missed during disconnection
   */
  private bufferEvent(event: ListenerEvent, data: any, channel: string): void {
    // Extract sequence if available
    let sequence = data.sequence || data.total_called || null;
    
    // Check if we already have this event in buffer
    const exists = this.eventBuffer.some(
      e => e.event === event && 
           e.data.number === data.number && 
           e.data.sequence === sequence
    );
    
    if (!exists) {
      this.eventBuffer.push({
        event,
        data,
        timestamp: Date.now(),
        channel
      });
      
      // Keep buffer size manageable
      if (this.eventBuffer.length > this.maxBufferSize) {
        this.eventBuffer.shift(); // Remove oldest
      }
      
      console.log(`📦 Buffered event: ${event} for channel ${channel}`, data);
    }
  }

  /**
   * Process buffered events after reconnection
   */
  private async processBufferedEvents(): Promise<void> {
    if (this.eventBuffer.length === 0) return;
    
    console.log(`🔄 Processing ${this.eventBuffer.length} buffered events...`);
    
    // Sort by timestamp (oldest first)
    const sortedEvents = [...this.eventBuffer].sort((a, b) => a.timestamp - b.timestamp);
    
    // Clear buffer
    this.eventBuffer = [];
    
    // Process each event
    for (const buffered of sortedEvents) {
      // Check if we're still connected
      if (!this.connected) {
        // If disconnected again, re-buffer remaining events
        this.eventBuffer = [...sortedEvents.slice(sortedEvents.indexOf(buffered)), ...this.eventBuffer];
        console.log(`⚠️ Disconnected while processing, ${this.eventBuffer.length} events re-buffered`);
        break;
      }
      
      // Trigger the event
      this.triggerListeners(buffered.event, buffered.data);
      
      // Small delay to prevent overwhelming the UI
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    console.log(`✅ Processed buffered events, buffer now empty`);
  }

  /**
   * Fetch missed numbers from API after reconnection
   */
  private async fetchMissedNumbers(gameId: string): Promise<void> {
    try {
      const token = this.getToken ? this.getToken() : null;
      if (!token) return;
      
      console.log(`🔄 Fetching missed numbers for game ${gameId}...`);
      
      // Fetch current called numbers from API
      const response = await fetch(
        `https://tambolatime.co.in/public/api/admin/games/${gameId}/called-numbers`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && data.data) {
        // Get the last sequence we have
        const lastSequence = this.lastSequenceNumber.get(`game.${gameId}`) || 0;
        
        // If we have call history, process any missed numbers
        if (data.data.call_history && Array.isArray(data.data.call_history)) {
          const missedCalls = data.data.call_history
            .filter((item: CallHistoryItem) => item.sequence > lastSequence)
            .sort((a: CallHistoryItem, b: CallHistoryItem) => a.sequence - b.sequence);
          
          if (missedCalls.length > 0) {
            console.log(`📞 Found ${missedCalls.length} missed numbers to process`);
            
            // Process each missed call
            for (const call of missedCalls) {
              this.triggerListeners('numberCalled', {
                number: call.number,
                sequence: call.sequence,
                called_at: call.called_at,
                call_type: call.call_type,
                caller_name: call.caller_name
              });
              
              // Update last sequence
              this.lastSequenceNumber.set(`game.${gameId}`, call.sequence);
              
              // Small delay
              await new Promise(resolve => setTimeout(resolve, 100));
            }
          }
        }
        
        // Also update with current number
        if (data.data.last_called) {
          this.triggerListeners('statusUpdated', {
            last_number: data.data.last_called,
            called_count: data.data.called_count,
            remaining_count: data.data.remaining_count
          });
        }
      }
      
      console.log(`✅ Missed numbers fetch complete`);
    } catch (error) {
      console.error('Error fetching missed numbers:', error);
    }
  }

  /**
   * Initialize Pusher connection
   */
  initialize(): any | null {
    if (this.pusher) {
      return this.pusher;
    }

    if (import.meta.env.DEV) {
      Pusher.logToConsole = true;
    }

    const authHeaders = this.getAuthHeaders();

    this.pusher = new Pusher(this.appKey, {
      cluster: this.cluster,
      forceTLS: true,
      enabledTransports: ['ws', 'wss'],
      wsHost: undefined,
      wsPort: undefined,
      wssPort: undefined,
      activityTimeout: 30000, // 30 seconds
      pongTimeout: 10000, // 10 seconds
      unavailableTimeout: 5000, // 5 seconds
      authEndpoint: this.authEndpoint,
      auth: {
        headers: authHeaders
      }
    });

    // Bind connection events
    this.pusher.connection.bind('connected', () => {
      console.log('✅ WebSocket connected');
      this.connected = true;
      this.reconnectAttempts = 0;
      this.isReconnecting = false;
      this.updateActivityTime();
      this.startHeartbeat();
      this.triggerListeners('connection', { 
        status: 'connected',
        socket_id: this.pusher?.connection.socket_id 
      });
      
      // Process buffered events after connection
      setTimeout(() => {
        this.processBufferedEvents();
      }, 1000);
    });

    this.pusher.connection.bind('disconnected', () => {
      console.log('❌ WebSocket disconnected');
      this.connected = false;
      this.stopHeartbeat();
      this.triggerListeners('connection', { status: 'disconnected' });
      
      // Attempt reconnect with exponential backoff
      if (this.reconnectAttempts < this.maxReconnectAttempts && !this.isReconnecting) {
        this.isReconnecting = true;
        const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
        console.log(`🔄 Attempting reconnect in ${delay}ms (attempt ${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);
        
        setTimeout(() => {
          if (!this.connected) {
            this.reconnectAttempts++;
            this.reconnect();
          }
        }, delay);
      }
    });

    this.pusher.connection.bind('error', (error: any) => {
      console.error('WebSocket error:', error);
      
      if (error.error && error.error.data && error.error.data.code === 4009) {
        // Connection timeout, attempt reconnect
        this.triggerListeners('error', { 
          error, 
          message: 'Connection timeout - auto-reconnect in progress',
          code: 4009
        });
        
        if (!this.isReconnecting) {
          this.isReconnecting = true;
          setTimeout(() => this.reconnect(), 1000);
        }
      } else {
        this.triggerListeners('error', { 
          error, 
          message: error.message || 'Unknown error',
          code: error.code
        });
      }
    });

    this.pusher.connection.bind('state_change', (states: { previous: string; current: string }) => {
      console.log(`WebSocket state change: ${states.previous} -> ${states.current}`);
      this.updateActivityTime();
      
      if (states.current === 'connected') {
        this.connected = true;
        this.isReconnecting = false;
        this.startHeartbeat();
      } else if (states.current === 'disconnected') {
        this.connected = false;
        this.stopHeartbeat();
      }
    });

    this.pusher.connection.bind('message', () => {
      this.updateActivityTime();
    });

    return this.pusher;
  }

  /**
   * Subscribe to a game channel with all callbacks
   */
  subscribeToGame(gameId: string | number, callbacks: GameCallbacks = {}): any | null {
    if (!this.pusher) {
      this.initialize();
    }

    const channelName = `game.${gameId}`;
    
    if (this.channels[channelName]) {
      return this.channels[channelName];
    }

    const channel = this.pusher.subscribe(channelName);
    this.channels[channelName] = channel;

    channel.bind('pusher:subscription_succeeded', () => {
      this.updateActivityTime();
      console.log(`✅ Subscribed to channel: ${channelName}`);
      this.triggerListeners('connection', { 
        status: 'subscribed',
        channel: channelName 
      });
      
      // Fetch missed numbers after subscription
      setTimeout(() => {
        this.fetchMissedNumbers(gameId.toString());
      }, 2000);
    });

    channel.bind('pusher:subscription_error', (error: any) => {
      console.error(`Failed to subscribe to channel: ${channelName}`, error);
      this.triggerListeners('error', {
        error,
        message: `Failed to subscribe to channel: ${channelName}`,
        channel: channelName
      });
    });

    // Bind to number called events
    channel.bind('number.called', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      // Update last sequence for this channel
      if (eventData.sequence) {
        this.lastSequenceNumber.set(channelName, eventData.sequence);
      }
      
      if (this.connected) {
        if (callbacks.onNumberCalled) {
          callbacks.onNumberCalled(eventData);
        }
        this.triggerListeners('numberCalled', eventData);
      } else {
        // Buffer event if disconnected
        this.bufferEvent('numberCalled', eventData, channelName);
      }
    });

    // Bind to status updates
    channel.bind('calling.status.updated', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onStatusUpdated) {
          callbacks.onStatusUpdated(eventData);
        }
        this.triggerListeners('statusUpdated', eventData);
      } else {
        this.bufferEvent('statusUpdated', eventData, channelName);
      }
    });

    // Bind to claim.submitted event
    channel.bind('claim.submitted', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onClaimSubmitted) {
          callbacks.onClaimSubmitted(eventData);
        }
        this.triggerListeners('claimSubmitted', eventData);
      } else {
        this.bufferEvent('claimSubmitted', eventData, channelName);
      }
    });

    // Bind to claim.approved event
    channel.bind('claim.approved', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onClaimApproved) {
          callbacks.onClaimApproved(eventData);
        }
        this.triggerListeners('claimApproved', eventData);
      } else {
        this.bufferEvent('claimApproved', eventData, channelName);
      }
    });

    // Bind to claim.rejected event
    channel.bind('claim.rejected', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onClaimRejected) {
          callbacks.onClaimRejected(eventData);
        }
        this.triggerListeners('claimRejected', eventData);
      } else {
        this.bufferEvent('claimRejected', eventData, channelName);
      }
    });

    // Bind to claim.updated event
    channel.bind('claim.updated', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onClaimUpdated) {
          callbacks.onClaimUpdated(eventData);
        }
        this.triggerListeners('claimUpdated', eventData);
      } else {
        this.bufferEvent('claimUpdated', eventData, channelName);
      }
    });

    // Bind to winner.created event
    channel.bind('winner.created', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onWinnerCreated) {
          callbacks.onWinnerCreated(eventData);
        }
        this.triggerListeners('winnerCreated', eventData);
      } else {
        this.bufferEvent('winnerCreated', eventData, channelName);
      }
    });

    // Bind to chat message events
    channel.bind('chat.message', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onChatMessage) {
          callbacks.onChatMessage(eventData);
        }
        this.triggerListeners('chatMessage', eventData);
      } else {
        this.bufferEvent('chatMessage', eventData, channelName);
      }
    });

    // Bind to participant joined events
    channel.bind('chat.participant.joined', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onChatParticipantJoined) {
          callbacks.onChatParticipantJoined(eventData);
        }
        this.triggerListeners('chatParticipantJoined', eventData);
      } else {
        this.bufferEvent('chatParticipantJoined', eventData, channelName);
      }
    });

    // Bind to participant left events
    channel.bind('chat.participant.left', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onChatParticipantLeft) {
          callbacks.onChatParticipantLeft(eventData);
        }
        this.triggerListeners('chatParticipantLeft', eventData);
      } else {
        this.bufferEvent('chatParticipantLeft', eventData, channelName);
      }
    });

    // Bind to participant updated events
    channel.bind('chat.participant.updated', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onChatParticipantUpdated) {
          callbacks.onChatParticipantUpdated(eventData);
        }
        this.triggerListeners('chatParticipantUpdated', eventData);
      } else {
        this.bufferEvent('chatParticipantUpdated', eventData, channelName);
      }
    });

    // Bind to user muted events
    channel.bind('chat.user.muted', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onChatMuted) {
          callbacks.onChatMuted(eventData);
        }
        this.triggerListeners('chatMuted', eventData);
      } else {
        this.bufferEvent('chatMuted', eventData, channelName);
      }
    });

    // Bind to user unmuted events
    channel.bind('chat.user.unmuted', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onChatUnmuted) {
          callbacks.onChatUnmuted(eventData);
        }
        this.triggerListeners('chatUnmuted', eventData);
      } else {
        this.bufferEvent('chatUnmuted', eventData, channelName);
      }
    });

    // Bind to participants list
    channel.bind('chat.participants.list', (data: any) => {
      const eventData = data.data || data;
      this.updateActivityTime();
      
      if (this.connected) {
        if (callbacks.onChatParticipantsList) {
          callbacks.onChatParticipantsList(eventData);
        }
        this.triggerListeners('chatParticipantsList', eventData);
      } else {
        this.bufferEvent('chatParticipantsList', eventData, channelName);
      }
    });

    return channel;
  }

  /**
   * Subscribe to chat events for a game
   */
  subscribeToChat(gameId: string | number, callbacks: GameCallbacks = {}): any | null {
    return this.subscribeToGame(gameId, callbacks);
  }

  /**
   * Unsubscribe from a game channel
   */
  unsubscribeFromGame(gameId: string | number): void {
    const channelName = `game.${gameId}`;
    
    if (this.channels[channelName] && this.pusher) {
      this.channels[channelName].unbind_all();
      this.pusher.unsubscribe(channelName);
      delete this.channels[channelName];
      this.lastSequenceNumber.delete(channelName);
    }
  }

  /**
   * Add event listener
   */
  addListener(event: ListenerEvent, callback: ListenerCallback): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  /**
   * Remove event listener
   */
  removeListener(event: ListenerEvent, callback: ListenerCallback): void {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners(event?: ListenerEvent): void {
    if (event) {
      this.listeners[event] = [];
    } else {
      this.listeners = {
        connection: [],
        error: [],
        numberCalled: [],
        statusUpdated: [],
        claimSubmitted: [],
        claimApproved: [],
        claimRejected: [],
        claimUpdated: [],
        winnerCreated: [],
        chatMessage: [],
        chatParticipantJoined: [],
        chatParticipantLeft: [],
        chatParticipantUpdated: [],
        chatMuted: [],
        chatUnmuted: [],
        chatParticipantsList: []
      };
    }
  }

  /**
   * Trigger listeners for an event
   */
  private triggerListeners(event: ListenerEvent, data: any): void {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} listener:`, error);
        }
      });
    }
  }

  /**
   * Update auth token (call this after login or token refresh)
   */
  updateAuthToken(): boolean {
    if (this.pusher) {
      try {
        const authHeaders = this.getAuthHeaders();
        if (this.pusher.config && this.pusher.config.auth) {
          this.pusher.config.auth.headers = authHeaders;
          return true;
        }
      } catch (error) {
        console.error('Failed to update auth token:', error);
        return false;
      }
    }
    return false;
  }

  /**
   * Reconnect with new auth token
   */
  reconnect(): void {
    console.log('🔄 Reconnecting WebSocket...');
    
    const currentChannels = { ...this.channels };
    const currentGameIds = Object.keys(currentChannels).map(ch => ch.replace('game.', ''));
    
    this.disconnect();
    
    setTimeout(() => {
      this.initialize();
      
      // Resubscribe to all channels
      currentGameIds.forEach(gameId => {
        setTimeout(() => {
          if (gameId) {
            console.log(`📡 Resubscribing to game ${gameId}`);
            this.subscribeToGame(gameId);
          }
        }, 500);
      });
      
      this.isReconnecting = false;
    }, 1000);
  }

  /**
   * Force a full refresh of game data
   */
  async refreshGameData(gameId: string): Promise<void> {
    console.log(`🔄 Force refreshing game data for ${gameId}...`);
    await this.fetchMissedNumbers(gameId);
  }

  /**
   * Disconnect Pusher
   */
  disconnect(): void {
    this.stopHeartbeat();
    
    Object.keys(this.channels).forEach(channelName => {
      if (this.pusher) {
        this.channels[channelName].unbind_all();
        this.pusher.unsubscribe(channelName);
      }
    });
    this.channels = {};

    if (this.pusher) {
      this.pusher.disconnect();
      this.pusher = null;
    }

    this.connected = false;
    this.reconnectAttempts = 0;
    this.isReconnecting = false;
  }

  /**
   * Check connection status
   */
  isConnected(): boolean {
    return this.connected && this.pusher !== null;
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): { 
    connected: boolean; 
    initialized: boolean;
    socketId: string | null;
    reconnectAttempts: number;
    isReconnecting: boolean;
    bufferedEvents: number;
  } {
    return {
      connected: this.connected,
      initialized: this.pusher !== null,
      socketId: this.pusher?.connection.socket_id || null,
      reconnectAttempts: this.reconnectAttempts,
      isReconnecting: this.isReconnecting,
      bufferedEvents: this.eventBuffer.length
    };
  }

  /**
   * Get all subscribed channels
   */
  getSubscribedChannels(): string[] {
    return Object.keys(this.channels);
  }

  /**
   * Check if subscribed to a specific game
   */
  isSubscribedToGame(gameId: string | number): boolean {
    const channelName = `game.${gameId}`;
    return !!this.channels[channelName];
  }
}

// Export as singleton instance
const webSocketService = new WebSocketService();
export default webSocketService;

// Also export the class for testing or custom instances
export { WebSocketService };