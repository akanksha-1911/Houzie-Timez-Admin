import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import Badge from "../../../components/ui/badge/Badge";
import { Plus, Check, RefreshCw, Star, Eye, Trash2, Edit } from "lucide-react";
import PlanForm from "./CreatePlansForm";
import { useAuth } from "../../../context/AuthContext";
import { SubscriptionPlan, subscriptionPlansApi } from "../services/subscriptionApi";
import DeleteConfirmation from "../../../components/common/DeleteConfirmation";

// Extended SubscriptionPlan type with selection property
type SubscriptionPlanWithSelection = SubscriptionPlan & {
  _selected?: boolean;
};

type ModalMode = "view" | "create" | "edit" | null;

export default function HostPlansTable() {
  const [plans, setPlans] = useState<SubscriptionPlanWithSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanWithSelection | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterDuration, setFilterDuration] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [, setError] = useState<string | null>(null);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isDeleting, setIsDeleting] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    show: boolean; 
    plan: SubscriptionPlanWithSelection | null
  }>({
    show: false,
    plan: null
  });

  const { getToken } = useAuth();

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setIsRefreshing(true);
      setError(null);
      const token = getToken();

      if (!token) {
        throw new Error('No authentication token found');
      }

      const plansData = await subscriptionPlansApi.getAllPlans(token);
      
      // Handle the API response structure properly
      if (plansData && typeof plansData === 'object' && !Array.isArray(plansData)) {
        const apiData = plansData as any;
        
        if ('data' in apiData && apiData.data) {
          if (apiData.data && typeof apiData.data === 'object' && 'data' in apiData.data && Array.isArray(apiData.data.data)) {
            const plansWithSelection = apiData.data.data.map((plan: SubscriptionPlan) => ({
              ...plan,
              _selected: false
            }));
            setPlans(plansWithSelection);
          } else if (Array.isArray(apiData.data)) {
            const plansWithSelection = apiData.data.map((plan: SubscriptionPlan) => ({
              ...plan,
              _selected: false
            }));
            setPlans(plansWithSelection);
          } else {
            console.warn('Unexpected data structure:', apiData.data);
            setPlans([]);
          }
        } else if (Array.isArray(apiData)) {
          const plansWithSelection = apiData.map((plan: SubscriptionPlan) => ({
            ...plan,
            _selected: false
          }));
          setPlans(plansWithSelection);
        } else {
          console.warn('Unexpected API response format:', apiData);
          setPlans([]);
        }
      } else if (Array.isArray(plansData)) {
        const plansWithSelection = plansData.map((plan: SubscriptionPlan) => ({
          ...plan,
          _selected: false
        }));
        setPlans(plansWithSelection);
      } else {
        console.warn('Invalid API response:', plansData);
        setPlans([]);
      }
    } catch (err) {
      console.error('Error fetching subscription plans:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch subscription plans');
      setPlans([]);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  // Filter plans
  const filteredPlans = Array.isArray(plans) ? plans.filter(plan => {
    if (!plan) return false;
    
    const statusMatch = filterStatus === "all" || 
      (filterStatus === "active" && plan.is_active) ||
      (filterStatus === "inactive" && !plan.is_active);
    
    const durationMatch = filterDuration === "all" || 
      (plan.duration && plan.duration === filterDuration);
    
    const searchMatch = searchTerm === "" || 
      (plan.name && plan.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (plan.description && plan.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (Array.isArray(plan.features) && plan.features.some(feature => 
        feature && feature.toLowerCase().includes(searchTerm.toLowerCase())
      ));
    
    return statusMatch && durationMatch && searchMatch;
  }) : [];

  // Sort plans by sort_order then by created_at
  const sortedPlans = [...filteredPlans].sort((a, b) => {
    if (a.sort_order !== b.sort_order) {
      return (a.sort_order || 0) - (b.sort_order || 0);
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  // Pagination
  const totalPages = Math.ceil(sortedPlans.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const paginatedPlans = sortedPlans.slice(startIndex, startIndex + entriesPerPage);

  // Check if all visible plans are selected
  const allSelected = paginatedPlans.length > 0 && paginatedPlans.every(p => p._selected);
  
  // Check if some visible plans are selected
  const someSelected = paginatedPlans.length > 0 && paginatedPlans.some(p => p._selected) && !allSelected;

  // Select all checkbox handler
  const handleSelectAll = (checked: boolean) => {
    setPlans(prev => prev.map(p => ({
      ...p,
      _selected: sortedPlans.includes(p) ? checked : p._selected
    })));
  };

  // Individual checkbox handler
  const handleSelectPlan = (plan: SubscriptionPlanWithSelection, checked: boolean) => {
    setPlans(prev => prev.map(p =>
      p.id === plan.id ? { ...p, _selected: checked } : p
    ));
  };

  // Get unique durations for filter
  const uniqueDurations = Array.isArray(plans) 
    ? Array.from(new Set(plans
        .filter(plan => plan && plan.duration)
        .map(plan => plan.duration)
      ))
    : [];

  const handleView = (plan: SubscriptionPlanWithSelection) => {
    setSelectedPlan(plan);
    setModalMode("view");
  };

  const handleEdit = (plan: SubscriptionPlanWithSelection) => {
    setSelectedPlan(plan);
    setModalMode("edit");
  };

  const handleCreate = () => {
    setSelectedPlan(null);
    setModalMode("create");
  };

  const handleClose = () => {
    setSelectedPlan(null);
    setModalMode(null);
  };

  const handleSave = async () => {
    try {
      await fetchPlans();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh plans');
    }
  };

  const handleDelete = async (plan: SubscriptionPlanWithSelection) => {
    setDeleteConfirm({ show: true, plan });
  };

  // Add confirmDelete function
  const confirmDelete = async () => {
    if (!deleteConfirm.plan) return;

    setIsDeleting(true);
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      await subscriptionPlansApi.deletePlan(token, deleteConfirm.plan.id);
      
      // Remove the deleted plan from state
      setPlans(prev => prev.filter(p => p.id !== deleteConfirm.plan!.id));
      
      // Adjust pagination if needed
      if (filteredPlans.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
      
    } catch (err) {
      console.error('Error deleting plan:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete plan';
      setError(errorMessage);
      
      // if (typeof window !== 'undefined' && window.toast) {
      //   window.toast.error(errorMessage);
      // }
    } finally {
      setIsDeleting(false);
      setDeleteConfirm({ show: false, plan: null });
    }
  };

  // Add cancelDelete function
  const cancelDelete = () => {
    setDeleteConfirm({ show: false, plan: null });
  };

  const formatPrice = (price: string) => {
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
      }).format(parseFloat(price));
    } catch (err) {
      return `₹${price}`;
    }
  };

  const getDurationLabel = (duration: string, value: number): string => {
    return `${value} ${duration}${value > 1 ? 's' : ''}`;
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleEntriesChange = (value: string) => {
    setEntriesPerPage(Number(value));
    setCurrentPage(1);
  };

  // Loading skeleton - matching HostTable's loading state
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
                <th className="px-5 py-3">
                  <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                {[...Array(5)].map((_, index) => (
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
                  {[...Array(5)].map((_, cellIndex) => (
                    <td key={cellIndex} className="px-5 py-3">
                      <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    </td>
                  ))}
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

        {/* Search and Actions - matching HostTable */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search plans..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-64 border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
          />
          
          {/* Additional Filters */}
          <div className="flex items-center gap-2">
            <select 
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-gray-300 dark:border-gray-700 px-2 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            
            <select 
              value={filterDuration}
              onChange={(e) => {
                setFilterDuration(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-gray-300 dark:border-gray-700 px-2 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Durations</option>
              {uniqueDurations.map(duration => (
                <option key={duration} value={duration}>
                  {duration && typeof duration === 'string' 
                    ? duration.charAt(0).toUpperCase() + duration.slice(1)
                    : duration}
                </option>
              ))}
            </select>
          </div>

          <button 
            onClick={() => {
              fetchPlans();
              setCurrentPage(1);
            }}
            className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          
          <button 
            onClick={handleCreate}
            className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 transition"
          >
            <Plus size={16} />
            Create Plan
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
                Plan Name
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Price
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Duration
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Features
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Status
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
            {paginatedPlans.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="px-5 py-8 text-center text-gray-500">
                  {searchTerm ? 'No plans found matching your search.' : 'No subscription plans available.'}
                </TableCell>
              </TableRow>
            ) : (
              paginatedPlans.map((plan) => (
                <TableRow 
                  key={plan.id} 
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                >
                  {/* Checkbox */}
                  <TableCell className="px-5 py-3 text-start">
                    <input 
                      type="checkbox" 
                      checked={plan._selected || false}
                      onChange={(e) => handleSelectPlan(plan, e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </TableCell>

                  {/* Plan Name */}
                  <TableCell className="px-5 py-3 text-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-800 dark:text-white">
                          {plan.name || 'Unnamed Plan'}
                        </span>
                        {plan.is_popular && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                            <Star size={10}/> Popular
                          </span>
                        )}
                      </div>
                      {/* <span className="block text-xs text-gray-500 mt-0.5">
                        {plan.description || 'No description'}
                      </span> */}
                    </div>
                  </TableCell>

                  {/* Price */}
                  <TableCell className="px-5 py-3">
                    <div>
                      <div className="font-medium text-gray-800 dark:text-white">
                        {formatPrice(plan.original_price)}
                      </div>
                      {plan.has_discount && plan.discounted_price && parseFloat(plan.discounted_price) < parseFloat(plan.original_price) && (
                        <div className="text-sm text-gray-500 line-through mt-0.5">
                          {formatPrice(plan.discounted_price)}
                        </div>
                      )}
                    </div>
                  </TableCell>

                  {/* Duration */}
                  <TableCell className="px-5 py-3">
                    <div>
                      <div className="text-gray-600 dark:text-gray-400 font-medium">
                        {plan.duration && plan.duration_value 
                          ? getDurationLabel(plan.duration, plan.duration_value)
                          : 'N/A'}
                      </div>
                    </div>
                  </TableCell>

                  {/* Features */}
                  <TableCell className="px-5 py-3">
                    <div className="max-w-xs">
                      {Array.isArray(plan.features) && plan.features.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {plan.features.slice(0, 2).map((feature, index) => (
                            <span 
                              key={index}
                              className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded dark:bg-blue-900/30 dark:text-blue-300"
                            >
                              <Check size={10} /> {feature || `Feature ${index + 1}`}
                            </span>
                          ))}
                          {plan.features.length > 2 && (
                            <span className="text-xs text-gray-500">
                              +{plan.features.length - 2} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500">No features</span>
                      )}
                    </div>
                  </TableCell>

                  {/* Status */}
                  <TableCell className="px-5 py-3">
                    <Badge
                      size="sm"
                      color={plan.is_active ? "success" : "error"}
                    >
                      {plan.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>

                  {/* Actions - Added Edit icon next to View icon */}
                  <TableCell className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        className="text-gray-500 hover:text-blue-500 transition p-1"
                        title="View Details"
                        onClick={() => handleView(plan)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="text-gray-500 hover:text-green-600 transition p-1"
                        title="Edit Plan"
                        onClick={() => handleEdit(plan)}
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        className="text-gray-500 hover:text-red-500 transition p-1" 
                        title="Delete Plan"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(plan);
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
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
          Showing {sortedPlans.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + entriesPerPage, sortedPlans.length)} of {sortedPlans.length} plans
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

      {/* Plan Form Modal */}
      {(selectedPlan || modalMode === "create") && (
        <PlanForm
          plan={selectedPlan}
          mode={modalMode as "view" | "create" | "edit"}
          onClose={handleClose}
          onSave={handleSave}
        />
      )}
      <DeleteConfirmation
        isOpen={deleteConfirm.show}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        isDeleting={isDeleting}
        title="Delete Plan"
        description={`Are you sure you want to delete <strong>${deleteConfirm.plan?.name}</strong>? This action cannot be undone.`}
        confirmText="Delete Plan"
      />
    </div>
  );
}