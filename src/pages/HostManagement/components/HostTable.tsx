// HostTable.tsx 
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import Badge from "../../../components/ui/badge/Badge";
import { Eye, Pencil, Trash2, Download, RefreshCw, UserCheck, UserX, Star } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { Host, hostsApi } from "../services/hostsApi"; 
import HostForm from "../components/HostForm";
import DeleteConfirmation from "../../../components/common/DeleteConfirmation";

// Extended Host type with selection property
type HostWithSelection = Host & {
  _selected?: boolean;
};

const mapStatusToUI = (status: string): "Verified" | "Pending" | "Suspended" => {
  switch (status) {
    case "active":
      return "Verified";
    case "inactive":
      return "Pending";
    case "suspended":
      return "Suspended";
    default:
      return "Pending";
  }
};

type ModalMode = "view" | "edit" | null;

export default function HostTable() {
  const [hosts, setHosts] = useState<HostWithSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedHost, setSelectedHost] = useState<HostWithSelection | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    show: boolean; host: HostWithSelection | null
  }>({
    show: false,
    host: null
  });
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);

  const { getToken } = useAuth();

  const fetchHosts = async () => {
    try {
      setIsRefreshing(true);
      setError(null);
      const token = getToken();

      if (!token) {
        throw new Error('No authentication token found');
      }

      const hostsData = await hostsApi.getAllHosts(token);
      // Add selection property to each host
      const hostsWithSelection = hostsData.map(host => ({
        ...host,
        _selected: false
      }));
      setHosts(hostsWithSelection);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch hosts');
      console.error('Error fetching hosts:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHosts();
  }, []);

  const filteredHosts = hosts.filter(host =>
    host.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    host.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    host.mobile.includes(searchTerm) ||
    host.referral_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredHosts.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const paginatedHosts = filteredHosts.slice(startIndex, startIndex + entriesPerPage);

  // Check if all visible hosts are selected
  const allSelected = paginatedHosts.length > 0 && paginatedHosts.every(p => p._selected);
  
  // Check if some visible hosts are selected
  const someSelected = paginatedHosts.length > 0 && paginatedHosts.some(p => p._selected) && !allSelected;

  // Select all checkbox handler
  const handleSelectAll = (checked: boolean) => {
    setHosts(prev => prev.map(p => ({
      ...p,
      _selected: filteredHosts.includes(p) ? checked : p._selected
    })));
  };

  // Individual checkbox handler
  const handleSelectHost = (host: HostWithSelection, checked: boolean) => {
    setHosts(prev => prev.map(p =>
      p.id === host.id ? { ...p, _selected: checked } : p
    ));
  };

  const handleView = (host: HostWithSelection) => {
    setSelectedHost(host);
    setModalMode("view");
  };

  const handleEdit = (host: HostWithSelection) => {
    setSelectedHost(host);
    setModalMode("edit");
  };

  const handleClose = () => {
    setSelectedHost(null);
    setModalMode(null);
  };

  const handleSave = async (updatedHost: any) => {
    console.log("Saving host:", updatedHost);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    fetchHosts();
    handleClose();
  };

  const toggleHostStatus = async (host: HostWithSelection) => {
    setUpdatingStatus(host.id);
    setError(null);
    
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const newStatus = host.status === 'active' ? 'inactive' : 'active';

      const updatedHost = await hostsApi.updateHostStatus(token, host.id, newStatus);

      setHosts(prev => prev.map(h => 
        h.id === host.id ? { ...h, status: updatedHost.status } : h
      ));
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update host status');
      console.error('Error updating host status:', err);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleDelete = async (host: HostWithSelection) => {
    setDeleteConfirm({ show: true, host });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.host) return;

    setIsDeleting(true);
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      await hostsApi.deleteHost(token, deleteConfirm.host.id);

      setHosts(prev => prev.filter(h => h.id !== deleteConfirm.host!.id));

      setError(null);

      if (filteredHosts.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete host');
      console.error('Error deleting host:', err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirm({ show: false, host: null });
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ show: false, host: null });
  };

  const handleRefresh = () => {
    fetchHosts();
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleEntriesChange = (value: string) => {
    setEntriesPerPage(Number(value));
    setCurrentPage(1); 
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'text-green-600' : 'text-gray-400';
  };

  const getStatusTooltip = (status: string) => {
    return status === 'active' ? 'Deactivate Host' : 'Activate Host';
  };

  if (loading || isRefreshing) {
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
                  <div className="h-4 w-28 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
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
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="space-y-1">
                      <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                      <div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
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

  if (error && !deleteConfirm.show) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-red-600">
        <p className="mb-4">Error: {error}</p>
        <button
          onClick={fetchHosts}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 transition"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-300">Show</span>
          <select 
            value={entriesPerPage}
            onChange={(e) => handleEntriesChange(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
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
            placeholder="Search hosts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 border border-gray-300 dark:border-gray-700  px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
          />
          <button 
            onClick={handleRefresh}
            className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition">
            <Download size={16} />
            Download
          </button>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto text-sm">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-100 dark:bg-gray-800/50 text-xs">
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
                Host
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Mobile
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Subscription Plan
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Status
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                KYC Status
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Referral Points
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
            {paginatedHosts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="px-5 py-8 text-center text-gray-500">
                  {searchTerm ? 'No hosts found matching your search.' : 'No hosts available.'}
                </TableCell>
              </TableRow>
            ) : (
              paginatedHosts.map((host) => (
                <TableRow key={host.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <TableCell className="px-5 py-3 text-start">
                    <input 
                      type="checkbox" 
                      checked={host._selected || false}
                      onChange={(e) => handleSelectHost(host, e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                  </TableCell>
                  
                  <TableCell className="px-5 py-3 text-start">
                    <div>
                      <span className="block font-medium text-gray-800 dark:text-white">{host.name}</span>
                      <span className="block text-xs text-gray-500">{host.email}</span>
                    
                    </div>
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {host.mobile}
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {host.subscription || "No subscription"}
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <Badge
                      size="sm"
                      color={
                        mapStatusToUI(host.status) === "Verified"
                          ? "success"
                          : mapStatusToUI(host.status) === "Pending"
                          ? "warning"
                          : "error"
                      }
                    >
                      {mapStatusToUI(host.status)}
                    </Badge>
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <div className="flex flex-col gap-1">
                      <Badge
                        size="sm"
                        color={
                          host.kyc_status === "verified"
                            ? "success"
                            : host.kyc_status === "pending"
                            ? "warning"
                            : host.kyc_status === "rejected"
                            ? "error"
                            : "default"
                        }
                      >
                        {host.kyc_status ? host.kyc_status.charAt(0).toUpperCase() + host.kyc_status.slice(1).replace('_', ' ') : "Not Submitted"}
                      </Badge>
                    </div>
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <Star size={14} className="text-yellow-500 fill-yellow-500" />
                      <span className="font-medium text-gray-800 dark:text-white">
                        {host.referral_points}
                      </span>
                      <span className="text-xs text-gray-500">points</span>
                    </div>
                    {/* {host.under_referral && (
                      <div className="text-xs text-gray-500 mt-1">
                        Under: {host.under_referral}
                      </div>
                    )} */}
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {new Date(host.created_at).toLocaleDateString()}
                  </TableCell>

                  <TableCell className="px-5 py-5 flex items-center gap-2">
                    <button
                      className="text-gray-500 hover:text-blue-500 transition"
                      title="View"
                      onClick={() => handleView(host)}
                    >
                      <Eye size={16} />
                    </button>
                    <button 
                      className="text-gray-500 hover:text-green-500 transition" 
                      title="Edit"
                      onClick={() => handleEdit(host)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button 
                      className={`transition ${
                        updatingStatus === host.id 
                          ? 'text-gray-400 cursor-not-allowed' 
                          : getStatusColor(host.status) + ' hover:opacity-80'
                      }`}
                      title={getStatusTooltip(host.status)}
                      onClick={() => toggleHostStatus(host)}
                      disabled={updatingStatus === host.id}
                    >
                      {updatingStatus === host.id ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <>
                          {host.status === 'active' ? (
                            <UserCheck size={16} />
                          ) : (
                            <UserX size={16} />
                          )}
                        </>
                      )}
                    </button>
                    <button 
                      className="text-gray-500 hover:text-red-500 transition" 
                      title="Delete"
                      onClick={() => handleDelete(host)}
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
          Showing {filteredHosts.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + entriesPerPage, filteredHosts.length)} of {filteredHosts.length} hosts
        </p>
        <div className="flex items-center gap-2">
          <button 
            className="px-3 py-1 border hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              className={`px-3 py-1 border ${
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
            className="px-3 py-1 border hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
          </button>
        </div>
      </div>

      {selectedHost && modalMode && (
        <HostForm
          host={selectedHost}
          mode={modalMode}
          onClose={handleClose}
          onSave={modalMode === "edit" ? handleSave : undefined}
        />
      )}

      <DeleteConfirmation
        isOpen={deleteConfirm.show}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        isDeleting={isDeleting}
        title="Delete Host"
        description={`Are you sure you want to delete <strong>${deleteConfirm.host?.name}</strong>? This action cannot be undone.`}
        confirmText="Delete Host"
      />
    </div>
  );
}