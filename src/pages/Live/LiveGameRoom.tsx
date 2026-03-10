import { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "react-router";
import { MessageCircle, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import GameHeader from "./components/GameHeader";
import NumberBoard from "./components/NumberBoard";
import GameControls from "./components/GameControls";
import LiveChat from "./components/LiveChat";
import ClaimsManagement from "./components/ClaimsManagement";
import WinnersPanel from "./components/WinnersPanel";
// import RewardsPanel from "./components/RewardsPanel";
import WebSocketService from '../Live/services/WebSocketService';
import { 
  gameAdminApi, 
  GameCallingStatus, 
  GameWinner,
  WinnersSummary,
  PatternDistribution,
  GameClaim,
  ClaimsSummary
} from "./services/gameApi";
import { Player, ChatMessage } from "./types/game.types";

// Skeleton Loader Components
const NumberBoardSkeleton = () => (
  <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 animate-pulse">
    <div className="text-center mb-4">
      <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mx-auto mb-2"></div>
      <div className="h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded mx-auto"></div>
    </div>
    <div className="grid grid-cols-10 gap-0.5">
      {[...Array(30)].map((_, i) => (
        <div key={i} className="aspect-square bg-gray-200 dark:bg-gray-700 rounded"></div>
      ))}
    </div>
  </div>
);

const GameControlsSkeleton = () => (
  <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 animate-pulse">
    <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
  </div>
);

const TabContentSkeleton = () => (
  <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 animate-pulse">
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
      ))}
    </div>
  </div>
);

// Add CallHistoryItem interface
interface CallHistoryItem {
  number: number;
  sequence: number;
  called_at: string;
  call_type: string;
  caller_name: string;
}

// Mock data types for other components (keep existing)
type GameStatus = "live" | "paused" | "completed";

interface AdminGame {
  id: string;
  title: string;
  gameCode: string;
  status: GameStatus;
  currentNumber: number | null;
  calledNumbers: number[];
  totalPlayers: number;
  activePlayers: number;
  startTime: string;
  poolAmount: number;
  duration: number;
  hostName: string;
}

// API Response Types for Chat
interface JoinChatResponse {
  success: boolean;
  message: string;
  data: {
    user_id: number;
    user_type: string;
    user_name: string;
    participant_count: number;
    is_admin: boolean;
  };
}

interface ChatParticipantsResponse {
  success: boolean;
  data: {
    participants: Array<{
      id: number;
      type: string;
      name: string;
      is_online: boolean;
      last_seen: string;
      is_host: boolean;
      is_admin: boolean;
    }>;
    total_participants: number;
    online_count: number;
    offline_count: number;
  };
}

interface ChatMessageResponse {
  success: boolean;
  data: Array<{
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
  }>;
}

interface LeaveChatResponse {
  success: boolean;
  message: string;
}

interface MutedUsersResponse {
  success: boolean;
  data: {
    muted_users: Array<{
      id: number;
      user_id: number;
      user_type: string;
      user_name: string;
      muted_by: number;
      muted_by_name: string;
      muted_at: string;
      expires_at: string;
      reason: string;
      remaining_time: {
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
        total_minutes: number;
        formatted: string;
      };
      is_active: boolean;
      duration_minutes: number;
    }>;
    total_muted: number;
    game_id: string;
    game_name: string | null;
  };
}

