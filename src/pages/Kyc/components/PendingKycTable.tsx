// src/components/kyc/PendingKycTable.tsx
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import type { BadgeColor } from "../../../components/ui/badge/Badge";
import { Eye, Check, X, Search, Filter, RefreshCw } from "lucide-react";
import Badge from "../../../components/ui/badge/Badge";
import KYCDetailModal from "../components/KYCDetailModal";
import type { KYCRequest, KYCUpdateRequest } from "../services/kycApi";
import { kycApi } from "../services/kycApi";
import { useAuth } from "../../../context/AuthContext"; 

type ModalMode = "view" | "action" | null;

export default function PendingKycTable() {
  const [kycRequests, setKycRequests] = useState<KYCRequest[]>([]);
  const [selectedKYC, setSelectedKYC] = useState<KYCRequest | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  
  const { getToken, isAuthenticated } = useAuth();

  const fetchPendingKYC = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = getToken();
      if (!token || !isAuthenticated) {
        throw new Error('Authentication required. Please login again.');
      }
      
      const data = await kycApi.getPendingKYC(token);
      setKycRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch KYC requests');
      console.error('Error fetching KYC requests:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchPendingKYC();
    } else {
      setError('Authentication required. Please login.');
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const handleStatusUpdate = async (hostId: number, updateData: KYCUpdateRequest) => {
    try {
      const token = getToken();
      if (!token || !isAuthenticated) {
        throw new Error('Authentication required');
      }
      
      const response = await kycApi.updateKYCStatus(token, hostId, updateData);
      
      // Update the local state with the updated host data
      setKycRequests(prev => 
        prev.map(kyc => 
          kyc.id === hostId 
            ? { ...kyc, kyc_status: updateData.kyc_status, updated_at: new Date().toISOString() }
            : kyc
        )
      );
      
      return response;
    } catch (err) {
      throw err;
    }
  };

  const handleView = (kyc: KYCRequest) => {
    setSelectedKYC(kyc);
    setModalMode("view");
  };

  const handleApprove = (kyc: KYCRequest) => {
    setSelectedKYC(kyc);
    setModalMode("action");
  };

  const handleReject = (kyc: KYCRequest) => {
    setSelectedKYC(kyc);
    setModalMode("action");
  };

  const handleClose = () => {
    setSelectedKYC(null);
    setModalMode(null);
  };


  const filteredKYC = kycRequests.filter(kyc => {
    const searchMatch = 
      kyc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kyc.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kyc.mobile.includes(searchQuery) ||
      kyc.username.toLowerCase().includes(searchQuery.toLowerCase());
    
    const statusMatch = filterStatus === "all" || kyc.kyc_status === filterStatus;
    
    return searchMatch && statusMatch;
  });

  const getStatusColor = (status: string): BadgeColor => {
    switch (status) {
      case "pending": return "warning";
      case "approved": return "success";
      case "rejected": return "error";
      default: return "primary";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending": return "Pending";
      case "approved": return "Approved";
      case "rejected": return "Rejected";
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 p-8 text-center">
        <div className="text-red-500 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Authentication Required</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4">Please login to access KYC requests</p>
        <button
          onClick={() => window.location.href = '/login'}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Go to Login
        </button>
      </div>
    );
  }

  if (error && !isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 p-8 text-center">
        <div className="text-red-500 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Error Loading KYC Requests</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
        <button
          onClick={fetchPendingKYC}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-gray-800">
        {/* Filters */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
            <span className="text-sm text-gray-600 dark:text-gray-300">Status:</span>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Search and Refresh */}
        <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or mobile..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-700 rounded-md pl-10 pr-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          <button
            onClick={fetchPendingKYC}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
            title="Refresh"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400">Loading KYC requests...</span>
        </div>
      )}

      {/* Table */}
      {!isLoading && (
        <div className="max-w-full overflow-x-auto text-sm">
          <Table>
            <TableHeader className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-xs">
              <TableRow>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Host
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Contact
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  KYC Status
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Submitted On
                </TableCell>
                <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800 text-[13px]">
              {filteredKYC.map((kyc) => (
                <TableRow key={kyc.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <TableCell className="px-5 py-3 text-start">
                    <div className="flex items-center space-x-3">
                      <img
                        src={`${import.meta.env.VITE_API_BASE_URL || 'https://tambolatime.co.in/public/api'}/${kyc.profile_image}`}
                        alt={kyc.name}
                        className="w-10 h-10 rounded-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/40';
                        }}
                      />
                      <div>
                        <span className="block font-medium text-gray-800 dark:text-white">
                          {kyc.name}
                        </span>
                        <span className="block text-xs text-gray-500">
                          @{kyc.username}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <div>
                      <span className="block text-gray-800 dark:text-white">
                        {kyc.email}
                      </span>
                      <span className="block text-xs text-gray-500">
                        {kyc.mobile}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <Badge
                      size="sm"
                      color={getStatusColor(kyc.kyc_status)}
                    >
                      {getStatusLabel(kyc.kyc_status)}
                    </Badge>
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {formatDate(kyc.created_at)}
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        className="text-gray-500 hover:text-blue-500 transition"
                        title="View Details"
                        onClick={() => handleView(kyc)}
                      >
                        <Eye size={16} />
                      </button>
                      {kyc.kyc_status === "pending" && (
                        <>
                          <button 
                            className="text-gray-500 hover:text-green-600 transition" 
                            title="Approve KYC"
                            onClick={() => handleApprove(kyc)}
                          >
                            <Check size={16} />
                          </button>
                          <button 
                            className="text-gray-500 hover:text-red-600 transition" 
                            title="Reject KYC"
                            onClick={() => handleReject(kyc)}
                          >
                            <X size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredKYC.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 dark:text-gray-500 mb-2">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c1.046 0 1.875-.832 1.875-1.875V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
            </svg>
          </div>
          <p className="text-gray-500 dark:text-gray-400">No KYC requests found</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            {searchQuery || filterStatus !== "all" ? "Try adjusting your search or filters" : "All KYC requests have been processed"}
          </p>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && filteredKYC.length > 0 && (
        <div className="flex items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400">
          <p>Showing {filteredKYC.length} of {kycRequests.length} KYC requests</p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 border rounded-md hover:bg-gray-100 dark:hover:bg-gray-800">
              Previous
            </button>
            <button className="px-3 py-1 border rounded-md bg-blue-600 text-white">
              1
            </button>
            <button className="px-3 py-1 border rounded-md hover:bg-gray-100 dark:hover:bg-gray-800">
              Next
            </button>
          </div>
        </div>
      )}

      {/* KYC Detail Modal */}
      {selectedKYC && modalMode && (
        <KYCDetailModal
          kyc={selectedKYC}
          mode={modalMode}
          onClose={handleClose}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
}