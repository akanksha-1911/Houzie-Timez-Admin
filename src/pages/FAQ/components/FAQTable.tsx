import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import type { BadgeColor } from "../../../components/ui/badge/Badge";
import { Eye, Pencil, Trash2, Plus, Search, Filter, ChevronLeft, ChevronRight, Loader2, RefreshCw} from "lucide-react";
import FAQForm from "./FAQForm";
import Badge from "../../../components/ui/badge/Badge";
import { faqApi, FAQ } from "../services/faqApi";
import toast from "react-hot-toast";

type ModalMode = "view" | "edit" | "create" | null;

export default function FAQTable() {
  const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0
  });

  // FIX: Make sure you're using the correct token key
  const getToken = () => {
    // Try different possible token keys
    return localStorage.getItem('authToken') || 
           localStorage.getItem('admin_token') || 
           localStorage.getItem('token') || 
           '';
  };

  // Check if user is authenticated
  const checkAuth = () => {
    const token = getToken();
    if (!token) {
      toast.error("Please login first");
      return false;
    }
    return true;
  };

  useEffect(() => {
    fetchFAQs();
  }, [filterStatus, filterCategory, searchQuery, pagination.current_page]);

  const fetchFAQs = async () => {
    const token = getToken();
    if (!token) {
      toast.error("Authentication required");
      return;
    }

    setIsLoading(true);
    try {
      const filters = {
        status: filterStatus !== 'all' ? filterStatus : undefined,
        category: filterCategory !== 'all' ? filterCategory : undefined,
        search: searchQuery.trim() || undefined
      };

      const response = await faqApi.getAllFAQs(
        token,
        pagination.current_page,
        pagination.per_page,
        filters
      );
      
      setFaqs(response.data);
      setPagination({
        current_page: response.current_page,
        last_page: response.last_page,
        per_page: response.per_page,
        total: response.total,
        from: response.from,
        to: response.to
      });
    } catch (error: any) {
      // Check if it's an authentication error
      if (error.message?.includes('unauthenticated') || error.message?.includes('401')) {
        toast.error("Session expired. Please login again.");
        // Optionally redirect to login page
        // window.location.href = '/login';
      } else {
        toast.error(error.message || "Failed to load FAQs");
      }
      console.error("Error fetching FAQs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = (faq: FAQ) => {
    setSelectedFAQ(faq);
    setModalMode("view");
  };

  const handleEdit = (faq: FAQ) => {
    setSelectedFAQ(faq);
    setModalMode("edit");
  };

  const handleCreate = () => {
    setSelectedFAQ(null);
    setModalMode("create");
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this FAQ?")) return;

    if (!checkAuth()) return;

    const token = getToken();
    setIsDeleting(id);
    try {
      await faqApi.deleteFAQ(token, id);
      toast.success("FAQ deleted successfully");
      
      // Refresh the list
      await fetchFAQs();
    } catch (error: any) {
      if (error.message?.includes('unauthenticated') || error.message?.includes('401')) {
        toast.error("Session expired. Please login again.");
      } else {
        toast.error(error.message || "Failed to delete FAQ");
      }
    } finally {
      setIsDeleting(null);
    }
  };

  const handleClose = () => {
    setSelectedFAQ(null);
    setModalMode(null);
  };

  const handleSave = async (faqData: FAQ): Promise<void> => {
    if (!checkAuth()) {
      throw new Error("Authentication required");
    }
    
    const token = getToken();
    
    try {
      if (modalMode === "create") {
        // Prepare create payload
        const createPayload = {
          question: faqData.question,
          answer: faqData.answer,
          category: faqData.category,
          for_user_type: faqData.for_user_type,
        };
        
        await faqApi.createFAQ(token, createPayload);
        toast.success("FAQ created successfully");
        
      } else if (modalMode === "edit") {
        if (!faqData.id) {
          throw new Error("FAQ ID is required for editing");
        }
        
        // Prepare update payload
        const updatePayload = {
          question: faqData.question,
          answer: faqData.answer,
          category: faqData.category,
          for_user_type: faqData.for_user_type,
        };
        
        await faqApi.updateFAQ(token, faqData.id, updatePayload);
        toast.success("FAQ updated successfully");
      }

      // Refresh the list
      await fetchFAQs();
      handleClose();
    } catch (error: any) {
      if (error.message?.includes('unauthenticated') || error.message?.includes('401')) {
        toast.error("Session expired. Please login again.");
        throw new Error("Session expired. Please login again.");
      } else {
        const errorMsg = error.message || "Failed to save FAQ";
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }
    }
  };

  // Rest of the component remains the same...
  const getCategoryColor = (category: string): BadgeColor => {
    const colors: Record<string, BadgeColor> = {
      "General": "info",
      "Payment": "warning",
      "Games": "success",
      "Technical": "error",
      "Account": "primary",
      "Rules": "primary",
      "Prizes": "error"
    };
    return colors[category] || "primary";
  };

  const getCategoryLabel = (category: string) => {
    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  const getUserTypeLabel = (userType: string) => {
    const labels: Record<string, string> = {
      "user": "User",
      "host": "Host",
      "both": "Both"
    };
    return labels[userType] || userType;
  };

  // Get unique categories from FAQs for filter dropdown
  const uniqueCategories = Array.from(new Set(faqs.map(faq => faq.category)))
    .sort()
    .map(category => ({
      value: category,
      label: category
    }));

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= pagination.last_page) {
      setPagination(prev => ({ ...prev, current_page: page }));
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Reset to page 1 when searching
    setPagination(prev => ({ ...prev, current_page: 1 }));
  };

  const handleFilterChange = (filterType: 'status' | 'category', value: string) => {
    if (filterType === 'status') {
      setFilterStatus(value);
    } else {
      setFilterCategory(value);
    }
    // Reset to page 1 when filters change
    setPagination(prev => ({ ...prev, current_page: 1 }));
  };

  return (
    <div className="overflow-hidden border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        {/* Filters - Remove status filter since it's not in API */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
            <span className="text-sm text-gray-600 dark:text-gray-300">Category:</span>
            <select 
              value={filterCategory}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="border border-gray-300 dark:border-gray-700 px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200 min-w-[120px]"
            >
              <option value="all">All Categories</option>
              {uniqueCategories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search + Add FAQ */}
        <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
          <form onSubmit={handleSearch} className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={isLoading}
              className="w-full border border-gray-300 dark:border-gray-700 pl-10 pr-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200 disabled:opacity-50"
            />
          </form>
          <button 
            onClick={handleCreate}
            disabled={isLoading}
            className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={16} />
            Add FAQ
          </button>
          <button
            onClick={fetchFAQs}
            disabled={isLoading}
            className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh FAQs"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && faqs.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading FAQs...</p>
        </div>
      ) : (
        <>
          {/* Table - Remove Status column */}
          <div className="max-w-full overflow-x-auto text-sm">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50 text-xs">
                <TableRow>
                  <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                    Question
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                    Category
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                    User Type
                  </TableCell>
                  <TableCell isHeader className="px-9 py-3 font-medium text-gray-600 text-start">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
                {faqs.map((faq) => (
                  <TableRow key={faq.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <TableCell className="px-5 py-3 text-start">
                      <div>
                        <span className="block font-medium text-gray-800 dark:text-white">
                          {faq.question}
                        </span>
                        <span className="block text-xs text-gray-500 mt-1 line-clamp-2">
                          {faq.answer}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="px-5 py-3">
                      <Badge
                        size="sm"
                        color={getCategoryColor(faq.category)}
                      >
                        {getCategoryLabel(faq.category)}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-5 py-3">
                      <Badge
                        size="sm"
                        color={faq.for_user_type === "both" ? "success" : "primary"}
                      >
                        {getUserTypeLabel(faq.for_user_type)}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-5 py-3 flex items-center gap-2">
                      <button
                        className="text-gray-500 hover:text-blue-500 transition p-1"
                        title="View"
                        onClick={() => handleView(faq)}
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="text-gray-500 hover:text-green-500 transition p-1" 
                        title="Edit"
                        onClick={() => handleEdit(faq)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button 
                        className="text-gray-500 hover:text-red-500 transition p-1" 
                        title="Delete"
                        onClick={() => handleDelete(faq.id)}
                        disabled={isDeleting === faq.id}
                      >
                        {isDeleting === faq.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Empty State */}
          {faqs.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <div className="text-gray-400 dark:text-gray-500 mb-2">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-500 dark:text-gray-400">No FAQs found</p>
              <button
              onClick={handleCreate}
              className = "mt-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
              disabled={isLoading}>
              </button>

            </div>
          )}

          {/* Pagination */}
          {faqs.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-white/[0.05]">
              <p>
                Showing {pagination.from || 0} to {pagination.to || 0} of {pagination.total} FAQs
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(pagination.current_page - 1)}
                  disabled={pagination.current_page === 1}
                  className="flex items-center gap-1 px-3 py-1 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                    let pageNum;
                    if (pagination.last_page <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.current_page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.current_page >= pagination.last_page - 2) {
                      pageNum = pagination.last_page - 4 + i;
                    } else {
                      pageNum = pagination.current_page - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-1 border ${
                          pagination.current_page === pageNum
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => handlePageChange(pagination.current_page + 1)}
                  disabled={pagination.current_page === pagination.last_page}
                  className="flex items-center gap-1 px-3 py-1 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
      
      {(selectedFAQ || modalMode === "create") && (
        <FAQForm
          faq={selectedFAQ}
          mode={modalMode as "view" | "edit" | "create"}
          onClose={handleClose}
          onSave={handleSave}
          token={getToken()} 
        />
      )}
    </div>
  );
}