export default function LiveGameRoom() {
  const { gameId } = useParams();
  const { theme } = useTheme();
  const { token } = useAuth();
  
  const [game, setGame] = useState<AdminGame | null>(null);
  const [] = useState<Player[]>([]);
  const [claims, setClaims] = useState<GameClaim[]>([]);
  const [claimsSummary, setClaimsSummary] = useState<ClaimsSummary | null>(null);
  const [winners, setWinners] = useState<GameWinner[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  // const [rewards, setRewards] = useState<Reward[]>([]);
  const [activeTab, setActiveTab] = useState<"winners" | "rewards" | "claims">("winners");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Progressive loading states - Start with true but render immediately
  const [, setInitialLoadComplete] = useState(false);
  const [gameDataLoading, setGameDataLoading] = useState(true);
  const [winnersLoading, setWinnersLoading] = useState(true);
  const [claimsLoading, setClaimsLoading] = useState(true);
  
  const [gameCallingStatus, setGameCallingStatus] = useState<GameCallingStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChatJoined, setIsChatJoined] = useState(false);
  const [isJoiningChat, setIsJoiningChat] = useState(false);
  const [isLeavingChat, setIsLeavingChat] = useState(false);
  const chatPollingRef = useRef<number | null>(null);
  const [winnersSummary, setWinnersSummary] = useState<WinnersSummary | null>(null);
  const [patternDistribution, setPatternDistribution] = useState<PatternDistribution[]>([]);
  const [, setIsLoadingWinners] = useState(false);
  const [, setIsLoadingClaims] = useState(false);
  const [mutedUsers, setMutedUsers] = useState<Set<number>>(new Set());
  const [callHistory, setCallHistory] = useState<CallHistoryItem[]>([]);

  const [chatParticipants, setChatParticipants] = useState<Player[]>([]);
  const [isLoadingParticipants, setIsLoadingParticipants] = useState(false);

  // WebSocket states
  const [, setIsWebSocketConnected] = useState(false);
  const [, setWebSocketError] = useState<string | null>(null);
  
  // WebSocket initialization ref
  const webSocketInitializedRef = useRef(false);

  // API Base URL
  const API_BASE_URL = "https://tambolatime.co.in/public/api";

  const ensureAbsoluteUrl = (url: string): string => {
    if (url.startsWith('http')) {
      return url;
    }
    // All attachment URLs from your API example start with /storage/
    return `https://tambolatime.co.in/public${url}`;
  };

  // Transform API claim to local format
  const transformApiClaim = (apiClaim: any): GameClaim => {
    console.log('Transforming API claim:', apiClaim);
    
    return {
      id: apiClaim.id || 0,
      user_id: apiClaim.user_id || 0,
      user_name: apiClaim.user_name || apiClaim.username || 'Unknown User',
      username: apiClaim.username || apiClaim.user_name || '',
      user_email: apiClaim.user_email || '',
      user_mobile: apiClaim.user_mobile || '',
      ticket_id: apiClaim.ticket_id || 0,
      ticket_number: apiClaim.ticket_number || 0,
      game_pattern_id: apiClaim.game_pattern_id || 0,
      pattern_name: apiClaim.pattern_name || 'unknown_pattern',
      reward_name: apiClaim.reward_name || 'Unknown Reward',
      winning_amount: apiClaim.winning_amount ? apiClaim.winning_amount.toString() : '0',
      claim_status: apiClaim.claim_status || apiClaim.status || 'pending',
      claim_evidence: apiClaim.claim_evidence || null,
      host_response: apiClaim.host_response || null,
      claimed_at: apiClaim.claimed_at || new Date().toISOString(),
      approved_at: apiClaim.approved_at || null,
      rejected_at: apiClaim.rejected_at || null,
      approved_by: apiClaim.approved_by || null,
      created_at: apiClaim.created_at || apiClaim.claimed_at || new Date().toISOString(),
      status_badge: {
        label: (apiClaim.claim_status || apiClaim.status) === 'pending' ? 'Pending' : 
               (apiClaim.claim_status || apiClaim.status) === 'approved' ? 'Approved' : 'Rejected',
        color: (apiClaim.claim_status || apiClaim.status) === 'pending' ? 'warning' : 
               (apiClaim.claim_status || apiClaim.status) === 'approved' ? 'success' : 'danger',
        class: `badge bg-${(apiClaim.claim_status || apiClaim.status) === 'pending' ? 'warning' : 
                             (apiClaim.claim_status || apiClaim.status) === 'approved' ? 'success' : 'danger'}`
      }
    };
  };

  // Transform API winner to local format
  const transformApiWinner = (apiWinner: any): GameWinner => {
    return {
      id: apiWinner.id,
      user_id: apiWinner.user_id,
      user_name: apiWinner.user_name || apiWinner.username || '',
      username: apiWinner.username || apiWinner.user_name || '',
      user_email: apiWinner.user_email || '',
      user_mobile: apiWinner.user_mobile || '',
      profile_image: apiWinner.profile_image || null,
      ticket_id: apiWinner.ticket_id,
      ticket_number: apiWinner.ticket_number,
      game_pattern_id: apiWinner.game_pattern_id,
      pattern_name: apiWinner.pattern_name,
      reward_name: apiWinner.reward_name,
      winning_amount: apiWinner.winning_amount,
      host_response: apiWinner.host_response || '',
      approved_at: apiWinner.approved_at || new Date().toISOString(),
      approved_by: apiWinner.approved_by || null,
      days_ago: apiWinner.days_ago || 'Just now'
    };
  };

  // Fetch game winners (with loading state - for manual refresh)
  const fetchGameWinners = useCallback(async () => {
    if (!gameId || !token) return;

    try {
      setIsLoadingWinners(true);
      const winnersData = await gameAdminApi.getGameWinners(gameId, token);
      setWinners(winnersData.winners);
      setWinnersSummary(winnersData.summary);
      setPatternDistribution(winnersData.pattern_distribution);
    } catch (err) {
      console.error('Error fetching game winners:', err);
      // Fallback to mock winners
      const mockWinners: GameWinner[] = [
        {
          id: 2,
          user_id: 5,
          user_name: "Aayush",
          username: "aayush",
          user_email: "ayush@gmail.com",
          user_mobile: "7350337133",
          profile_image: null,
          ticket_id: 211,
          ticket_number: 1,
          game_pattern_id: 7,
          pattern_name: "early_five",
          reward_name: "Early Five Prize",
          winning_amount: "30.00",
          host_response: "claim verified",
          approved_at: "2026-01-05 12:57:37",
          approved_by: null,
          days_ago: "37 seconds ago"
        }
      ];
      setWinners(mockWinners);
    } finally {
      setIsLoadingWinners(false);
      setWinnersLoading(false);
    }
  }, [gameId, token]);

  // Fetch game claims (with loading state - for manual refresh)
  const fetchGameClaims = useCallback(async () => {
    if (!gameId || !token) return;

    try {
      setIsLoadingClaims(true);
      const claimsData = await gameAdminApi.getGameClaims(gameId, token);
      setClaims(claimsData.claims);
      setClaimsSummary(claimsData.summary);
    } catch (err) {
      console.error('Error fetching game claims:', err);
      const mockClaims: GameClaim[] = [
        {
          id: 3,
          user_id: 5,
          user_name: "Aayush",
          username: "aayush",
          user_email: "ayush@gmail.com",
          user_mobile: "7350337133",
          ticket_id: 212,
          ticket_number: 2,
          game_pattern_id: 7,
          pattern_name: "early_five",
          reward_name: "Early Five Prize",
          winning_amount: "30.00",
          claim_status: "pending",
          claim_evidence: null,
          host_response: null,
          claimed_at: "2026-01-05 12:56:57",
          approved_at: null,
          rejected_at: null,
          approved_by: null,
          created_at: "2026-01-05 12:56:57",
          status_badge: {
            label: "Pending",
            color: "warning",
            class: "badge bg-warning"
          }
        },
        {
          id: 2,
          user_id: 5,
          user_name: "Aayush",
          username: "aayush",
          user_email: "ayush@gmail.com",
          user_mobile: "7350337133",
          ticket_id: 211,
          ticket_number: 1,
          game_pattern_id: 7,
          pattern_name: "early_five",
          reward_name: "Early Five Prize",
          winning_amount: "30.00",
          claim_status: "approved",
          claim_evidence: null,
          host_response: "claim verified",
          claimed_at: "2026-01-05 12:56:35",
          approved_at: "2026-01-05 12:57:37",
          rejected_at: null,
          approved_by: null,
          created_at: "2026-01-05 12:56:35",
          status_badge: {
            label: "Approved",
            color: "success",
            class: "badge bg-success"
          }
        }
      ];
      setClaims(mockClaims);
    } finally {
      setIsLoadingClaims(false);
      setClaimsLoading(false);
    }
  }, [gameId, token]);

  // Setup WebSocket for real-time updates
  const setupWebSocket = useCallback(() => {
    if (!gameId || !token) return;

    console.log('🎯 Setting up WebSocket for real-time updates...');

    // Set token getter in WebSocketService
    WebSocketService.setTokenGetter(() => token);

    // Initialize WebSocket if not already initialized
    if (!webSocketInitializedRef.current) {
      WebSocketService.initialize();
      webSocketInitializedRef.current = true;
    }

    // Add connection listeners
    WebSocketService.addListener('connection', (data: any) => {
      console.log('🔌 WebSocket connection status:', data);
      if (data.status === 'connected') {
        setIsWebSocketConnected(true);
        setWebSocketError(null);
      } else if (data.status === 'disconnected') {
        setIsWebSocketConnected(false);
      }
    });

    WebSocketService.addListener('error', (data: any) => {
      console.error('❌ WebSocket error:', data);
      setWebSocketError(data.message || 'WebSocket connection error');
    });

    // Define number called handler with call history support
    const handleNumberCalled = (data: any) => {
      console.log('\n🎲 ===== NEW NUMBER CALLED VIA WEBSOCKET =====');
      console.log('Raw event data:', data);
      
      const number = data.number;
      
      if (!number) {
        console.error('❌ No number in event:', data);
        return;
      }
      
      console.log(`🔢 Number ${number} received at ${new Date().toLocaleTimeString()}`);
      console.log(`📊 Server data - Total called: ${data.total_called}, Remaining: ${data.remaining}`);
      
      setGame(prev => {
        if (!prev) return null;
        
        if (prev.calledNumbers.includes(number)) {
          console.log(`⚠️ Number ${number} already exists in called numbers`);
          return prev;
        }
        
        const newCalledNumbers = [...prev.calledNumbers, number].sort((a, b) => a - b);
        console.log(`📊 Called numbers: ${prev.calledNumbers.length} → ${newCalledNumbers.length}`);
        
        return {
          ...prev,
          currentNumber: number,
          calledNumbers: newCalledNumbers
        };
      });
      
      if (data.call_history && Array.isArray(data.call_history)) {
        console.log(`📜 Setting call history with ${data.call_history.length} items`);
        const sortedHistory = [...data.call_history].sort((a, b) => b.sequence - a.sequence);
        setCallHistory(sortedHistory);
      } else {
        setCallHistory(prev => {
          const exists = prev.some(item => item.number === number);
          if (exists) return prev;
          
          const newItem: CallHistoryItem = {
            number: number,
            sequence: data.sequence || data.total_called || prev.length + 1,
            called_at: data.called_at || new Date().toISOString(),
            call_type: data.call_type || 'auto',
            caller_name: data.caller_name || 'System'
          };
          
          const newHistory = [newItem, ...prev].sort((a, b) => b.sequence - a.sequence);
          console.log(`📜 History: ${prev.length} → ${newHistory.length}`);
          return newHistory;
        });
      }
      
      setGameCallingStatus(prev => {
        if (!prev) return prev;
        
        return {
          ...prev,
          numbers: {
            ...prev.numbers,
            last_called: number,
            called_count: data.total_called || (prev.numbers?.called_count || 0) + 1,
            remaining_count: data.remaining || (prev.numbers?.remaining_count || 90) - 1
          }
        };
      });
      
      console.log('🎲 ============================================\n');
    };

    // Define status updated handler
    const handleStatusUpdated = (data: any) => {
      console.log('\n📊 ===== STATUS UPDATE VIA WEBSOCKET =====');
      console.log('Status data:', data);
      
      setGameCallingStatus(prev => {
        if (!prev) return prev;
        
        return {
          ...prev,
          calling: {
            ...prev.calling,
            is_running: data.is_running !== undefined ? data.is_running : prev.calling.is_running,
            is_paused: data.is_paused !== undefined ? data.is_paused : prev.calling.is_paused,
            interval_seconds: data.interval || prev.calling.interval_seconds,
            next_call_in_seconds: data.next_call_in_seconds
          }
        };
      });
      
      if (data.last_number) {
        setGame(prev => {
          if (!prev) return null;
          return {
            ...prev,
            currentNumber: data.last_number
          };
        });
      }
      
      console.log('📊 ==============================\n');
    };

    // Define claim submitted handler
    const handleClaimSubmitted = (data: any) => {
      console.log('\n📝 ===== NEW CLAIM SUBMITTED VIA WEBSOCKET =====');
      console.log('Raw event data:', data);
      
      let claimData = data;
      
      if (data.data) {
        if (data.data.claim) {
          claimData = data.data.claim;
        } else {
          claimData = data.data;
        }
      } else if (data.claim) {
        claimData = data.claim;
      }
      
      console.log('Extracted claim data:', claimData);
      
      const newClaim = transformApiClaim(claimData);
      
      console.log('Transformed claim:', newClaim);
      
      setClaims(prevClaims => {
        const exists = prevClaims.some(claim => claim.id === newClaim.id);
        if (exists) {
          console.log(`Claim ${newClaim.id} already exists, updating...`);
          return prevClaims.map(claim => 
            claim.id === newClaim.id ? newClaim : claim
          );
        }
        
        console.log(`Adding new claim ${newClaim.id} from ${newClaim.user_name}`);
        return [newClaim, ...prevClaims];
      });

      if (claimsSummary) {
        setClaimsSummary(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            total_claims: prev.total_claims + 1,
            pending_claims: prev.pending_claims + 1
          };
        });
      }
      
      console.log('📝 ============================================\n');
    };

    // Define claim approved handler - UPDATED to also create winner
const handleClaimApproved = (data: any) => {
  console.log('\n✅ ===== CLAIM APPROVED VIA WEBSOCKET =====');
  console.log('Approved data:', data);
  
  let claimData = data;
  if (data.data) {
    if (data.data.claim) {
      claimData = data.data.claim;
    } else {
      claimData = data.data;
    }
  } else if (data.claim) {
    claimData = data.claim;
  }
  
  const claimId = claimData.id;
  
  if (claimId) {
    // Update claim status to approved
    setClaims(prevClaims => 
      prevClaims.map(claim => 
        claim.id === claimId 
          ? { 
              ...claim, 
              claim_status: 'approved',
              approved_at: claimData.approved_at || new Date().toISOString(),
              host_response: claimData.host_response || claim.host_response,
              status_badge: {
                label: 'Approved',
                color: 'success',
                class: 'badge bg-success'
              }
            } 
          : claim
      )
    );

    // Update summary stats
    if (claimsSummary) {
      setClaimsSummary(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          pending_claims: prev.pending_claims - 1,
          approved_claims: prev.approved_claims + 1
        };
      });
    }
    
    // Create a winner from the approved claim
    const newWinner: GameWinner = {
      id: claimData.id,
      user_id: claimData.user_id,
      user_name: claimData.user_name || claimData.username || '',
      username: claimData.username || claimData.user_name || '',
      user_email: claimData.user_email || '',
      user_mobile: claimData.user_mobile || '',
      profile_image: claimData.profile_image || null,
      ticket_id: claimData.ticket_id,
      ticket_number: claimData.ticket_number,
      game_pattern_id: claimData.game_pattern_id,
      pattern_name: claimData.pattern_name,
      reward_name: claimData.reward_name,
      winning_amount: claimData.winning_amount.toString(),
      host_response: claimData.host_response || '',
      approved_at: claimData.approved_at || new Date().toISOString(),
      approved_by: claimData.approved_by || null,
      days_ago: 'Just now'
    };
    
    // Add to winners list
    setWinners(prevWinners => {
      const exists = prevWinners.some(winner => winner.id === newWinner.id);
      if (exists) {
        console.log(`Winner ${newWinner.id} already exists, updating...`);
        return prevWinners.map(winner => 
          winner.id === newWinner.id ? newWinner : winner
        );
      }
      
      console.log(`Adding new winner ${newWinner.id} for ${newWinner.user_name}`);
      return [newWinner, ...prevWinners];
    });

    // Update pattern distribution
    if (claimData.pattern_name) {
      setPatternDistribution(prev => {
        const existingPattern = prev.find(p => p.pattern_name === claimData.pattern_name);
        if (existingPattern) {
          return prev.map(p => 
            p.pattern_name === claimData.pattern_name 
              ? { 
                  ...p, 
                  winner_count: p.winner_count + 1,
                  total_amount: (parseFloat(p.total_amount) + parseFloat(claimData.winning_amount)).toString()
                }
              : p
          );
        } else {
          return [
            ...prev,
            {
              pattern_id: claimData.game_pattern_id || 0,
              pattern_name: claimData.pattern_name,
              winner_count: 1,
              total_amount: claimData.winning_amount.toString(),
              average_amount: claimData.winning_amount.toString()
            }
          ];
        }
      });
    }

    // Update winners summary
    setWinnersSummary(prev => {
      if (!prev) {
        // Create initial summary if it doesn't exist
        return {
          total_winners: 1,
          total_winnings: claimData.winning_amount.toString(),
          average_winning: parseFloat(claimData.winning_amount),
          unique_winners: 1,
          pattern_count: 1,
          today_winners: 1,
          today_winnings: claimData.winning_amount.toString()
        };
      }
      
      return {
        ...prev,
        total_winners: prev.total_winners + 1,
        total_winnings: (parseFloat(prev.total_winnings) + parseFloat(claimData.winning_amount)).toString(),
        average_winning: (parseFloat(prev.total_winnings) + parseFloat(claimData.winning_amount)) / (prev.total_winners + 1),
        unique_winners: prev.unique_winners + 1,
        today_winners: prev.today_winners + 1,
        today_winnings: (parseFloat(prev.today_winnings) + parseFloat(claimData.winning_amount)).toString()
      };
    });
    
    console.log(`Claim #${claimId} approved and added to winners`);
  }
  
  console.log('✅ =======================================\n');
};

    // Define claim rejected handler
    const handleClaimRejected = (data: any) => {
      console.log('\n❌ ===== CLAIM REJECTED VIA WEBSOCKET =====');
      console.log('Rejected data:', data);
      
      let claimData = data;
      if (data.data) {
        if (data.data.claim) {
          claimData = data.data.claim;
        } else {
          claimData = data.data;
        }
      } else if (data.claim) {
        claimData = data.claim;
      }
      
      const claimId = claimData.id;
      
      if (claimId) {
        setClaims(prevClaims => 
          prevClaims.map(claim => 
            claim.id === claimId 
              ? { 
                  ...claim, 
                  claim_status: 'rejected',
                  rejected_at: claimData.rejected_at || new Date().toISOString(),
                  host_response: claimData.host_response || claim.host_response,
                  status_badge: {
                    label: 'Rejected',
                    color: 'danger',
                    class: 'badge bg-danger'
                  }
                } 
              : claim
          )
        );

        if (claimsSummary) {
          setClaimsSummary(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              pending_claims: prev.pending_claims - 1,
              rejected_claims: (prev.rejected_claims || 0) + 1
            };
          });
        }
        
        console.log(`Claim #${claimId} rejected`);
      }
      
      console.log('❌ =======================================\n');
    };

   
    // Define claim updated handler - UPDATED to handle winner creation
