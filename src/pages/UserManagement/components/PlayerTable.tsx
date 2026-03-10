
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table";
import Badge from "../../../components/ui/badge/Badge";
import { Pencil, Trash2, Download, Eye, RefreshCw, Star } from "lucide-react";
import PlayerForm from "../components/PlayerForm";
import { useAuth } from "../../../context/AuthContext";
import { Player, playersApi } from "../services/playersApi"; 
import DeleteConfirmation from "../../../components/common/DeleteConfirmation";

type PlayerWithSelection = Player & {
  _selected?: boolean;
};

const mapStatusToUI = (status: string): "active" | "inactive"  => {
  switch (status) {
    case "active":
      return "active";
    case "inactive":
      return "inactive";
    default:
      return "inactive";
  }
};

const generateMockPlayerData = (player: Player): PlayerWithSelection => {
  const gamesPlayed = Math.floor(Math.random() * 100) + 1;
  const ticketsOwned = Math.floor(Math.random() * 150) + 1;
  const totalWinnings = `$${Math.floor(Math.random() * 1000) + 50}`;
  
  return {
    ...player,
    gamesPlayed,
    ticketsOwned,
    totalWinnings,
    lastActive: new Date().toISOString(),
    _selected: false,
  };
};

type ModalMode = "view" | "edit" | "create" | null;

