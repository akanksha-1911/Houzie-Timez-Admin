// ClaimsPatternTables.tsx
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import type { BadgeColor } from "../../../components/ui/badge/Badge";
import { Eye, Pencil, Trash2, Plus, Search, Filter, RefreshCw , UserCheck, UserX } from "lucide-react";
import Badge from "../../../components/ui/badge/Badge";
import { useAuth } from "../../../context/AuthContext";
import { patternsApi, Pattern } from "../services/patternsApi";
import PatternForm from "./ViewPatternModal";
import EditPatternModal from "./EditPatternModal";
import DeleteConfirmation from "../../../components/common/DeleteConfirmation";
import BulkPatternsConfirmation from "./BulkPatternsConfirmation"; 

type ModalMode = "view" | "edit" | "create" | null;
type PatternWithSelection = Pattern & {
  _selected?: boolean;
};

export default function ClaimsPatternTables() {
  const [patterns, setPatterns] = useState<PatternWithSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<PatternWithSelection | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; pattern: PatternWithSelection | null }>({ 
    show: false, 
    pattern: null 
  });
  const [isDeleting, setIsDeleting] = useState(false);
  
  // New state for bulk samples confirmation
  const [bulkSamplesConfirm, setBulkSamplesConfirm] = useState({
    show: false,
    isCreating: false
  });

  const { getToken } = useAuth();

  // Fetch patterns from API
  const fetchPatterns = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await patternsApi.getAllPatterns(token);
      // Add selection property to each pattern
      const patternsWithSelection = response.data.map(pattern => ({
        ...pattern,
        _selected: false
      }));
      setPatterns(patternsWithSelection);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch patterns');
      console.error('Error fetching patterns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatterns();
  }, []);

  // Reset to page 1 when filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterType, searchQuery]);

  // Filter patterns based on filters and search
  const filteredPatterns = patterns.filter(pattern => {
    const statusMatch = filterStatus === "all" || 
      (filterStatus === "active" && pattern.is_active) ||
      (filterStatus === "inactive" && !pattern.is_active);
    
    const typeMatch = filterType === "all" || pattern.pattern_logic.logic_type === filterType;
    
    const searchMatch = pattern.pattern_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      pattern.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    return statusMatch && typeMatch && searchMatch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredPatterns.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const paginatedPatterns = filteredPatterns.slice(startIndex, startIndex + entriesPerPage);

  // Check if all visible patterns are selected
  const allSelected = paginatedPatterns.length > 0 && paginatedPatterns.every(p => p._selected);
  
  // Check if some visible patterns are selected
  const someSelected = paginatedPatterns.length > 0 && paginatedPatterns.some(p => p._selected) && !allSelected;

  // Select all checkbox handler
  const handleSelectAll = (checked: boolean) => {
    setPatterns(prev => prev.map(p => ({
      ...p,
      _selected: filteredPatterns.includes(p) ? checked : p._selected
    })));
  };

  // Individual checkbox handler
  const handleSelectPattern = (pattern: PatternWithSelection, checked: boolean) => {
    setPatterns(prev => prev.map(p =>
      p.id === pattern.id ? { ...p, _selected: checked } : p
    ));
  };

  const handleView = (pattern: PatternWithSelection) => {
    setSelectedPattern(pattern);
    setModalMode("view");
  };

  const handleEdit = (pattern: PatternWithSelection) => {
    setSelectedPattern(pattern);
    setModalMode("edit");
  };

  const handleCreate = () => {
    setSelectedPattern(null);
    setModalMode("create");
  };

  // New function to handle confirmed bulk samples creation
  const confirmCreateBulkSamples = async () => {
    setBulkSamplesConfirm(prev => ({ ...prev, isCreating: true }));
    
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      await patternsApi.createBulkSamples(token);
      await fetchPatterns();

      console.log("Sample patterns created successfully");
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create sample patterns';
      setError(errorMessage);
      console.error('Error creating sample patterns:', err);
    } finally {
      setBulkSamplesConfirm({
        show: false,
        isCreating: false
      });
    }
  };

  // New function to cancel bulk samples creation
  const cancelCreateBulkSamples = () => {
    setBulkSamplesConfirm({
      show: false,
      isCreating: false
    });
  };

  // Delete pattern function
  const handleDelete = (pattern: PatternWithSelection) => {
    setDeleteConfirm({ show: true, pattern });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.pattern) return;

    setIsDeleting(true);
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      await patternsApi.deletePattern(token, deleteConfirm.pattern.id);

      setPatterns(prev => prev.filter(p => p.id !== deleteConfirm.pattern!.id));
   
      if (paginatedPatterns.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
      
      setError(null);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete pattern');
      console.error('Error deleting pattern:', err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirm({ show: false, pattern: null });
    }
  };

  const togglePatternStatus = async (pattern: PatternWithSelection) => {
    setUpdatingStatus(pattern.id);
    setError(null);
    
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const updatedPattern = await patternsApi.togglePatternStatus(token, pattern.id, !pattern.is_active);

      setPatterns(prev => prev.map(p => 
        p.id === pattern.id ? updatedPattern : p
      ));
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle pattern status');
      console.error('Error toggling pattern status:', err);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ show: false, pattern: null });
  };

  const handleClose = () => {
    setSelectedPattern(null);
    setModalMode(null);
  };

  const handleSave = async (savedPattern: Pattern) => {
    console.log("Pattern saved:", savedPattern);
    await fetchPatterns();
    handleClose();
  };

  const handleRefresh = () => {
    fetchPatterns();
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleEntriesChange = (value: string) => {
    const newEntriesPerPage = Number(value);
    setEntriesPerPage(newEntriesPerPage);
    setCurrentPage(1);
    
    const newTotalPages = Math.ceil(filteredPatterns.length / newEntriesPerPage);
    if (currentPage > newTotalPages) {
      setCurrentPage(newTotalPages || 1);
    }
  };

  const getLogicTypeColor = (type: string): BadgeColor => {
    switch (type) {
      case "row_complete": return "success";
      case "position_based": return "info";
      case "all_numbers": return "warning";
      case "count_based": return "primary";
      case "number_based": return "light";
      case "number_range": return "error";
      default: return "primary";
    }
  };

  const getLogicTypeLabel = (type: string) => {
    const typeMap: { [key: string]: string } = {
      "all_numbers": "All Numbers",
      "count_based": "Count Based",
      "row_complete": "Row Complete",
      "position_based": "Position Based",
      "number_based": "Number Based",
      "number_range": "Number Range",
    };
    return typeMap[type] || type;
  };

  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
        {/* Header Controls Skeleton */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
          {/* Entries per page */}
          <div className="flex items-center gap-2">
            <div className="h-4 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-6 w-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-4 w-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
          </div>

          {/* Search + Actions */}
          <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
            <div className="relative w-full sm:w-64">
              <div className="h-8 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
            <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-8 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
        </div>

        {/* Table Skeleton */}
        <div className="max-w-full overflow-x-auto text-sm">
          <table className="w-full">
            <thead className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50 text-xs">
              <tr>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 text-start">
                  <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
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
                    <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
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

        {/* Pagination Skeleton */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400 gap-3">
          <div className="h-4 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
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
          onClick={fetchPatterns}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        {/* Entries per page */}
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
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
           
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 dark:border-gray-700 px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 dark:border-gray-700 px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Types</option>
              <option value="row_complete">Row Complete</option>
              <option value="position_based">Position Based</option>
              <option value="all_numbers">All Numbers</option>
              <option value="count_based">Count Based</option>
              <option value="number_based">Number Based</option>
              <option value="number_range">Number Range</option>
            </select>
          </div>
        </div>

        {/* Search + Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search patterns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-700 pl-10 pr-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          <button 
            onClick={handleRefresh}
            className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          {/* <button 
            onClick={handleCreateBulkSamples}
            disabled={loading}
            className="flex items-center gap-1 bg-green-600 text-white px-3 py-1.5 text-sm hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <Plus size={16} />
            Add Bulk Samples
          </button> */}
          <button 
            onClick={handleCreate}
            className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 transition"
          >
            <Plus size={16} />
            Add Pattern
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
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Pattern Name
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Description
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Logic Type
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Status
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Created Date
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
            {paginatedPatterns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="px-5 py-8 text-center text-gray-500">
                  {searchQuery || filterStatus !== "all" || filterType !== "all" 
                    ? 'No patterns found matching your criteria.' 
                    : 'No patterns available.'}
                </TableCell>
              </TableRow>
            ) : (
              paginatedPatterns.map((pattern) => (
                <TableRow key={pattern.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <TableCell className="px-5 py-3 text-start">
                    <input 
                      type="checkbox" 
                      checked={pattern._selected || false}
                      onChange={(e) => handleSelectPattern(pattern, e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                  </TableCell>
                  
                  <TableCell className="px-5 py-3 text-start">
                    <span className="block font-medium text-gray-800 dark:text-white">{pattern.pattern_name}</span>
                  </TableCell>

                  <TableCell className="px-5 py-3 text-start">
                    <span className="block text-gray-600 dark:text-gray-300">{pattern.description}</span>
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <Badge size="sm" color={getLogicTypeColor(pattern.pattern_logic.logic_type)}>{getLogicTypeLabel(pattern.pattern_logic.logic_type)} </Badge>
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <Badge size="sm" color={pattern.is_active ? "success" : "light"}>{pattern.is_active ? "Active" : "Inactive"}</Badge>
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-300">
                    {new Date(pattern.created_at).toLocaleDateString()}
                  </TableCell>

                  <TableCell className="px-5 py-3 flex items-center gap-2">
                    <button className="text-gray-500 hover:text-blue-500 transition" title="View" onClick={() => handleView(pattern)} >
                      <Eye size={16} />
                    </button>
                    <button className="text-gray-500 hover:text-green-500 transition" title="Edit" onClick={() => handleEdit(pattern)} >
                      <Pencil size={16} />
                    </button>
                    <button className="text-gray-500 hover:text-red-500 transition" title="Delete" onClick={() => handleDelete(pattern)}>
                      <Trash2 size={16} />
                    </button>

                    <button 
                      className={`flex items-center gap-1 transition ${
                        updatingStatus === pattern.id 
                          ? 'text-gray-400 cursor-not-allowed' 
                          : 'text-gray-500 hover:opacity-80'
                      }`}
                      title={pattern.is_active ? 'Deactivate Pattern' : 'Activate Pattern'}
                      onClick={() => togglePatternStatus(pattern)}
                      disabled={updatingStatus === pattern.id}
                    >
                      {updatingStatus === pattern.id ? (
                        <RefreshCw size={14} className="animate-spin" />
                      ) : (
                        <>
                          {pattern.is_active ? (
                            <UserCheck size={14} />
                          ) : (
                            <UserX size={14} />
                          )}
                        </>
                      )}
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400 gap-3">
        <p>
          Showing {filteredPatterns.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + entriesPerPage, filteredPatterns.length)} of {filteredPatterns.length} patterns
        </p>
        
        {totalPages > 0 && (
          <div className="flex items-center gap-1">
            <button 
              className="px-3 py-1 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            
            {/* Show limited page numbers for better UX */}
            {(() => {
              const pages = [];
              const maxVisiblePages = 5;
              
              let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
              let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
              
              // Adjust start page if we're near the end
              if (endPage - startPage + 1 < maxVisiblePages) {
                startPage = Math.max(1, endPage - maxVisiblePages + 1);
              }
              
              // First page and ellipsis
              if (startPage > 1) {
                pages.push(
                  <button
                    key={1}
                    className={`px-3 py-1 border border-gray-300 dark:border-gray-600 ${
                      1 === currentPage
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                    onClick={() => handlePageChange(1)}
                  >
                    1
                  </button>
                );
                
                if (startPage > 2) {
                  pages.push(
                    <span key="ellipsis1" className="px-2">...</span>
                  );
                }
              }
              
              // Page numbers
              for (let page = startPage; page <= endPage; page++) {
                pages.push(
                  <button
                    key={page}
                    className={`px-3 py-1 border border-gray-300 dark:border-gray-600 ${
                      page === currentPage
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                );
              }
              
              // Last page and ellipsis
              if (endPage < totalPages) {
                if (endPage < totalPages - 1) {
                  pages.push(
                    <span key="ellipsis2" className="px-2">...</span>
                  );
                }
                
                pages.push(
                  <button
                    key={totalPages}
                    className={`px-3 py-1 border border-gray-300 dark:border-gray-600 ${
                      totalPages === currentPage
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                    onClick={() => handlePageChange(totalPages)}
                  >
                    {totalPages}
                  </button>
                );
              }
              
              return pages;
            })()}
            
            <button 
              className="px-3 py-1 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || totalPages === 0}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Pattern Form Modal */}
      {(selectedPattern || modalMode === "create") && (
        <PatternForm
          pattern={selectedPattern}
          mode={modalMode as "view" | "edit" | "create"}
          onClose={handleClose}
          onSave={handleSave}
        />
      )}

      {/* Pattern Edit Modal */}
      {modalMode === "edit" && selectedPattern && (
        <EditPatternModal
          pattern={selectedPattern}
          onClose={handleClose}
          onSave={handleSave}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        isOpen={deleteConfirm.show}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        isDeleting={isDeleting}
        title="Delete Pattern"
        description={`Are you sure you want to delete <strong>${deleteConfirm.pattern?.pattern_name}</strong>? This action cannot be undone.`}
        confirmText="Delete Pattern"
      />

      {/* Bulk Confirmation Modal */}
      <BulkPatternsConfirmation
        isOpen={bulkSamplesConfirm.show}
        onClose={cancelCreateBulkSamples}
        onConfirm={confirmCreateBulkSamples}
        isCreating={bulkSamplesConfirm.isCreating}
      />
    </div>
  );
}