const handleClaimUpdated = (data: any) => {
  console.log('\n🔄 ===== CLAIM UPDATED VIA WEBSOCKET =====');
  console.log('Update data:', data);
  
  let claimData = data;
  if (data.data) {
    if (data.data.claim) {
      claimData = data.data.claim;
    } else {
      claimData = data.data;
    }
  } else if (data.claim) {
    claimData = data.claim;
  }
  
  const { id, claim_status, approved_at, rejected_at, host_response } = claimData;
  
  if (id) {
    if (claim_status === 'approved') {
      // Update claim status
      setClaims(prevClaims => 
        prevClaims.map(claim => 
          claim.id === id 
            ? { 
                ...claim, 
                claim_status: 'approved',
                approved_at: approved_at || new Date().toISOString(),
                host_response: host_response || claim.host_response,
                status_badge: {
                  label: 'Approved',
                  color: 'success',
                  class: 'badge bg-success'
                }
              } 
            : claim
        )
      );
      
      // Create a winner from the approved claim
      const newWinner: GameWinner = {
        id: claimData.id,
        user_id: claimData.user_id,
        user_name: claimData.user_name || claimData.username || '',
        username: claimData.username || claimData.user_name || '',
        user_email: claimData.user_email || '',
        user_mobile: claimData.user_mobile || '',
        profile_image: claimData.profile_image || null,
        ticket_id: claimData.ticket_id,
        ticket_number: claimData.ticket_number,
        game_pattern_id: claimData.game_pattern_id,
        pattern_name: claimData.pattern_name,
        reward_name: claimData.reward_name,
        winning_amount: claimData.winning_amount.toString(),
        host_response: host_response || '',
        approved_at: approved_at || new Date().toISOString(),
        approved_by: claimData.approved_by || null,
        days_ago: 'Just now'
      };
      
      setWinners(prevWinners => {
        const exists = prevWinners.some(winner => winner.id === newWinner.id);
        if (exists) return prevWinners;
        return [newWinner, ...prevWinners];
      });

      // Update pattern distribution
      if (claimData.pattern_name) {
        setPatternDistribution(prev => {
          const existingPattern = prev.find(p => p.pattern_name === claimData.pattern_name);
          if (existingPattern) {
            return prev.map(p => 
              p.pattern_name === claimData.pattern_name 
                ? { 
                    ...p, 
                    winner_count: p.winner_count + 1,
                    total_amount: (parseFloat(p.total_amount) + parseFloat(claimData.winning_amount)).toString()
                  }
                : p
            );
          } else {
            return [
              ...prev,
              {
                pattern_id: claimData.game_pattern_id || 0,
                pattern_name: claimData.pattern_name,
                winner_count: 1,
                total_amount: claimData.winning_amount.toString(),
                average_amount: claimData.winning_amount.toString()
              }
            ];
          }
        });
      }
      
    } else if (claim_status === 'rejected') {
      setClaims(prevClaims => 
        prevClaims.map(claim => 
          claim.id === id 
            ? { 
                ...claim, 
                claim_status: 'rejected',
                rejected_at: rejected_at || new Date().toISOString(),
                host_response: host_response || claim.host_response,
                status_badge: {
                  label: 'Rejected',
                  color: 'danger',
                  class: 'badge bg-danger'
                }
              } 
            : claim
        )
      );
    }
    
    console.log(`Claim #${id} updated to ${claim_status}`);
  }
  
  console.log('🔄 =======================================\n');
};

    // Define winner created handler
    const handleWinnerCreated = (data: any) => {
      console.log('\n🏆 ===== NEW WINNER CREATED VIA WEBSOCKET =====');
      console.log('Winner data:', data);
      
      let winnerData = data;
      if (data.data) {
        if (data.data.winner) {
          winnerData = data.data.winner;
        } else {
          winnerData = data.data;
        }
      } else if (data.winner) {
        winnerData = data.winner;
      }
      
      const newWinner = transformApiWinner(winnerData);
      
      setWinners(prevWinners => {
        const exists = prevWinners.some(winner => winner.id === newWinner.id);
        if (exists) {
          console.log(`Winner ${newWinner.id} already exists, updating...`);
          return prevWinners.map(winner => 
            winner.id === newWinner.id ? newWinner : winner
          );
        }
        
        console.log(`Adding new winner ${newWinner.id} for ${newWinner.user_name}`);
        return [newWinner, ...prevWinners];
      });

      if (winnerData.pattern_name) {
        setPatternDistribution(prev => {
          const existingPattern = prev.find(p => p.pattern_name === winnerData.pattern_name);
          if (existingPattern) {
            return prev.map(p => 
              p.pattern_name === winnerData.pattern_name 
                ? { 
                    ...p, 
                    winner_count: p.winner_count + 1,
                    total_amount: (parseFloat(p.total_amount) + parseFloat(winnerData.winning_amount)).toString()
                  }
                : p
            );
          } else {
            return [
              ...prev,
              {
                pattern_id: winnerData.game_pattern_id || 0,
                pattern_name: winnerData.pattern_name,
                winner_count: 1,
                total_amount: winnerData.winning_amount,
                average_amount: winnerData.winning_amount
              }
            ];
          }
        });
      }

      setWinnersSummary(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          total_winners: prev.total_winners + 1,
          total_winnings: (parseFloat(prev.total_winnings) + parseFloat(winnerData.winning_amount)).toString(),
          unique_winners: prev.unique_winners + 1,
          today_winners: prev.today_winners + 1,
          today_winnings: (parseFloat(prev.today_winnings) + parseFloat(winnerData.winning_amount)).toString()
        };
      });
      
      console.log('🏆 ==========================================\n');
    };

    // Add listeners
    WebSocketService.addListener('numberCalled', handleNumberCalled);
    WebSocketService.addListener('statusUpdated', handleStatusUpdated);
    WebSocketService.addListener('claimSubmitted', handleClaimSubmitted);
    WebSocketService.addListener('claimApproved', handleClaimApproved);
    WebSocketService.addListener('claimRejected', handleClaimRejected);
    WebSocketService.addListener('claimUpdated', handleClaimUpdated);
    WebSocketService.addListener('winnerCreated', handleWinnerCreated);

    // Subscribe to game channel with all callbacks
    console.log(`📡 Subscribing to game.${gameId}...`);
    WebSocketService.subscribeToGame(gameId, {
      onNumberCalled: handleNumberCalled,
      onStatusUpdated: handleStatusUpdated,
      onClaimSubmitted: handleClaimSubmitted,
      onClaimApproved: handleClaimApproved,
      onClaimRejected: handleClaimRejected,
      onClaimUpdated: handleClaimUpdated,
      onWinnerCreated: handleWinnerCreated
    });

    // Return cleanup function
    return () => {
      console.log(`🧹 Cleaning up WebSocket for game.${gameId}`);
      WebSocketService.removeListener('numberCalled', handleNumberCalled);
      WebSocketService.removeListener('statusUpdated', handleStatusUpdated);
      WebSocketService.removeListener('claimSubmitted', handleClaimSubmitted);
      WebSocketService.removeListener('claimApproved', handleClaimApproved);
      WebSocketService.removeListener('claimRejected', handleClaimRejected);
      WebSocketService.removeListener('claimUpdated', handleClaimUpdated);
      WebSocketService.removeListener('winnerCreated', handleWinnerCreated);
      WebSocketService.unsubscribeFromGame(gameId);
    };
  }, [gameId, token, claimsSummary, fetchGameWinners, winnersSummary]);

  // Function to join chat
  const joinChat = async (): Promise<boolean> => {
    if (!gameId || !token) return false;

    try {
      setIsJoiningChat(true);
      const response = await fetch(`${API_BASE_URL}/games/${gameId}/chat/join`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: JoinChatResponse = await response.json();
      
      if (data.success) {
        setIsChatJoined(true);
        console.log("Joined chat successfully:", data.message);
        return true;
      } else {
        throw new Error(data.message || "Failed to join chat");
      }
    } catch (err) {
      console.error("Error joining chat:", err);
      setError(err instanceof Error ? err.message : "Failed to join chat");
      return false;
    } finally {
      setIsJoiningChat(false);
    }
  };

  // Function to leave chat
  const leaveChat = async (): Promise<boolean> => {
    if (!gameId || !token) return false;

    try {
      setIsLeavingChat(true);
      const response = await fetch(`${API_BASE_URL}/games/${gameId}/chat/leave`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: LeaveChatResponse = await response.json();
      
      if (data.success) {
        setIsChatJoined(false);
        console.log("Left chat successfully:", data.message);
        return true;
      } else {
        throw new Error(data.message || "Failed to leave chat");
      }
    } catch (err) {
      console.error("Error leaving chat:", err);
      setError(err instanceof Error ? err.message : "Failed to leave chat");
      return false;
    } finally {
      setIsLeavingChat(false);
    }
  };

  // Function to fetch chat participants
  const fetchChatParticipants = async (): Promise<Player[]> => {
    if (!gameId || !token) return [];

    try {
      setIsLoadingParticipants(true);
      const response = await fetch(`${API_BASE_URL}/admin/games/${gameId}/chat/participants`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ChatParticipantsResponse = await response.json();
      
      if (data.success) {
        const participants: Player[] = data.data.participants.map(participant => ({
          id: participant.id.toString(),
          name: participant.name,
          avatar: "",
          tickets: 0,
          isOnline: participant.is_online,
          isMuted: mutedUsers.has(participant.id),
          joinedAt: new Date().toISOString(),
          lastActive: participant.last_seen,
          type: participant.is_admin ? 'admin' : 
                participant.is_host ? 'host' : 
                'user'
        }));
        
        setChatParticipants(participants);
        return participants;
      } else {
        throw new Error("Failed to fetch chat participants");
      }
    } catch (err) {
      console.error("Error fetching chat participants:", err);
      return [];
    } finally {
      setIsLoadingParticipants(false);
    }
  };

  // Function to fetch muted users
  const fetchMutedUsers = async (): Promise<void> => {
    if (!gameId || !token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/host/games/${gameId}/chat/muted-users`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: MutedUsersResponse = await response.json();
      
      if (data.success) {
        const mutedUserIds = new Set(
          data.data.muted_users
            .filter(user => user.is_active)
            .map(user => user.user_id)
        );
        setMutedUsers(mutedUserIds);
        
        setChatParticipants(prev => prev.map(participant => ({
          ...participant,
          isMuted: mutedUserIds.has(parseInt(participant.id))
        })));
      }
    } catch (err) {
      console.error("Error fetching muted users:", err);
    }
  };

  // Function to mute/unmute a player
  const handleMutePlayer = async (playerId: string): Promise<void> => {
    if (!gameId || !token) return;

    const userId = parseInt(playerId);
    const isCurrentlyMuted = mutedUsers.has(userId);
    
    try {
      const endpoint = isCurrentlyMuted 
        ? `${API_BASE_URL}/host/games/${gameId}/chat/unmute-user/${userId}`
        : `${API_BASE_URL}/host/games/${gameId}/chat/mute-user`;
      
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: isCurrentlyMuted ? undefined : JSON.stringify({
          user_id: userId,
          duration_minutes: 30,
          reason: "Violated chat rules"
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (isCurrentlyMuted) {
        mutedUsers.delete(userId);
      } else {
        mutedUsers.add(userId);
      }
      setMutedUsers(new Set(mutedUsers));
      
      setChatParticipants(prev => prev.map(p => 
        p.id === playerId ? { ...p, isMuted: !isCurrentlyMuted } : p
      ));
      
      console.log(isCurrentlyMuted ? "Unmuted user" : "Muted user");
      
    } catch (err) {
      console.error("Error muting/unmuting player:", err);
      setError(err instanceof Error ? err.message : "Failed to mute/unmute player");
    }
  };

  // Function to fetch chat messages
  const fetchChatMessages = async (): Promise<ChatMessage[]> => {
    if (!gameId || !token) return [];

    try {
      const response = await fetch(`${API_BASE_URL}/admin/games/${gameId}/chat/messages`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "Cache-Control": "no-cache, no-store, must-revalidate",
          "Pragma": "no-cache",
          "Expires": "0"
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ChatMessageResponse = await response.json();
      
      if (data.success) {
        const messages: ChatMessage[] = data.data.map(msg => {
          const isSystem = msg.type === "system";
          const playerName = isSystem 
            ? "System" 
            : msg.sender?.name || 
              (msg.metadata?.user_type === "admin" ? "Admin" : "user");
          
          const playerId = msg.sender?.id?.toString() || 
                          msg.metadata?.user_id?.toString() || 
                          "system";
          
          const messageHash = btoa(encodeURIComponent(`${msg.id}-${msg.timestamp}`));
          
          return {
            id: `msg-${messageHash}`,
            playerId,
            playerName,
            message: msg.message,
            timestamp: msg.created_at,
            type: isSystem ? "system" as const : "message" as const,
            attachment: msg.attachment ? {
              url: ensureAbsoluteUrl(msg.attachment.url),
              name: msg.attachment.name,
              type: msg.attachment.type,
              size: msg.attachment.size,
              formattedSize: msg.attachment.formatted_size,
              mimeType: msg.attachment.mime_type,
              isImage: msg.attachment.is_image,
              isVideo: msg.attachment.is_video,
              isAudio: msg.attachment.is_audio
            } : undefined
          };
        });
        
        return messages;
      } else {
        throw new Error("Failed to fetch chat messages");
      }
    } catch (err) {
      console.error("Error fetching chat messages:", err);
      return [];
    }
  };

  // Start chat polling with exponential backoff
  const startChatPolling = useCallback(() => {
    let retryCount = 0;
    const maxRetries = 5;
    const baseDelay = 2000;

    const poll = async () => {
      if (!isChatJoined || !isChatOpen || !gameId || !token) {
        return;
      }

      try {
        const messages = await fetchChatMessages();
        setChatMessages(messages);
        
        await Promise.all([
          fetchChatParticipants(),
          fetchMutedUsers()
        ]);
        
        retryCount = 0;
        
        if (chatPollingRef.current) {
          clearTimeout(chatPollingRef.current);
        }
        chatPollingRef.current = window.setTimeout(poll, baseDelay);
        
      } catch (err) {
        console.error("Error in chat polling:", err);
        retryCount++;
        
        if (retryCount <= maxRetries) {
          const delay = baseDelay * Math.pow(2, retryCount);
          console.log(`Retrying chat fetch in ${delay}ms (attempt ${retryCount}/${maxRetries})`);
          
          if (chatPollingRef.current) {
            clearTimeout(chatPollingRef.current);
          }
          chatPollingRef.current = window.setTimeout(poll, delay);
        } else {
          console.error("Max retries reached for chat polling");
          setError("Chat connection lost. Please refresh.");
          stopChatPolling();
        }
      }
    };

    poll();
  }, [isChatJoined, isChatOpen, gameId, token]);

  const stopChatPolling = useCallback(() => {
    if (chatPollingRef.current) {
      clearTimeout(chatPollingRef.current);
      chatPollingRef.current = null;
    }
  }, []);

  // Fetch full game data (initial load) - NOW WITH PROGRESSIVE LOADING
  const fetchFullGameData = useCallback(async () => {
    if (!gameId || !token) return;

    try {
      setGameDataLoading(true);
      setError(null);

      // Create a minimal game object immediately so UI renders
      setGame({
        id: gameId,
        title: "Loading Game...",
        gameCode: "LOADING",
        status: "live" as GameStatus,
        currentNumber: null,
        calledNumbers: [],
        totalPlayers: 0,
        activePlayers: 0,
        startTime: new Date().toISOString(),
        poolAmount: 0,
        duration: 0,
        hostName: "Loading..."
      });

      // Fetch data in parallel for speed
      const [callingStatus, calledNumbersData] = await Promise.all([
        gameAdminApi.getGameCallingStatus(gameId, token),
        gameAdminApi.getCalledNumbers(gameId, token)
      ]);

      setGameCallingStatus(callingStatus);

      setGame({
        id: gameId,
        title: callingStatus.game.name,
        gameCode: `GAME${callingStatus.game.id}`,
        status: callingStatus.game.status as GameStatus,
        currentNumber: calledNumbersData.last_called,
        calledNumbers: calledNumbersData.called_numbers,
        totalPlayers: 0,
        activePlayers: 0,
        startTime: new Date().toISOString(),
        poolAmount: 0,
        duration: 0,
        hostName: callingStatus.game.host_name
      });

    } catch (err) {
      console.error('Error fetching game data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load game data');
      
      // Still show something even on error
      setGame({
        id: gameId!,
        title: "Game Room",
        gameCode: "ERROR",
        status: "live" as GameStatus,
        currentNumber: null,
        calledNumbers: [],
        totalPlayers: 0,
        activePlayers: 0,
        startTime: new Date().toISOString(),
        poolAmount: 0,
        duration: 0,
        hostName: "Error loading"
      });
    } finally {
      setGameDataLoading(false);
      setInitialLoadComplete(true);
    }
  }, [gameId, token]);

  // Handle approve claim

  // Handle reject claim

  // Handle chat toggle
  const handleChatToggle = async () => {
    if (isChatOpen) {
      stopChatPolling();
      setIsChatOpen(false);
      
      if (isChatJoined) {
        await leaveChat();
      }
    } else {
      setIsChatOpen(true);
      
      const joined = await joinChat();
      if (joined) {
        const [messages] = await Promise.all([
          fetchChatMessages(),
          fetchChatParticipants()
        ]);
        
        setChatMessages(messages);
        await fetchMutedUsers();
        
        setTimeout(() => {
          if (isChatOpen && isChatJoined) {
            startChatPolling();
          }
        }, 1000);
      }
    }
  };



  const handleGameControl = (action: "pause" | "resume" | "stop") => {
    console.log(`Game control action: ${action}`);
    if (game) {
      setGame(prev => {
        if (!prev) return null;
        
        let newStatus: GameStatus;
        
        switch (action) {
          case "pause":
            newStatus = "paused";
            break;
          case "resume":
            newStatus = "live";
            break;
          case "stop":
            newStatus = "completed";
            break;
          default:
            newStatus = prev.status;
        }
        
        return { ...prev, status: newStatus };
      });
    }
  };

  // Setup WebSocket on mount
  useEffect(() => {
    if (!gameId || !token) return;

    const cleanup = setupWebSocket();

    return cleanup;
  }, [gameId, token, setupWebSocket]);

  // Initial data load - NOW WITH PROGRESSIVE LOADING
  useEffect(() => {
    // Immediately start loading all data in parallel
    const loadAllData = async () => {
      await Promise.all([
        fetchFullGameData(),
        fetchGameWinners(),
        fetchGameClaims()
      ]);
    };
    loadAllData();
  }, [fetchFullGameData, fetchGameWinners, fetchGameClaims]);

  // Visibility change detection for chat polling
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (chatPollingRef.current) {
          clearTimeout(chatPollingRef.current);
        }
      } else {
        if (isChatJoined && isChatOpen && !chatPollingRef.current) {
          startChatPolling();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isChatJoined, isChatOpen, startChatPolling]);

  // Start/Stop chat polling based on chat joined status
  useEffect(() => {
    if (isChatJoined && isChatOpen) {
      startChatPolling();
    } else {
      stopChatPolling();
    }
    
    return () => {
      stopChatPolling();
    };
  }, [isChatJoined, isChatOpen, startChatPolling, stopChatPolling]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (isChatJoined && gameId && token) {
        leaveChat();
      }
      
      stopChatPolling();
      
      WebSocketService.disconnect();
      webSocketInitializedRef.current = false;
    };
  }, [isChatJoined, gameId, token, stopChatPolling]);

  // Show error screen only if no game data at all
  if (error && !game) {
    return (
      <div className={`flex items-center justify-center h-screen ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-gray-900 to-gray-800' 
          : 'bg-gradient-to-br from-blue-50 to-indigo-100'
      }`}>
        <div className="text-center">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <p className={`text-lg font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>{error}</p>
          <button
            onClick={fetchFullGameData}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Always render the game room, even with skeleton loaders
  return (
    <div className={`min-h-screen flex flex-col ${
      theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      {/* Header */}
      <GameHeader 
        game={game || { 
          id: gameId!, 
          title: "Loading...", 
          gameCode: "LOADING", 
          status: "live", 
          currentNumber: null,
          calledNumbers: [],
          totalPlayers: 0,
          activePlayers: 0,
          startTime: new Date().toISOString(),
          poolAmount: 0,
          duration: 0,
          hostName: "Loading..."
        }} 
        onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40">
          <div className={`w-80 h-full p-6 transform transition-transform ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <div className="space-y-6">
              <WinnersPanel 
                winners={winners}
                patternDistribution={patternDistribution}
                isLoading={winnersLoading}
              />
              
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className={`absolute top-4 right-4 ${
                theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              ✕
            </button>
          </div>
        </div>
      )}
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 min-h-0">
        {/* Left Panel - Number Board & Controls */}
        <div className="lg:w-2/5 xl:w-1/3 flex flex-col gap-4">
          <div className="flex-shrink-0">
            {gameDataLoading ? (
              <NumberBoardSkeleton />
            ) : (
              <NumberBoard
                currentNumber={game?.currentNumber || null}
                calledNumbers={game?.calledNumbers || []}
                callHistory={callHistory}
                isAutoCall={gameCallingStatus?.calling?.mode === 'auto' || false}
                onCallNumber={undefined}
              />
            )}
          </div>
          <div className="flex-shrink-0">
            {gameDataLoading ? (
              <GameControlsSkeleton />
            ) : (
              <GameControls
                game={game!}
                onPause={() => handleGameControl("pause")}
                onResume={() => handleGameControl("resume")}
                onStop={() => handleGameControl("stop")}
                isAdminView={true}
              />
            )}
          </div>
        </div>

        {/* Center Panel - Tabs Content */}
        <div className="lg:w-3/5 xl:w-2/3 flex flex-col gap-4 min-h-0">
          {/* Desktop Tabs */}
          <div className="hidden lg:flex">
            <div className={`flex space-x-1 rounded-xl p-1 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            } border ${
              theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
            }`}>
              {[
                { id: "winners" as const, label: "Winners", count: winners.length },
                // { id: "rewards" as const, label: "Rewards", count: rewards.length },
                { id: "claims" as const, label: "Claims", count: claims.filter(c => c.claim_status === "pending").length }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    activeTab === tab.id
                      ? theme === 'dark'
                        ? 'bg-blue-600 text-white shadow'
                        : 'bg-blue-600 text-white shadow'
                      : theme === 'dark'
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`px-1.5 py-0.5 text-xs rounded-full ${
                      activeTab === tab.id
                        ? 'bg-white text-blue-600'
                        : theme === 'dark'
                        ? 'bg-gray-600 text-gray-300'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className={`flex-1 rounded-2xl border ${
            theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
          }  min-h-0 overflow-hidden`}>
            <div className="h-full overflow-y-auto">
              {activeTab === "winners" && (
                winnersLoading ? (
                  <TabContentSkeleton />
                ) : (
                  <WinnersPanel 
                    winners={winners}
                    summary={winnersSummary || undefined}
                    patternDistribution={patternDistribution}
                    isLoading={winnersLoading}
                  />
                )
              )}
              {/* {activeTab === "rewards" && (
                <RewardsPanel rewards={rewards} />
              )} */}
              {activeTab === "claims" && (
                claimsLoading ? (
                  <TabContentSkeleton />
                ) : (
                  <ClaimsManagement
                    claims={claims}
                    summary={claimsSummary || undefined}
                    isLoading={claimsLoading}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Chat Button with Status */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end">
        {(isJoiningChat || isLeavingChat) && (
          <div className={`mb-2 px-3 py-1.5 rounded-lg text-sm font-medium ${
            theme === 'dark' ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 border border-gray-200'
          }`}>
            {isJoiningChat ? "Joining chat..." : "Leaving chat..."}
          </div>
        )}
        
        <button
          onClick={handleChatToggle}
          disabled={isJoiningChat || isLeavingChat}
          className={`p-4 rounded-full transition-all hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed ${
            isChatOpen
              ? theme === 'dark' 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-red-600 hover:bg-red-700 text-white'
              : theme === 'dark' 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isChatOpen ? <X size={24} /> : <MessageCircle size={24} />}
          {isChatJoined && chatMessages.filter(m => m.type === "message").length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center">
              {chatMessages.filter(m => m.type === "message").length}
            </span>
          )}
        </button>
      </div>

      {/* Chat Modal */}
      {isChatOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-end pb-4 pr-4 lg:pb-8 lg:pr-8">
          {/* Backdrop Overlay */}
          <div 
            className="fixed inset-0 bg-black/30"
            onClick={() => setIsChatOpen(false)}
          />
          
          {/* Chat Container */}
          <div className={`relative rounded-xl w-full max-w-sm h-[500px] flex flex-col shadow-xl z-50 border ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white border-gray-200 shadow-lg'
          }`}>
            {/* Chat Header */}
            <div className={`px-3 py-2.5 border-b flex items-center justify-between ${
              theme === 'dark' 
                ? 'border-gray-700 bg-gray-800' 
                : 'border-gray-200 bg-white'
            }`}>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border border-white"></div>
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Game Chat</h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {chatParticipants.filter(p => p.isOnline).length} online
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className={`text-xs ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {chatParticipants.length} total
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {isJoiningChat || isLeavingChat ? (
                  <span className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' 
                      ? 'bg-yellow-900/30 text-yellow-400' 
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {isJoiningChat ? "Joining..." : "Leaving..."}
                  </span>
                ) : isChatJoined ? (
                  <span className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' 
                      ? 'bg-green-900/30 text-green-400' 
                      : 'bg-green-100 text-green-700'
                  }`}>
                    Joined
                  </span>
                ) : (
                  <span className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' 
                      ? 'bg-yellow-900/30 text-yellow-400' 
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    Disconnected
                  </span>
                )}
                <button
                  onClick={handleChatToggle}
                  className={`p-1.5 rounded-lg transition ${
                    theme === 'dark' 
                      ? 'hover:bg-gray-700 text-gray-400' 
                      : 'hover:bg-gray-100 text-gray-500'
                  }`}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Chat Content */}
            <div className="flex-1 overflow-hidden">
              <LiveChat
                messages={chatMessages}
                players={chatParticipants}
                onMutePlayer={handleMutePlayer}
                onLeaveChat={leaveChat}
                isChatJoined={isChatJoined}
                isLeavingChat={isLeavingChat}
                onRefreshParticipants={fetchChatParticipants}
                isLoadingParticipants={isLoadingParticipants}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}