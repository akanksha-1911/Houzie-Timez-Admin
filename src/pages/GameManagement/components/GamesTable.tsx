import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import PageMeta from "../../../components/common/PageMeta";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table";
import Badge from "../../../components/ui/badge/Badge";
import { Eye, Ticket, DollarSign, BarChart3, Package, Users } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { gameApi, Game, TransformedGameStats, GameUsersResponse } from "../services/gameApi";
import GameDetailsModal from "../components/GameDetailsModal";
import ApprovedPlayersListModal from "../components/ApprovedPlayersListModal";
import { API_CONFIG } from '../../../config/api';

type GameStatus = "all" | "scheduled" | "live" | "completed" | "cancelled";

// Extended Game type with selection property
type GameWithSelection = Game & {
  _selected?: boolean;
};

// Types for Game Stats API Response
interface GameStatsSummary {
  total_tickets_generated: number;
  total_tickets_allocated: number;
  total_tickets_available: number;
  total_revenue: number;
  average_allocation_rate: number;
  games_by_status: {
    scheduled: number;
    live: number;
    cancelled: number;
    completed: number;
  };
}

interface GameStatsResponse {
  success: boolean;
  total_games: number;
  summary: GameStatsSummary;
  games: Array<any>; 
  message: string;
}

export default function ActiveGames() {
  const navigate = useNavigate();
  const { getToken, admin } = useAuth();
  const [games, setGames] = useState<GameWithSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<GameStatus>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [selectedGameStats, setSelectedGameStats] = useState<TransformedGameStats | null>(null);
  const [isLoadingGameStats, setIsLoadingGameStats] = useState(false);
  const [gameStats, setGameStats] = useState<GameStatsResponse | null>(null);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [paginatedGames, setPaginatedGames] = useState<GameWithSelection[]>([]);
  
  // New states for players modal
  const [showPlayersModal, setShowPlayersModal] = useState(false);
  const [, setSelectedGameForPlayers] = useState<Game | null>(null);
  const [gameUsersData, setGameUsersData] = useState<GameUsersResponse | null>(null);
  const [isLoadingPlayers, setIsLoadingPlayers] = useState(false);
  const [playersError, setPlayersError] = useState<string | null>(null);

  const fetchGameStats = async () => {
    try {
      setStatsLoading(true);
      setStatsError(null);
      
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/games-stats`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch game stats: ${response.statusText}`);
      }

      const data: GameStatsResponse = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch game statistics');
      }

      setGameStats(data);
    } catch (error) {
      console.error('Error fetching game stats:', error);
      setStatsError(error instanceof Error ? error.message : 'Failed to fetch game statistics');
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchGames = async (status: GameStatus = "all") => {
    try {
      setLoading(true);
      setError(null);
      
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      let gamesData: Game[];
      
      if (status === "all") {
        gamesData = await gameApi.getAllGames(token);
        gamesData = gamesData.filter(game => 
          game.is_active && (game.status === 'live' || game.status === 'scheduled' || game.status === 'completed' || game.status === 'cancelled')
        );
      } else {
        gamesData = await gameApi.getGamesByStatus(token, status);
      }
      
      // Add selection property to each game
      const gamesWithSelection = gamesData.map(game => ({
        ...game,
        _selected: false
      }));
      
      setGames(gamesWithSelection);
      setCurrentPage(1); // Reset to first page when fetching new games
    } catch (error) {
      console.error('Error fetching games:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch games');
    } finally {
      setLoading(false);
    }
  };

  // Fetch specific game stats when modal opens
  const fetchGameSpecificStats = async (gameId: number) => {
    try {
      setIsLoadingGameStats(true);
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      const stats = await gameApi.getGameStats(token, gameId);
      setSelectedGameStats(stats);
    } catch (error) {
      console.error('Error fetching game stats:', error);
      // Don't show error in modal, just keep stats empty
      setSelectedGameStats(null);
    } finally {
      setIsLoadingGameStats(false);
    }
  };

  // Fetch game users for players modal
  const fetchGameUsers = async (gameId: number) => {
    try {
      setIsLoadingPlayers(true);
      setPlayersError(null);
      
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      const usersData = await gameApi.getGameUsers(token, gameId);
      setGameUsersData(usersData);
    } catch (error) {
      console.error('Error fetching game users:', error);
      setPlayersError(error instanceof Error ? error.message : 'Failed to fetch players data');
    } finally {
      setIsLoadingPlayers(false);
    }
  };

  useEffect(() => {
    fetchGames(selectedStatus);
    fetchGameStats();
  }, [getToken, selectedStatus]);

  // Update paginated games when filteredGames or pagination changes
  useEffect(() => {
    const filtered = games.filter(game =>
      game.game_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      game.game_code.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setPaginatedGames(filtered.slice(startIndex, endIndex));
  }, [games, searchTerm, currentPage, itemsPerPage]);

  const handleStatusChange = (status: GameStatus) => {
    setSelectedStatus(status);
    setCurrentPage(1); // Reset to first page when changing status
    setSearchTerm(""); // Clear search when changing status
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleViewRoom = (gameId: number) => {
    navigate(`/live/${gameId}`);
  };

  const handleViewDetails = async (game: Game) => {
    setSelectedGame(game);
    await Promise.all([
      fetchGameSpecificStats(game.id),
    ]);
  };

  // New function to handle view players
  const handleViewPlayers = async (game: Game) => {
    setSelectedGameForPlayers(game);
    setShowPlayersModal(true);
    await fetchGameUsers(game.id);
  };

  const handleCloseModal = () => {
    setSelectedGame(null);
    setSelectedGameStats(null);
  };

  const handleClosePlayersModal = () => {
    setShowPlayersModal(false);
    setSelectedGameForPlayers(null);
    setGameUsersData(null);
    setPlayersError(null);
  };

  // Transform TransformedGameStats to GameStats for the modal
  const transformStatsForModal = (stats: TransformedGameStats | null) => {
    if (!stats) return undefined;
    
    return {
      total_tickets_generated: stats.total_tickets_generated,
      total_tickets_allocated: stats.total_tickets_allocated,
      total_tickets_available: stats.total_tickets_available,
      allocation_percentage: stats.allocation_percentage,
      total_requests: stats.total_requests,
      total_tickets_requested: stats.total_tickets_requested,
      approved_tickets: stats.approved_tickets,
      pending_tickets: stats.pending_tickets,
      total_amount_paid: stats.total_amount_paid,
      payment_status: stats.payment_status
    };
  };

  // Filter games based on search term
  const filteredGames = games.filter(game =>
    game.game_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    game.game_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredGames.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredGames.length);

  const allSelected = paginatedGames.length > 0 && paginatedGames.every(p => p._selected);

  const someSelected = paginatedGames.length > 0 && paginatedGames.some(p => p._selected) && !allSelected;

  const handleSelectAll = (checked: boolean) => {
    setGames(prev => prev.map(p => ({
      ...p,
      _selected: filteredGames.includes(p) ? checked : p._selected
    })));
  };

  const handleSelectGame = (game: GameWithSelection, checked: boolean) => {
    setGames(prev => prev.map(p =>
      p.id === game.id ? { ...p, _selected: checked } : p
    ));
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  const getTicketTypeLabel = (ticketType: string) => {
    return ticketType === 'paid' ? 'Paid' : 'Free';
  };

  const getCategoryFromPatterns = (patternRewards: any[] | null) => {
    if (!patternRewards || patternRewards.length === 0) {
      return 'Standard';
    }
    
    const patternNames = patternRewards.map(reward => 
      reward.pattern_name || reward.reward_name.toLowerCase()
    );
    
    if (patternNames.some(name => name.includes('house') || name.includes('full'))) {
      return 'House';
    } else if (patternNames.some(name => name.includes('line'))) {
      return 'Line';
    } else if (patternNames.some(name => name.includes('corner'))) {
      return 'Corner';
    } else {
      return 'Special';
    }
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }
    
    return pageNumbers;
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-lg text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title="Active Games Management | Admin Dashboard"
        description="Manage and monitor active games in real-time"
      />

      {/* Game Stats Summary Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
            Game Statistics Overview
          </h2>
          {!statsLoading && !statsError && gameStats && (
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Total Games: <span className="font-medium text-blue-600 dark:text-blue-400">{gameStats.total_games}</span>
            </div>
          )}
        </div>

        {statsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                <div className="animate-pulse">
                  <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
                  <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : statsError ? (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <p className="text-red-600 dark:text-red-400">Failed to load statistics: {statsError}</p>
            <button
              onClick={fetchGameStats}
              className="mt-2 px-3 py-1 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              Retry
            </button>
          </div>
        ) : gameStats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Total Revenue Card */}
            <div className="border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] cursor-pointer hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">Total Ticket Collection</p>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                    ₹{gameStats.summary.total_revenue.toLocaleString('en-IN')}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    From all completed games
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-800/30 rounded-lg">
                  <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </div>

            {/* Total Tickets Generated Card */}
            <div className="border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] cursor-pointer hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600 dark:text-green-400 mb-1">Total Tickets</p>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                    {gameStats.summary.total_tickets_generated.toLocaleString()}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-green-600 dark:text-green-400">
                      Allocated: {gameStats.summary.total_tickets_allocated.toLocaleString()}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">•</span>
                    <span className="text-xs text-blue-600 dark:text-blue-400">
                      Available: {gameStats.summary.total_tickets_available.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-800/30 rounded-lg">
                  <Ticket className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </div>

            {/* Allocation Rate Card */}
            <div className="border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] cursor-pointer hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600 dark:text-purple-400 mb-1">Allocation Rate</p>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                    {gameStats.summary.average_allocation_rate.toFixed(2)}%
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Average ticket allocation
                  </p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-800/30 rounded-lg">
                  <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </div>

            {/* Game Status Distribution Card */}
            <div className="border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] cursor-pointer hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-1">Game Status</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge size="sm" color="light" className="text-xs">
                      Scheduled: {gameStats.summary.games_by_status.scheduled}
                    </Badge>
                    <Badge size="sm" color="success" className="text-xs">
                      Live: {gameStats.summary.games_by_status.live}
                    </Badge>
                    <Badge size="sm" color="info" className="text-xs">
                      Completed: {gameStats.summary.games_by_status.completed}
                    </Badge>
                    <Badge size="sm" color="error" className="text-xs">
                      Cancelled: {gameStats.summary.games_by_status.cancelled}
                    </Badge>
                  </div>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-800/30 rounded-lg">
                  <Package className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Games Table Section */}
      <div className="overflow-hidden border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
        {/* Table Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">Show</span>
            <select 
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="border border-gray-300 dark:border-gray-700 px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200 rounded"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="text-sm text-gray-600 dark:text-gray-300">entries</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => handleStatusChange(e.target.value as GameStatus)}
              className="border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200 rounded"
            >
              <option value="all">All Games</option>
              <option value="scheduled">Scheduled</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            {/* Search Box */}
            <input
              type="text"
              placeholder="Search games..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full sm:w-64 border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200 rounded"
            />
          </div>
        </div>

        {/* Table */}
        <div className="max-w-full overflow-x-auto text-sm">
          <Table>
            <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50 text-xs">
              <TableRow>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  <input 
                    type="checkbox" 
                    checked={allSelected}
                    ref={input => {
                      if (input) {
                        input.indeterminate = someSelected;
                      }
                    }}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Game Name
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Host
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Players
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Status
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Start Time
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
              {paginatedGames.map((game) => (
                <TableRow key={game.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <TableCell className="px-5 py-3 text-start">
                    <input 
                      type="checkbox" 
                      checked={game._selected || false}
                      onChange={(e) => handleSelectGame(game, e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                  </TableCell>
                  
                  <TableCell className="px-5 py-3 text-gray-800 dark:text-white font-medium">
                    {game.game_name}
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {getCategoryFromPatterns(game.pattern_rewards)} • 
                      ${game.ticket_cost} • 
                      {getTicketTypeLabel(game.ticket_type)}
                    </div>
                  </TableCell>
                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {admin?.name || 'Admin'}
                  </TableCell>
                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    <div className="flex flex-col">
                      <span className="font-medium text-green-600 dark:text-green-400">
                        {game.max_players} max
                      </span>
                      <span className="text-xs text-gray-500">
                        {game.max_tickets} tickets per player
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-5 py-3">
                    <Badge
                      size="sm"
                      color={getStatusColor(game.status)}
                    >
                      {game.status.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {formatDate(game.game_date)} at {formatTime(game.game_start_time)}
                  </TableCell>
                  <TableCell className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        className="text-gray-500 hover:text-blue-500 transition p-1"
                        title="View Details"
                        onClick={() => handleViewDetails(game)}
                      >
                        <Eye size={16} />
                      </button>
                      {/* View Players Button - Show for games with players */}
                      <button
                        className="text-gray-500 hover:text-purple-500 transition p-1"
                        title="View Players"
                        onClick={() => handleViewPlayers(game)}
                      >
                        <Users size={16} />
                      </button>
                      {game.status === 'live' && (
                        <button
                          className="text-gray-500 hover:text-green-500 transition p-1"
                          title="Go Live"
                          onClick={() => handleViewRoom(game.id)}
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Empty State */}
        {filteredGames.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-400 dark:text-gray-500 mb-2">
              {searchTerm ? 'No games found matching your search' : `No ${selectedStatus === 'all' ? 'active' : selectedStatus} games found`}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : selectedStatus === 'all' 
                  ? 'There are currently no active games'
                  : `There are currently no ${selectedStatus} games`
              }
            </div>
          </div>
        )}

        {/* Pagination */}
        {filteredGames.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-white/[0.05]">
            <p>
              Showing {startIndex + 1} to {endIndex} of {filteredGames.length} {selectedStatus === 'all' ? 'active' : selectedStatus} games
              {searchTerm && ` matching "${searchTerm}"`}
            </p>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border rounded hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Previous
              </button>
              
              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {getPageNumbers().map((page, index) => (
                  page === '...' ? (
                    <span key={`ellipsis-${index}`} className="px-2">...</span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page as number)}
                      className={`px-3 py-1 border rounded transition ${
                        currentPage === page
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      {page}
                    </button>
                  )
                ))}
              </div>
              
              <button 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="px-3 py-1 border rounded hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Game Details Modal */}
      {selectedGame && (
        <GameDetailsModal
          game={selectedGame}
          isOpen={selectedGame !== null}
          onClose={handleCloseModal}
          gameStats={transformStatsForModal(selectedGameStats)}
          isLoadingStats={isLoadingGameStats}
        />
      )}

      {/* Approved Players List Modal */}
      <ApprovedPlayersListModal
        isOpen={showPlayersModal}
        onClose={handleClosePlayersModal}
        gameUsersData={gameUsersData}
        isLoading={isLoadingPlayers}
        error={playersError}
      />
    </>
  );
}