export default function PlayerTable() {
  const [players, setPlayers] = useState<PlayerWithSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerWithSelection | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    show: boolean; player: PlayerWithSelection | null
  }>({
    show: false,
    player: null
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const { getToken } = useAuth();

  // Fetch players from API
  const fetchPlayers = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      const playersData = await playersApi.getAllPlayers(token);
      
      // Add mock data for demonstration (remove this in production)
      const playersWithMockData = playersData.map(player => generateMockPlayerData(player));
      
      setPlayers(playersWithMockData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch players');
      console.error('Error fetching players:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  // Update player
  const updatePlayer = async (playerData: Player) => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Only send the fields that the API allows to update
      const updateData = {
        name: playerData.name,
        username: playerData.username,
        email: playerData.email,
        mobile: playerData.mobile,
        status: playerData.status,
      };

      const response = await playersApi.updatePlayer(token, playerData.id, updateData);
      return response;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update player');
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.player) return;

    setIsDeleting(true);
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      await playersApi.deletePlayer(token, deleteConfirm.player.id);

      setPlayers(prev => prev.filter(p => p.id !== deleteConfirm.player!.id));
      setError(null);

      if (filteredPlayers.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete player');
      console.error('Error deleting player:', err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirm({ show: false, player: null });
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ show: false, player: null });
  };

  const handleSave = async (playerData: Player) => {
    try {
      if (modalMode === "edit") {
        await updatePlayer(playerData);
      }
      fetchPlayers();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save player');
      console.error('Error saving player:', err);
    }
  };

  const handleDelete = (player: PlayerWithSelection) => {
    setDeleteConfirm({ show: true, player });
  };

  const filteredPlayers = players.filter(player =>
    player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.mobile.includes(searchTerm) ||
    player.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.referral_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredPlayers.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const paginatedPlayers = filteredPlayers.slice(startIndex, startIndex + entriesPerPage);

  const updatePlayerStatus = async (playerId: number, status: "active" | "inactive") => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      await playersApi.updatePlayerStatus(token, playerId, status);
      fetchPlayers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update player status');
      console.error('Error updating player status:', err);
    }
  };

  const handleStatusToggle = (player: PlayerWithSelection) => {
    const newStatus = player.status === "active" ? "inactive" : "active";
    const action = newStatus === "active" ? "activate" : "deactivate";
    
    if (window.confirm(`Are you sure you want to ${action} ${player.name}?`)) {
      updatePlayerStatus(player.id, newStatus);
    }
  };

  const handleView = (player: PlayerWithSelection) => {
    setSelectedPlayer(player);
    setModalMode("view");
  };

  const handleEdit = (player: PlayerWithSelection) => {
    setSelectedPlayer(player);
    setModalMode("edit");
  };

  const handleClose = () => {
    setSelectedPlayer(null);
    setModalMode(null);
  };

  const handleRefresh = () => {
    fetchPlayers();
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleEntriesChange = (value: string) => {
    setEntriesPerPage(Number(value));
    setCurrentPage(1);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "success";
      case "inactive": return "warning";
      default: return "light";
    }
  };

  // Select all checkbox handler
  const handleSelectAll = (checked: boolean) => {
    setPlayers(prev => prev.map(p => ({
      ...p,
      _selected: filteredPlayers.includes(p) ? checked : p._selected
    })));
  };

  // Individual checkbox handler
  const handleSelectPlayer = (player: PlayerWithSelection, checked: boolean) => {
    setPlayers(prev => prev.map(p =>
      p.id === player.id ? { ...p, _selected: checked } : p
    ));
  };

  // Check if all visible players are selected
  const allSelected = paginatedPlayers.length > 0 && paginatedPlayers.every(p => p._selected);
  
  // Check if some visible players are selected
  const someSelected = paginatedPlayers.length > 0 && paginatedPlayers.some(p => p._selected) && !allSelected;

  if (loading) {
    return (
      <div className="overflow-hidden border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
          <div className="flex items-center gap-2">
            <div className="h-4 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-6 w-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-8 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-8 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
        </div>

        <div className="max-w-full overflow-x-auto text-sm">
          <table className="w-full">
            <thead className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50 text-xs">
              <tr>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-28 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-28 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
              {Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <td className="px-5 py-3">
                    <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="space-y-2">
                      <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                      <div className="h-3 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                      <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                      <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                      <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                      <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                      <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-white/[0.05]">
          <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-8 w-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-red-600">
        <p className="mb-4">Error: {error}</p>
        <button
          onClick={fetchPlayers}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white  hover:bg-blue-700 transition"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden  border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-300">Show</span>
          <select 
            value={entriesPerPage}
            onChange={(e) => handleEntriesChange(e.target.value)}
            className="border border-gray-300 dark:border-gray-700  px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm text-gray-600 dark:text-gray-300">entries</span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search players..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 border border-gray-300 dark:border-gray-700  px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
          />
          <button 
            onClick={handleRefresh}
            className="flex items-center gap-1 border border-gray-300 dark:border-gray-700  px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button className="flex items-center gap-1 border border-gray-300 dark:border-gray-700  px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition">
            <Download size={16} />
            Download
          </button>
        </div>
      </div>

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
                Player
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Mobile
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Games Played
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Tickets Owned
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Total Winnings
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Referral Points
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Status
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Referral Code
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Join Date
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Action
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
            {paginatedPlayers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="px-5 py-8 text-center text-gray-500">
                  {searchTerm ? 'No players found matching your search.' : 'No players available.'}
                </TableCell>
              </TableRow>
            ) : (
              paginatedPlayers.map((player) => (
                <TableRow key={player.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <TableCell className="px-5 py-3 text-start">
                    <input 
                      type="checkbox" 
                      checked={player._selected || false}
                      onChange={(e) => handleSelectPlayer(player, e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                  </TableCell>
                  <TableCell className="px-5 py-3 text-start">
                    <div>
                      <span className="block font-medium text-gray-800 dark:text-white">
                        {player.name}
                      </span>
                      {/* <span className="block text-xs text-gray-500">
                        {player.email}
                      </span>
                      <span className="block text-xs text-gray-400">
                        @{player.username}
                      </span> */}
                      {/* {player.under_referral && (
                        <span className="block text-xs text-blue-600 mt-1">
                          Under: {player.under_referral}
                        </span>
                      )} */}
                    </div>
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {player.mobile}
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {player.gamesPlayed || 0}
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {player.ticketsOwned || 0}
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {player.totalWinnings || "$0"}
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <Star size={14} className="text-yellow-500 fill-yellow-500" />
                      <span className="font-medium text-gray-800 dark:text-white">
                        {player.referral_points}
                      </span>
                      <span className="text-xs text-gray-500">points</span>
                    </div>
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <Badge
                      size="sm"
                      color={getStatusColor(player.status)}
                    >
                      {mapStatusToUI(player.status).charAt(0).toUpperCase() + mapStatusToUI(player.status).slice(1)}
                    </Badge>
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                      {player.referral_code}
                    </code>
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {new Date(player.created_at).toLocaleDateString()}
                  </TableCell>

                  <TableCell className="px-5 py-7 flex items-center gap-2">
                    <button
                      className="text-gray-500 hover:text-blue-500 transition"
                      title="View"
                      onClick={() => handleView(player)}
                    >
                      <Eye size={16} />
                    </button>
                    <button 
                      className="text-gray-500 hover:text-green-500 transition" 
                      title="Edit"
                      onClick={() => handleEdit(player)}
                    >
                      <Pencil size={16} />
                    </button>
                     <button 
                        className="text-gray-500 hover:text-orange-500 transition" 
                        title={player.status === "active" ? "Deactivate" : "Activate"}
                        onClick={() => handleStatusToggle(player)}
                      >
                        {player.status === "active" ? (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
                            <line x1="12" y1="2" x2="12" y2="12"></line>
                          </svg>
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="5"></circle>
                            <line x1="12" y1="1" x2="12" y2="4"></line>
                            <line x1="12" y1="20" x2="12" y2="23"></line>
                            <line x1="4.22" y1="4.22" x2="6.34" y2="6.34"></line>
                            <line x1="17.66" y1="17.66" x2="19.78" y2="19.78"></line>
                            <line x1="1" y1="12" x2="4" y2="12"></line>
                            <line x1="20" y1="12" x2="23" y2="12"></line>
                            <line x1="4.22" y1="19.78" x2="6.34" y2="17.66"></line>
                            <line x1="17.66" y1="6.34" x2="19.78" y2="4.22"></line>
                          </svg>
                        )}
                      </button>
                    <button 
                        className="text-gray-500 hover:text-red-500 transition" 
                        title="Delete"
                        onClick={() => handleDelete(player)}
                      >
                        <Trash2 size={16} />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400 gap-3">
        <p>
          Showing {filteredPlayers.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + entriesPerPage, filteredPlayers.length)} of {filteredPlayers.length} players
        </p>
        <div className="flex items-center gap-2">
          <button 
            className="px-3 py-1 border  hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              className={`px-3 py-1 border  ${
                currentPage === page
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </button>
          ))}
          <button 
            className="px-3 py-1 border  hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
          </button>
        </div>
      </div>
      
      {modalMode && (
        <PlayerForm
          player={selectedPlayer}
          mode={modalMode}
          onClose={handleClose}
          onSave={handleSave}
        />
      )}

      <DeleteConfirmation
        isOpen={deleteConfirm.show}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        isDeleting={isDeleting}
        title="Delete Player"
        description={`Are you sure you want to delete <strong>${deleteConfirm.player?.name}</strong>? This action cannot be undone.`}
        confirmText="Delete Player"
      />
    </div>
  );
}