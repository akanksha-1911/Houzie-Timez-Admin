// components/sliders/SliderManagement.tsx
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import { Eye, Trash2, Plus, Search, Filter, RefreshCw  } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { sliderApi, Slider } from "../services/sliderApi";
import DeleteConfirmation from "../../../components/common/DeleteConfirmation";
import SliderPreviewModal from "./SliderPreviewModal";
import AddSliderModal from "./AddSliderModal";

type SliderWithSelection = Slider & {
  _selected?: boolean;
};

export default function SliderManagement() {
  const [sliders, setSliders] = useState<SliderWithSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlider, setSelectedSlider] = useState<SliderWithSelection | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; slider: SliderWithSelection | null }>({ 
    show: false, 
    slider: null 
  });
  const [isDeleting, setIsDeleting] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { getToken } = useAuth();

  // Fetch sliders from API
  const fetchSliders = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await sliderApi.getAllSliders(token);
      // Add selection property to each slider
      const slidersWithSelection = response.map(slider => ({
        ...slider,
        _selected: false
      }));
      setSliders(slidersWithSelection);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sliders');
      console.error('Error fetching sliders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSliders();
  }, []);

  // Reset to page 1 when filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, searchQuery]);

  // Filter sliders based on filters and search
  const filteredSliders = sliders.filter(slider => {
    const statusMatch = filterStatus === "all" || 
      (filterStatus === "active" && slider.is_active) ||
      (filterStatus === "inactive" && !slider.is_active);
    
    // Search by image filename or creation date
    const searchMatch = 
      slider.image.toLowerCase().includes(searchQuery.toLowerCase()) ||
      new Date(slider.created_at).toLocaleDateString().toLowerCase().includes(searchQuery.toLowerCase());
    
    return statusMatch && searchMatch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredSliders.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const paginatedSliders = filteredSliders.slice(startIndex, startIndex + entriesPerPage);

  // Check if all visible sliders are selected
  const allSelected = paginatedSliders.length > 0 && paginatedSliders.every(p => p._selected);
  
  // Check if some visible sliders are selected
  const someSelected = paginatedSliders.length > 0 && paginatedSliders.some(p => p._selected) && !allSelected;

  // Select all checkbox handler
  const handleSelectAll = (checked: boolean) => {
    setSliders(prev => prev.map(p => ({
      ...p,
      _selected: filteredSliders.includes(p) ? checked : p._selected
    })));
  };

  // Individual checkbox handler
  const handleSelectSlider = (slider: SliderWithSelection, checked: boolean) => {
    setSliders(prev => prev.map(p =>
      p.id === slider.id ? { ...p, _selected: checked } : p
    ));
  };

  const handlePreview = (slider: SliderWithSelection) => {
    setSelectedSlider(slider);
    setPreviewModalOpen(true);
  };

  const handleAddSlider = () => {
    setAddModalOpen(true);
  };

  // UPDATED: Handle form submission with proper FormData
  const handleSaveSlider = async (formData: FormData) => {
    setUploading(true);
    setError(null);
    
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Log FormData contents before sending
      console.log('FormData contents:');
      for (const pair of formData.entries()) {
        console.log(pair[0], pair[1]);
      }

      const newSlider = await sliderApi.createSlider(token, formData);
      
      // Add the new slider to the list
      setSliders(prev => [{
        ...newSlider,
        _selected: false
      }, ...prev]);
      
      setAddModalOpen(false);
      
      // Show success message
      // You could add a toast notification here
      console.log('Slider created successfully:', newSlider);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload slider');
      console.error('Error uploading slider:', err);
      throw err; // Re-throw to be handled by modal
    } finally {
      setUploading(false);
    }
  };

  // Delete slider function
  const handleDelete = (slider: SliderWithSelection) => {
    setDeleteConfirm({ show: true, slider });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.slider) return;

    setIsDeleting(true);
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      await sliderApi.deleteSlider(token, deleteConfirm.slider.id);

      setSliders(prev => prev.filter(p => p.id !== deleteConfirm.slider!.id));
   
      if (paginatedSliders.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
      
      setError(null);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete slider');
      console.error('Error deleting slider:', err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirm({ show: false, slider: null });
    }
  };

  // UPDATED: Toggle slider status with proper boolean
  const toggleSliderStatus = async (slider: SliderWithSelection) => {
    setUpdatingStatus(slider.id);
    setError(null);
    
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const updatedSlider = await sliderApi.updateSliderStatus(
        token, 
        slider.id, 
        !slider.is_active // Send boolean directly
      );

      setSliders(prev => prev.map(p => 
        p.id === slider.id ? { ...updatedSlider, _selected: p._selected } : p
      ));
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle slider status');
      console.error('Error toggling slider status:', err);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ show: false, slider: null });
  };

  const handleRefresh = () => {
    fetchSliders();
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleEntriesChange = (value: string) => {
    const newEntriesPerPage = Number(value);
    setEntriesPerPage(newEntriesPerPage);
    setCurrentPage(1);
    
    const newTotalPages = Math.ceil(filteredSliders.length / newEntriesPerPage);
    if (currentPage > newTotalPages) {
      setCurrentPage(newTotalPages || 1);
    }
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
          </div>

          {/* Search + Actions */}
          <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
            <div className="relative w-full sm:w-64">
              <div className="h-8 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
            <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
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
                    <div className="h-20 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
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
          onClick={fetchSliders}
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
            className="border border-gray-300 dark:border-gray-700 px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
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
        </div>

        {/* Search + Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search sliders..."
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
          <button 
            onClick={handleAddSlider}
            className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 transition"
          >
            <Plus size={16} />
            Add Slider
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
                ID
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Image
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
            {paginatedSliders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="px-5 py-8 text-center text-gray-500">
                  {searchQuery || filterStatus !== "all" 
                    ? 'No sliders found matching your criteria.' 
                    : 'No sliders available. Click "Add Slider" to upload one.'}
                </TableCell>
              </TableRow>
            ) : (
              paginatedSliders.map((slider) => (
                <TableRow key={slider.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <TableCell className="px-5 py-3 text-start">
                    <input 
                      type="checkbox" 
                      checked={slider._selected || false}
                      onChange={(e) => handleSelectSlider(slider, e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                  </TableCell>
                  
                  <TableCell className="px-5 py-3 text-start">
                    <span className="font-medium text-gray-800 dark:text-white">#{slider.id}</span>
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-20 h-20 rounded overflow-hidden border border-gray-200 dark:border-gray-700">
                        <img 
                          src={slider.image_url} 
                          alt={slider.image}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://via.placeholder.com/150x80?text=Slider+${slider.id}`;
                          }}
                        />
                      </div>
                      {/* <div className="text-sm">
                        <p className="font-medium text-gray-800 dark:text-white mb-1">
                          {slider.image.split('/').pop()}
                        </p>
                        <p className="text-gray-500 dark:text-gray-400 text-xs truncate max-w-[200px]">
                          {slider.image}
                        </p>
                      </div> */}
                    </div>
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <button
                      onClick={() => toggleSliderStatus(slider)}
                      disabled={updatingStatus === slider.id}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition ${
                        slider.is_active
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                      } ${updatingStatus === slider.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {updatingStatus === slider.id ? (
                        <>
                          <RefreshCw size={10} className="animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          {slider.is_active ? 'Active' : 'Inactive'}
                        </>
                      )}
                    </button>
                  </TableCell>

                  <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-300">
                    {new Date(slider.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </TableCell>

                  <TableCell className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handlePreview(slider)}
                        className="flex items-center gap-1 px-1 py-1.5 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/30 rounded transition"
                      >
                        <Eye size={14} />
                      </button>
                      <button 
                        onClick={() => handleDelete(slider)}
                        className="flex items-center gap-1 px-1 py-1.5 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/30 rounded transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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
          Showing {filteredSliders.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + entriesPerPage, filteredSliders.length)} of {filteredSliders.length} sliders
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

      {/* Slider Preview Modal */}
      <SliderPreviewModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        slider={selectedSlider}
      />

      {/* Add Slider Modal */}
      <AddSliderModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleSaveSlider}
        uploading={uploading}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        isOpen={deleteConfirm.show}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        isDeleting={isDeleting}
        title="Delete Slider"
        description={`Are you sure you want to delete slider <strong>#${deleteConfirm.slider?.id}</strong>? This action cannot be undone.`}
        confirmText="Delete Slider"
      />
    </div>
  );
}