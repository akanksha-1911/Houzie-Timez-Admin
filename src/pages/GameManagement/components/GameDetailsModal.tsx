// components/GameDetailsModal.tsx
import { useState, useEffect } from "react";
import { X, Calendar, Users, Ticket, Award, X as XIcon, Play, TrendingUp, BarChart3, Copy, Share2, Edit, Clock, Info, Package, DollarSign, FileText, AlertCircle } from "lucide-react";
import Badge from "../../../components/ui/badge/Badge";
import ComponentCard from "../../../components/common/ComponentCard";

interface PatternReward {
  pattern_id: number;
  pattern_name?: string;
  reward_name: string;
  description: string;
  amount: number;
  reward_count: number;
  min_tickets_required: number;
  logic_type?: string;
  validation_code?: string;
  updated_at?: string;
  added_at?: string;
}

interface GameUser {
  user_id: number;
  user_name: string;
  username: string;
  email: string;
  mobile: string;
  total_requests: number;
  total_tickets_requested: string;
  approved_tickets: string;
  total_amount_approved: number;
  paid_amount: number;
  payment_status: string;
}

interface GameUsersResponse {
  success: boolean;
  game_id: string;
  game_name: string;
  game_date: string;
  ticket_type: string;
  host: string | null;
  summary: {
    total_users: number;
    total_approved_tickets: number;
    total_paid_amount: number;
    average_tickets_per_user: number;
  };
  users: GameUser[];
  message: string;
}

