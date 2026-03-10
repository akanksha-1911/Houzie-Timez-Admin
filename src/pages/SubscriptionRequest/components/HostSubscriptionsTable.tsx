import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import Badge from "../../../components/ui/badge/Badge";
import { Eye, Download, Search, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import HostSubscriptionForm from "./HostSubscriptionForm";
import ApproveModal from "./ApprovalModal";
import RejectModal from "./RejectModal";
import { subscriptionService, SubscriptionRequest } from "../services/subscriptionReqApi";
import { useAuth } from "../../../context/AuthContext";
import { toast } from "react-hot-toast";

// Extended SubscriptionRequest type with selection property
type SubscriptionRequestWithSelection = SubscriptionRequest & {
  _selected?: boolean;
};

interface HostSubscription {
  id: number;
  hostName: string;
  email: string;
  mobile: string;
  currentPlan: string;
  originalPrice: string;
  discountedPrice: string | null;
  discountPercentage: string;
  requestedStartDate: string;
  requestedEndDate: string;
  approvedStartDate: string | null;
  approvedEndDate: string | null;
  status: "Pending" | "Approved" | "Rejected" | "Cancelled";
  adminNotes: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  host_id: number;
  plan_id: number;
  plan_price: string;
}

type ModalMode = "view" | null;

export default function HostSubscriptionsTable() {
  const { token } = useAuth();
  const [selectedSubscription, setSelectedSubscription] = useState<HostSubscription | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<SubscriptionRequestWithSelection | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [subscriptions, setSubscriptions] = useState<SubscriptionRequestWithSelection[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_records: 0,
    per_page: 10,
    has_more: false,
  });
  const [statusCounts, setStatusCounts] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
  });
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchSubscriptions = async (page: number = 1, status?: string, search?: string) => {
    if (!token) {
      setError('No authentication token found');
      return;
    }
    
    try {
      setLoading(true);
      setIsRefreshing(true);
      setError(null);
      
      const response = await subscriptionService.getSubscriptionRequests(
        token,
        status === 'all' ? undefined : status,
        page,
        entriesPerPage,
        search
      );
      
      if (response.status && response.data) {
        // Add selection property to each request
        const requestsWithSelection = response.data.requests.map((request: SubscriptionRequest) => ({
          ...request,
          _selected: false
        }));
        
        setSubscriptions(requestsWithSelection);
        setPagination(response.data.pagination);
        setStatusCounts(response.data.counts);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch subscription requests';
      setError(errorMessage);
      toast.error("Failed to load subscription requests");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions(currentPage, filterStatus !== 'all' ? filterStatus : undefined, searchTerm);
  }, [token, filterStatus, searchTerm, currentPage, entriesPerPage]);

  // Filtered subscriptions for local filtering
  const filteredSubscriptions = subscriptions.filter(subscription => {
    const searchMatch = !searchTerm || 
      subscription.host.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subscription.host.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subscription.host.mobile.includes(searchTerm);
    return searchMatch;
  });

  // Check if all visible subscriptions are selected
  const allSelected = filteredSubscriptions.length > 0 && filteredSubscriptions.every(p => p._selected);
  
  // Check if some visible subscriptions are selected
  const someSelected = filteredSubscriptions.length > 0 && filteredSubscriptions.some(p => p._selected) && !allSelected;

  // Select all checkbox handler
  const handleSelectAll = (checked: boolean) => {
    setSubscriptions(prev => prev.map(p => ({
      ...p,
      _selected: filteredSubscriptions.includes(p) ? checked : p._selected
    })));
  };

  // Individual checkbox handler
  const handleSelectSubscription = (subscription: SubscriptionRequestWithSelection, checked: boolean) => {
    setSubscriptions(prev => prev.map(p =>
      p.id === subscription.id ? { ...p, _selected: checked } : p
    ));
  };

  const getBadgeColor = (status: string): "primary" | "success" | "error" | "warning" | "info" => {
    switch (status) {
      case "approved":
        return "success";
      case "pending":
        return "warning";
      case "rejected":
        return "error";
      case "cancelled":
        return "primary";
      default:
        return "primary";
    }
  };

  const handleView = (subscription: SubscriptionRequestWithSelection) => {
    const uiSubscription: HostSubscription = {
      id: subscription.id,
      hostName: subscription.host.name,
      email: subscription.host.email,
      mobile: subscription.host.mobile,
      currentPlan: subscription.plan.name,
      originalPrice: subscription.original_price,
      discountedPrice: subscription.discounted_price,
      discountPercentage: subscription.discount_percentage,
      requestedStartDate: subscription.requested_start_date,
      requestedEndDate: subscription.requested_end_date,
      approvedStartDate: subscription.approved_start_date,
      approvedEndDate: subscription.approved_end_date,
      status: subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1) as "Pending" | "Approved" | "Rejected" | "Cancelled",
      adminNotes: subscription.admin_notes,
      rejectionReason: subscription.rejection_reason,
      createdAt: subscription.created_at,
      updatedAt: subscription.updated_at,
      host_id: subscription.host_id,
      plan_id: subscription.plan_id,
      plan_price: subscription.plan_price,
    };
    setSelectedSubscription(uiSubscription);
    setModalMode("view");
  };

  const handleClose = () => {
    setSelectedSubscription(null);
    setModalMode(null);
    setSelectedRequest(null);
    setShowApproveModal(false);
    setShowRejectModal(false);
  };

  const handleApproveClick = (subscription: SubscriptionRequestWithSelection) => {
    setSelectedRequest(subscription);
    setShowApproveModal(true);
  };

  const handleRejectClick = (subscription: SubscriptionRequestWithSelection) => {
    setSelectedRequest(subscription);
    setShowRejectModal(true);
  };

  // FIXED: Correctly handle approve request with proper parameter order
  const handleApproveRequest = async (approvedStartDate: string, approvedEndDate: string, adminNotes?: string) => {
    if (!token || !selectedRequest) return;
    
    try {
      const approveData: any = {
        approved_start_date: approvedStartDate,
        approved_end_date: approvedEndDate
      };
      
      if (adminNotes) {
        approveData.admin_notes = adminNotes;
      }

      console.log("Sending approve data:", approveData); // Debug log

      const response = await subscriptionService.approveRequest(token, selectedRequest.id, approveData);
      
      if (response.status) {
        toast.success(response.message || "Subscription request approved successfully");
        fetchSubscriptions(currentPage, filterStatus !== 'all' ? filterStatus : undefined, searchTerm);
        handleClose();
      } else {
        // Handle backend validation errors
        throw { 
          message: response.message || "Failed to approve request",
          errors: response.errors 
        };
      }
    } catch (error) {
      console.error("Error approving request:", error);
      throw error; // Re-throw to be caught in ApproveModal
    }
  };

  const handleRejectRequest = async (rejectionReason?: string) => {
    if (!token || !selectedRequest) return;
    
    try {
      const rejectData: any = {};
      if (rejectionReason) rejectData.rejection_reason = rejectionReason;

      const response = await subscriptionService.rejectRequest(token, selectedRequest.id, rejectData);
      
      if (response.status) {
        toast.success(response.message || "Subscription request rejected successfully");
        fetchSubscriptions(currentPage, filterStatus !== 'all' ? filterStatus : undefined, searchTerm);
        handleClose();
      } else {
        toast.error(response.message || "Failed to reject request");
      }
    } catch (error) {
      console.error("Error rejecting request:", error);
      toast.error("Failed to reject request");
    }
  };

  const handleRefresh = () => {
    fetchSubscriptions(currentPage, filterStatus !== 'all' ? filterStatus : undefined, searchTerm);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleEntriesChange = (value: string) => {
    setEntriesPerPage(Number(value));
    setCurrentPage(1);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Loading skeleton - matching HostTable design
  if (loading || isRefreshing) {
    return (
      <div className="overflow-hidden border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
        {/* Header Controls Skeleton */}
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

        {/* Table Skeleton */}
        <div className="max-w-full overflow-x-auto text-sm">
          <table className="w-full">
            <thead className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50 text-xs">
              <tr>
                <th className="px-5 py-3">
                  <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                {[...Array(6)].map((_, index) => (
                  <th key={index} className="px-5 py-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
              {Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <td className="px-5 py-3">
                    <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  {[...Array(6)].map((_, cellIndex) => (
                    <td key={cellIndex} className="px-5 py-3">
                      <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Skeleton */}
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

  if (error && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-red-600">
        <p className="mb-4">Error: {error}</p>
        <button
          onClick={handleRefresh}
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
      {/* Header Controls - matching HostTable design */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        {/* Entries per page - matching HostTable */}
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

        {/* Filters and Search */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Status Filter */}
          <select 
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-300 dark:border-gray-700 px-2 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending ({statusCounts.pending})</option>
            <option value="approved">Approved ({statusCounts.approved})</option>
            <option value="rejected">Rejected ({statusCounts.rejected})</option>
            <option value="cancelled">Cancelled ({statusCounts.cancelled})</option>
          </select>

          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email or mobile..."
              className="w-full pl-10 border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>

          {/* Action Buttons */}
          <button 
            onClick={handleRefresh}
            className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          
          <button className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition">
            <Download size={16} />
            Export
          </button>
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
                Host Name
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Plan & Price
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Requested Dates
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Status
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Requested On
              </TableCell>
              <TableCell isHeader className="px-9 py-3 font-medium text-gray-600 text-start">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
            {filteredSubscriptions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="px-5 py-8 text-center text-gray-500 dark:text-gray-400">
                  {searchTerm ? 'No subscription requests found matching your search.' : 'No subscription requests available.'}
                </TableCell>
              </TableRow>
            ) : (
              filteredSubscriptions.map((subscription) => (
                <TableRow key={subscription.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  {/* Checkbox */}
                  <TableCell className="px-5 py-3 text-start">
                    <input 
                      type="checkbox" 
                      checked={subscription._selected || false}
                      onChange={(e) => handleSelectSubscription(subscription, e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                  </TableCell>

                  {/* Host Details */}
                  <TableCell className="px-5 py-3 text-start">
                    <div>
                      <span className="block font-medium text-gray-800 dark:text-white">
                        {subscription.host.name}
                      </span>
                    </div>
                  </TableCell>

                  {/* Plan & Price */}
                  <TableCell className="px-5 py-3">
                    <div>
                      <span className="block font-medium text-gray-800 dark:text-white">
                        {subscription.plan.name}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        {subscription.discounted_price ? (
                          <>
                            <span className="text-sm line-through text-gray-400">
                              ₹{subscription.original_price}
                            </span>
                            <span className="text-sm font-semibold text-green-600">
                              ₹{subscription.discounted_price}
                            </span>
                          </>
                        ) : (
                          <span className="text-sm font-semibold text-gray-800 dark:text-gray-300">
                            ₹{subscription.original_price}
                          </span>
                        )}
                      </div>
                      {/* {subscription.discount_percentage && subscription.discount_percentage !== "0" && (
                        <span className="text-xs text-green-600 font-medium">
                          {subscription.discount_percentage}% off
                        </span>
                      )} */}
                    </div>
                  </TableCell>

                  {/* Requested Dates */}
                <TableCell className="px-5 py-3">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 min-w-[35px]">From:</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {formatDate(subscription.requested_start_date)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 min-w-[35px]">To:</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {formatDate(subscription.requested_end_date)}
                      </span>
                    </div>
                  </div>
                </TableCell>

                  {/* Status */}
                  <TableCell className="px-5 py-3">
                    <div className="space-y-1">
                      <Badge
                        size="sm"
                        color={getBadgeColor(subscription.status)}
                      >
                        {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                      </Badge>
                      {subscription.approved_at && (
                        <div className="text-xs text-gray-500">
                          {formatDateTime(subscription.approved_at)}
                        </div>
                      )}
                      {subscription.rejected_at && (
                        <div className="text-xs text-gray-500">
                          {formatDateTime(subscription.rejected_at)}
                        </div>
                      )}
                    </div>
                  </TableCell>

                  {/* Requested On */}
                  <TableCell className="px-5 py-3">
                    <div className="space-y-1">
                      <span className="block text-gray-600 dark:text-gray-400">
                        {formatDate(subscription.created_at)}
                      </span>
                      {subscription.admin && (
                        <span className="block text-xs text-gray-500">
                          By: {subscription.admin.name}
                        </span>
                      )}
                    </div>
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        className="text-gray-500 hover:text-blue-500 transition p-1"
                        title="View Details"
                        onClick={() => handleView(subscription)}
                      >
                        <Eye size={16} />
                      </button>
                      
                      {subscription.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleApproveClick(subscription)}
                            className="text-green-500 hover:text-green-700 transition p-1"
                            title="Approve Request"
                          >
                            <CheckCircle size={16} />
                          </button>
                          <button
                            onClick={() => handleRejectClick(subscription)}
                            className="text-red-500 hover:text-red-700 transition p-1"
                            title="Reject Request"
                          >
                            <XCircle size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Table Footer - matching HostTable design */}
      <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400 gap-3 border-t border-gray-100 dark:border-white/[0.05]">
        <p>
          Showing {filteredSubscriptions.length === 0 ? 0 : ((currentPage - 1) * entriesPerPage) + 1} to{" "}
          {Math.min(currentPage * entriesPerPage, pagination.total_records)} of{" "}
          {pagination.total_records} requests
        </p>
        <div className="flex items-center gap-2">
          <button 
            className="px-3 py-1 border hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map(page => (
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
            disabled={currentPage === pagination.total_pages || pagination.total_pages === 0}
          >
            Next
          </button>
        </div>
      </div>

      {/* Host Subscription Form Modal (View Only) */}
      {modalMode === "view" && selectedSubscription && (
        <HostSubscriptionForm
          subscription={selectedSubscription}
          mode="view"
          onClose={handleClose}
        />
      )}

      {/* Approve Modal */}
      {showApproveModal && selectedRequest && (
        <ApproveModal
          request={selectedRequest}
          onClose={handleClose}
          onApprove={handleApproveRequest}
        />
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedRequest && (
        <RejectModal
          request={selectedRequest}
          onClose={handleClose}
          onReject={handleRejectRequest}
        />
      )}
    </div>
  );
}