interface Game {
  id: number;
  user_id: number;
  game_name: string;
  game_code: string;
  game_date: string;
  game_start_time: string;
  ticket_request_end_date: string;
  ticket_request_end_time: string;
  message: string;
  limited_type_game: boolean;
  verified_phone_only: boolean;
  allow_late_claims: boolean;
  promote_brand: boolean;
  ticket_type: "paid" | "free";
  reward_type: "fixed" | "percentage";
  ticket_cost: string;
  max_players: number;
  max_tickets: number;
  max_winners: number;
  rewards: any[] | null;
  selected_patterns: number[] | null;
  pattern_rewards: PatternReward[] | null;
  allow_sharing_claims: boolean;
  set_reward_limit: boolean;
  is_active: boolean;
  status: "scheduled" | "live" | "completed" | "cancelled" | "paused" | "draft";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface GameStats {
  total_tickets_generated: number;
  total_tickets_allocated: number;
  total_tickets_available: number;
  allocation_percentage: number;
  
  stats?: {
    tickets: {
      total_generated: number;
      total_allocated: number;
      total_available: number;
      allocation_percentage: number;
    };
    requests: {
      total_requests: number;
      total_tickets_requested: string;
      approved_tickets: string;
      pending_tickets: string;
      rejected_tickets: string;
      cancelled_tickets: string;
    };
    revenue: {
      total_amount_requested: number;
      total_amount_approved: number;
      total_amount_paid: number;
    };
    payment_status: Array<{
      status: string;
      request_count: number;
      tickets_count: string;
      total_amount: number;
    }>;
    status_counts: Array<{
      status: string;
      request_count: number;
      ticket_count: string;
    }>;
  };
  
  total_requests?: number;
  total_tickets_requested?: string;
  approved_tickets?: string;
  pending_tickets?: string;
  total_amount_paid?: number;
  payment_status?: Array<{
    status: string;
    request_count: number;
    tickets_count: string;
    total_amount: number;
  }>;
}

interface GameDetailsModalProps {
  game: Game;
  isOpen: boolean;
  onClose: () => void;
  gameStats?: GameStats;
  gameUsers?: GameUsersResponse | null;
  onCopyGameCode?: (code: string) => void;
  onShareGame?: (game: Game) => void;
  onEditGame?: (game: Game) => void;
  onDownloadTickets?: (gameId: number) => void;
  isLoadingStats?: boolean;
}

export default function GameDetailsModal({ 
  game, 
  isOpen,
  onClose, 
  gameStats, 
  onCopyGameCode,
  onShareGame,
  onEditGame,
  isLoadingStats = false
}: GameDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "rewards" | "settings" | "stats">("overview");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return "Invalid Date";
      }
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
  };

  const formatTime = (timeString: string) => {
    try {
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours, 10);
      if (isNaN(hour)) {
        return timeString;
      }
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const formattedHour = hour % 12 || 12;
      return `${formattedHour}:${minutes} ${ampm}`;
    } catch (error) {
      console.error('Error formatting time:', error);
      return timeString;
    }
  };

  const formatDateTime = (dateString: string, timeString: string) => {
    return `${formatDate(dateString)} at ${formatTime(timeString)}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "live": return "success";
      case "paused": return "warning";
      case "completed": return "info";
      case "cancelled": return "error";
      case "scheduled": return "light";
      default: return "info";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "live": return <TrendingUp size={14} className="animate-pulse" />;
      case "scheduled": return <Clock size={14} />;
      case "completed": return <Award size={14} />;
      case "cancelled": return <XIcon size={14} />;
      default: return <Info size={14} />;
    }
  };



  const getTicketTypeLabel = (ticketType: string) => {
    return ticketType === 'paid' ? 'Paid' : 'Free';
  };

  const getRewardTypeLabel = (rewardType: string) => {
    return rewardType === 'fixed' ? 'Fixed Amount' : 'Percentage Based';
  };

  // Get game category from patterns

  const handleCopyCode = () => {
    navigator.clipboard.writeText(game.game_code);
    setCopied(true);
    onCopyGameCode?.(game.game_code);
    setTimeout(() => setCopied(false), 2000);
  };


  // Helper function to get display values from stats
  const getDisplayStats = () => {
    if (!gameStats) return null;
    
    if (gameStats.stats) {
      return {
        total_tickets_generated: gameStats.stats.tickets.total_generated,
        total_tickets_allocated: gameStats.stats.tickets.total_allocated,
        total_tickets_available: gameStats.stats.tickets.total_available,
        allocation_percentage: gameStats.stats.tickets.allocation_percentage,
        total_requests: gameStats.stats.requests.total_requests,
        total_tickets_requested: gameStats.stats.requests.total_tickets_requested,
        approved_tickets: gameStats.stats.requests.approved_tickets,
        pending_tickets: gameStats.stats.requests.pending_tickets,
        total_amount_paid: gameStats.stats.revenue.total_amount_paid,
        payment_status: gameStats.stats.payment_status
      };
    }
    
    return {
      total_tickets_generated: gameStats.total_tickets_generated || 0,
      total_tickets_allocated: gameStats.total_tickets_allocated || 0,
      total_tickets_available: gameStats.total_tickets_available || 0,
      allocation_percentage: gameStats.allocation_percentage || 0,
      total_requests: gameStats.total_requests || 0,
      total_tickets_requested: gameStats.total_tickets_requested || "0",
      approved_tickets: gameStats.approved_tickets || "0",
      pending_tickets: gameStats.pending_tickets || "0",
      total_amount_paid: gameStats.total_amount_paid || 0,
      payment_status: gameStats.payment_status || []
    };
  };

  const displayStats = getDisplayStats();

  // Check if we have any stats data
  const hasStatsData = () => {
    if (!displayStats) return false;
    return displayStats.total_tickets_generated > 0 || 
           displayStats.total_requests > 0 || 
           displayStats.total_amount_paid > 0;
  };

  // Tabs configuration
  const tabs = [
    { id: "overview", label: "Overview", icon: Info },
    { id: "rewards", label: "Rewards", icon: Award },
    { id: "stats", label: "Statistics", icon: BarChart3 },
  ];

  return (
    <div 
      className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40 p-2 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header - Compact */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-900 z-10">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white truncate pr-4">
              {game.game_name}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <Badge
                size="sm"
                color={getStatusColor(game.status)}
                startIcon={getStatusIcon(game.status)}
              >
                {game.status.charAt(0).toUpperCase() + game.status.slice(1)}
              </Badge>
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                <span className="text-xs text-gray-600 dark:text-gray-400">Code:</span>
                <span className="font-mono text-xs font-bold text-gray-900 dark:text-white">
                  {game.game_code}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="text-gray-500 hover:text-blue-600 transition ml-1"
                  title={copied ? "Copied!" : "Copy code"}
                >
                  <Copy size={12} />
                </button>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1 flex-shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs Navigation - Compact */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <div className="flex px-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors border-b-2 ${
                    activeTab === tab.id
                      ? "text-blue-600 border-blue-600 dark:text-blue-400 dark:border-blue-400"
                      : "text-gray-500 border-transparent hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content - Compact with consistent spacing */}
        <div className="p-4">
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              {/* Quick Stats - Compact cards with equal height */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-3 text-center border border-blue-200 dark:border-blue-700 h-20 flex flex-col justify-center">
                  <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                    {game.max_players}
                  </div>
                  <div className="text-xs text-blue-800 dark:text-blue-300 mt-0.5 flex items-center justify-center gap-1">
                    <Users size={12} />
                    Max Players
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg p-3 text-center border border-green-200 dark:border-green-700 h-20 flex flex-col justify-center">
                  <div className="text-xl font-bold text-green-600 dark:text-green-400">
                    ${game.ticket_cost}
                  </div>
                  <div className="text-xs text-green-800 dark:text-green-300 mt-0.5 flex items-center justify-center gap-1">
                    <Ticket size={12} />
                    Ticket Cost
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg p-3 text-center border border-purple-200 dark:border-purple-700 h-20 flex flex-col justify-center">
                  <div className="text-xl font-bold text-purple-600 dark:text-purple-400">
                    {game.selected_patterns?.length || 0}
                  </div>
                  <div className="text-xs text-purple-800 dark:text-purple-300 mt-0.5 flex items-center justify-center gap-1">
                    <Package size={12} />
                    Patterns
                  </div>
                </div>
                {displayStats && displayStats.total_amount_paid > 0 && (
                  <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-lg p-3 text-center border border-amber-200 dark:border-amber-700 h-20 flex flex-col justify-center">
                    <div className="text-xl font-bold text-amber-600 dark:text-amber-400">
                      ${displayStats.total_amount_paid}
                    </div>
                    <div className="text-xs text-amber-800 dark:text-amber-300 mt-0.5 flex items-center justify-center gap-1">
                      <DollarSign size={12} />
                      Revenue
                    </div>
                  </div>
                )}
              </div>

              {/* Two Column Layout - Equal height cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left Column */}
                <div className="space-y-4">
                  {/* Schedule Card - Compact */}
                  <ComponentCard title="Game Schedule" className="p-3" icon={Calendar}>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between py-1.5 text-sm">
                        <span className="text-xs text-gray-600 dark:text-gray-400">Start</span>
                        <span className="text-xs font-medium text-gray-800 dark:text-white text-right">
                          {formatDateTime(game.game_date, game.game_start_time)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5 text-sm border-t border-gray-100 dark:border-gray-800">
                        <span className="text-xs text-gray-600 dark:text-gray-400">Request End</span>
                        <span className="text-xs font-medium text-gray-800 dark:text-white text-right">
                          {formatDateTime(game.ticket_request_end_date, game.ticket_request_end_time)}
                        </span>
                      </div>
                    </div>
                  </ComponentCard>

                  {/* Players & Tickets Card - Compact */}
                  <ComponentCard title="Players & Tickets" className="p-3" icon={Users}>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center">
                        <div className="text-sm font-bold text-gray-800 dark:text-white">{game.max_players}</div>
                        <div className="text-[10px] text-gray-500 dark:text-gray-400">Max Players</div>
                      </div>
                      <div className="text-center border-x border-gray-200 dark:border-gray-700">
                        <div className="text-sm font-bold text-gray-800 dark:text-white">{game.max_tickets}</div>
                        <div className="text-[10px] text-gray-500 dark:text-gray-400">Per Player</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-gray-800 dark:text-white">{game.max_winners}</div>
                        <div className="text-[10px] text-gray-500 dark:text-gray-400">Max Winners</div>
                      </div>
                    </div>
                  </ComponentCard>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Ticket & Rewards Card - Compact */}
                  <ComponentCard title="Ticket & Rewards" className="p-3" icon={Ticket}>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between py-1.5">
                        <span className="text-xs text-gray-600 dark:text-gray-400">Type</span>
                        <Badge size="sm" color={game.ticket_type === 'paid' ? 'success' : 'info'}>
                          {getTicketTypeLabel(game.ticket_type)}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between py-1.5 border-t border-gray-100 dark:border-gray-800">
                        <span className="text-xs text-gray-600 dark:text-gray-400">Reward</span>
                        <span className="text-xs font-medium text-gray-800 dark:text-white">
                          {getRewardTypeLabel(game.reward_type)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5 border-t border-gray-100 dark:border-gray-800">
                        <span className="text-xs text-gray-600 dark:text-gray-400">Status</span>
                        <Badge size="sm" color={game.is_active ? "success" : "error"}>
                          {game.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  </ComponentCard>

                  {/* Basic Ticket Stats Card - Compact */}
                  {displayStats && (
                    <ComponentCard title="Ticket Statistics" className="p-3" icon={BarChart3}>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="text-center">
                          <div className="text-sm font-bold text-gray-800 dark:text-white">
                            {displayStats.total_tickets_generated}
                          </div>
                          <div className="text-[10px] text-gray-500 dark:text-gray-400">Generated</div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm font-bold text-gray-800 dark:text-white">
                            {displayStats.total_tickets_allocated}
                          </div>
                          <div className="text-[10px] text-gray-500 dark:text-gray-400">Allocated</div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm font-bold text-green-600 dark:text-green-400">
                            {displayStats.total_tickets_available}
                          </div>
                          <div className="text-[10px] text-gray-500 dark:text-gray-400">Available</div>
                        </div>
                        <div className="text-center">
                          <div className={`text-sm font-bold ${
                            displayStats.allocation_percentage > 50 ? "text-green-600 dark:text-green-400" :
                            displayStats.allocation_percentage > 20 ? "text-yellow-600 dark:text-yellow-400" :
                            "text-red-600 dark:text-red-400"
                          }`}>
                            {displayStats.allocation_percentage.toFixed(1)}%
                          </div>
                          <div className="text-[10px] text-gray-500 dark:text-gray-400">Allocation</div>
                        </div>
                      </div>
                    </ComponentCard>
                  )}
                </div>
              </div>

              {/* Timestamps - Compact */}
              <div className="grid grid-cols-2 gap-4 text-[10px] text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-2">
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Created:</span>
                  <span className="ml-1">
                    {new Date(game.created_at).toLocaleString('en-US', {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    })}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Updated:</span>
                  <span className="ml-1">
                    {new Date(game.updated_at).toLocaleString('en-US', {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    })}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Rewards Tab - Compact */}
          {activeTab === "rewards" && (
            <div className="space-y-4">
              {game.pattern_rewards && game.pattern_rewards.length > 0 ? (
                <ComponentCard title="Pattern Rewards" className="p-3" icon={Award}>
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {game.pattern_rewards.map((reward: PatternReward, index: number) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-600 dark:text-blue-400 text-xs font-bold">{index + 1}</span>
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-gray-900 dark:text-white truncate max-w-[150px]">
                              {reward.reward_name}
                            </div>
                            <div className="text-[10px] text-gray-600 dark:text-gray-400 truncate max-w-[150px]">
                              {reward.description}
                            </div>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-2">
                          <div className="text-sm font-bold text-green-600 dark:text-green-400">
                            ${reward.amount}
                          </div>
                          <div className="text-[10px] text-gray-600 dark:text-gray-400">
                            Qty: {reward.reward_count}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ComponentCard>
              ) : (
                <ComponentCard title="Pattern Rewards" className="p-4" icon={Award}>
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    <Award size={24} className="mx-auto mb-2 opacity-50" />
                    <p className="text-xs font-medium mb-1">No Pattern Rewards</p>
                    <p className="text-[10px]">No rewards configured for this game.</p>
                  </div>
                </ComponentCard>
              )}
            </div>
          )}
          
          {/* Statistics Tab - Compact */}
          {activeTab === "stats" && (
            <div className="space-y-4">
              {isLoadingStats ? (
                <ComponentCard title="Game Statistics" className="p-4" icon={BarChart3}>
                  <div className="text-center py-6">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mb-2"></div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Loading statistics...</p>
                  </div>
                </ComponentCard>
              ) : displayStats && hasStatsData() ? (
                <>
                  {/* Ticket Statistics - Compact */}
                  <ComponentCard title="Ticket Statistics" className="p-3" icon={Ticket}>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2 text-center">
                        <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                          {displayStats.total_tickets_generated}
                        </div>
                        <div className="text-[10px] text-blue-800 dark:text-blue-300">Generated</div>
                      </div>
                      <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-2 text-center">
                        <div className="text-sm font-bold text-green-600 dark:text-green-400">
                          {displayStats.total_tickets_allocated}
                        </div>
                        <div className="text-[10px] text-green-800 dark:text-green-300">Allocated</div>
                      </div>
                      <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-2 text-center">
                        <div className="text-sm font-bold text-amber-600 dark:text-amber-400">
                          {displayStats.total_tickets_available}
                        </div>
                        <div className="text-[10px] text-amber-800 dark:text-amber-300">Available</div>
                      </div>
                      <div className={`rounded-lg p-2 text-center ${
                        displayStats.allocation_percentage > 50 ? "bg-green-50 dark:bg-green-900/20" :
                        displayStats.allocation_percentage > 20 ? "bg-yellow-50 dark:bg-yellow-900/20" :
                        "bg-red-50 dark:bg-red-900/20"
                      }`}>
                        <div className={`text-sm font-bold ${
                          displayStats.allocation_percentage > 50 ? "text-green-600 dark:text-green-400" :
                          displayStats.allocation_percentage > 20 ? "text-yellow-600 dark:text-yellow-400" :
                          "text-red-600 dark:text-red-400"
                        }`}>
                          {displayStats.allocation_percentage.toFixed(1)}%
                        </div>
                        <div className="text-[10px]">Allocation</div>
                      </div>
                    </div>
                  </ComponentCard>

                  {/* Request Statistics - Compact */}
                  {displayStats.total_requests !== undefined && displayStats.total_requests > 0 && (
                    <ComponentCard title="Request Statistics" className="p-3" icon={FileText}>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2 text-center">
                          <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                            {displayStats.total_requests}
                          </div>
                          <div className="text-[10px] text-blue-800 dark:text-blue-300">Requests</div>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-2 text-center">
                          <div className="text-sm font-bold text-green-600 dark:text-green-400">
                            {displayStats.approved_tickets}
                          </div>
                          <div className="text-[10px] text-green-800 dark:text-green-300">Approved</div>
                        </div>
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-2 text-center">
                          <div className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
                            {displayStats.pending_tickets}
                          </div>
                          <div className="text-[10px] text-yellow-800 dark:text-yellow-300">Pending</div>
                        </div>
                        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-2 text-center">
                          <div className="text-sm font-bold text-purple-600 dark:text-purple-400">
                            {displayStats.total_tickets_requested}
                          </div>
                          <div className="text-[10px] text-purple-800 dark:text-purple-300">Requested</div>
                        </div>
                      </div>
                    </ComponentCard>
                  )}

                  {/* Revenue Statistics - Compact */}
                  {displayStats.total_amount_paid !== undefined && displayStats.total_amount_paid > 0 && (
                    <ComponentCard title="Revenue Statistics" className="p-3" icon={DollarSign}>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-2 text-center">
                          <div className="text-sm font-bold text-green-600 dark:text-green-400">
                            ${displayStats.total_amount_paid}
                          </div>
                          <div className="text-[10px] text-green-800 dark:text-green-300">Total Revenue</div>
                        </div>
                        {displayStats.payment_status && displayStats.payment_status.length > 0 && (
                          <>
                            <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-2 text-center">
                              <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                {displayStats.payment_status.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.request_count, 0)}
                              </div>
                              <div className="text-[10px] text-emerald-800 dark:text-emerald-300">Paid Requests</div>
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2 text-center">
                              <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                                {displayStats.payment_status.filter(p => p.status === 'paid').reduce((sum, p) => sum + parseInt(p.tickets_count || '0'), 0)}
                              </div>
                              <div className="text-[10px] text-blue-800 dark:text-blue-300">Paid Tickets</div>
                            </div>
                          </>
                        )}
                      </div>
                    </ComponentCard>
                  )}
                </>
              ) : (
                <ComponentCard title="Game Statistics" className="p-4" icon={BarChart3}>
                  <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                    <AlertCircle size={24} className="mx-auto mb-2 opacity-50" />
                    <p className="text-xs font-medium mb-1">No Statistics Available</p>
                    <p className="text-[10px]">Statistics for this game are not available yet.</p>
                  </div>
                </ComponentCard>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions - Compact */}
        <div className="sticky bottom-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-3">
          <div className="flex justify-between items-center">
            <div className="flex gap-1.5">
              <button
                onClick={() => onShareGame?.(game)}
                className="flex items-center gap-1 px-2 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
              >
                <Share2 size={12} />
                Share
              </button>
              
              {(game.status === "scheduled" || game.status === "draft") && (
                <button
                  onClick={() => onEditGame?.(game)}
                  className="flex items-center gap-1 px-2 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  <Edit size={12} />
                  Edit
                </button>
              )}
            </div>

            <div className="flex gap-1.5">
              <button
                onClick={onClose}
                className="px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
              >
                Close
              </button>
              {game.status === 'live' && (
                <a
                  href={`/live/${game.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-3 py-1.5 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition"
                >
                  <Play size={12} />
                  Live
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}