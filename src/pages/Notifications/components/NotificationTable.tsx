import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import { Eye, Pencil, Trash2, Plus, Search, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import NotificationForm from "./NotificationForm";
import { toast } from "react-hot-toast";
import { notificationApi,  Notification,  NotificationListResponse} from "../services/notificationApi";

type ModalMode = "view" | "edit" | "create" | null;

export const formatNotificationDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export default function NotificationsTable() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [filterStatus] = useState<string>("all");
  const [filterType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [startDate] = useState<string>("");
  const [endDate] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0,
  });

  // Fetch notifications on component mount and when filters change
  useEffect(() => {
    fetchNotifications();
  }, [filterStatus, filterType, searchQuery, startDate, endDate, pagination.current_page]);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      // Get token from localStorage or your auth context
      const token = localStorage.getItem('authToken') || '';
      
      const filters = {
        status: filterStatus !== 'all' ? filterStatus : undefined,
        search: searchQuery || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      };

      const response: NotificationListResponse = await notificationApi.getAllNotifications(
        token,
        pagination.current_page,
        pagination.per_page,
        filters
      );

      setNotifications(response.data || []);
      setPagination({
        current_page: response.current_page,
        last_page: response.last_page,
        per_page: response.per_page,
        total: response.total,
        from: response.from,
        to: response.to,
      });
    } catch (error) {
      console.error("Error fetching notifications:", error);
      toast.error(error instanceof Error ? error.message : "Failed to fetch notifications");
      setNotifications([]);
      setPagination({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
        from: 0,
        to: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = (notification: Notification) => {
    setSelectedNotification(notification);
    setModalMode("view");
  };

  const handleEdit = (notification: Notification) => {
    setSelectedNotification(notification);
    setModalMode("edit");
  };

  const handleCreate = () => {
    setSelectedNotification(null);
    setModalMode("create");
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this notification?")) {
      return;
    }

    try {
      const token = localStorage.getItem('authToken') || '';
      await notificationApi.deleteNotification(token, id);
      
      toast.success("Notification deleted successfully!");
      
      setNotifications(prev => prev.filter(notification => notification.id !== id));
      
      setPagination(prev => ({
        ...prev,
        total: prev.total - 1,
      }));
    } catch (error) {
      console.error("Error deleting notification:", error);
      toast.error(error instanceof Error ? error.message : "Failed to delete notification");
    }
  };

  const handleClose = () => {
    setSelectedNotification(null);
    setModalMode(null);
  };

  const handleSave = async (updatedNotification: Notification) => {
    try {
      const token = localStorage.getItem('authToken') || '';
      const updated = await notificationApi.updateNotification(token, updatedNotification.id, {
        title: updatedNotification.title,
        message: updatedNotification.message,
      });
      
      toast.success("Notification updated successfully!");
      
      setNotifications(prev => prev.map(n => 
        n.id === updated.id ? updated : n
      ));
      
      handleClose();
    } catch (error) {
      console.error("Error updating notification:", error);
      toast.error(error instanceof Error ? error.message : "Failed to update notification");
    }
  };

  const handleCreateNotification = async () => {
    fetchNotifications();
    handleClose();
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= pagination.last_page) {
      setPagination(prev => ({ ...prev, current_page: page }));
    }
  };

  return (
    <div className="overflow-hidden border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          
          
        </div>

        {/* Search + Add Notification */}
        <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPagination(prev => ({ ...prev, current_page: 1 }));
              }}
              disabled={isLoading}
              className="w-full border border-gray-300 dark:border-gray-700 pl-10 pr-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          <button 
            onClick={handleCreate}
            disabled={isLoading}
            className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={16} />
            Add Notification
          </button>
          <button
            onClick={fetchNotifications}
            disabled={isLoading}
            className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-300  hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            title="Refresh notifications"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && notifications.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading notifications...</p>
        </div>
      ) : (
        <>
          {/* Table */}
          <div className="max-w-full overflow-x-auto text-sm">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50 text-xs">
                <TableRow>
                  <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                    Title
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                    Message Preview
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                    Created At
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                    Updated At
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
                {notifications.map((notification) => (
                  <TableRow key={notification.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <TableCell className="px-5 py-3 text-start">
                      <div>
                        <span className="block font-medium text-gray-800 dark:text-white">
                          {notification.title}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3 text-start">
                      <span className="block text-gray-600 dark:text-gray-300 line-clamp-2">
                        {notification.message}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-3 text-start">
                      <div className="text-gray-500 dark:text-gray-400">
                        <div>{formatNotificationDate(notification.created_at)}</div>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3 text-start">
                      <div className="text-gray-500 dark:text-gray-400">
                        <div>{formatNotificationDate(notification.updated_at)}</div> 
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3 flex items-center gap-2">
                      <button
                        className="text-gray-500 hover:text-blue-500 transition p-1"
                        title="View"
                        onClick={() => handleView(notification)}
                        disabled={isLoading}
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="text-gray-500 hover:text-green-500 transition p-1" 
                        title="Edit"
                        onClick={() => handleEdit(notification)}
                        disabled={isLoading}
                      >
                        <Pencil size={16} />
                      </button>
                      <button 
                        className="text-gray-500 hover:text-red-500 transition p-1" 
                        title="Delete"
                        onClick={() => handleDelete(notification.id)}
                        disabled={isLoading}
                      >
                        <Trash2 size={16} />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Empty State */}
          {notifications.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <div className="text-gray-400 dark:text-gray-500 mb-2">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                </svg>
              </div>
              <p className="text-gray-500 dark:text-gray-400">No notifications found</p>
              <button 
                onClick={handleCreate}
                className="mt-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                disabled={isLoading}
              >
                Create your first notification
              </button>
            </div>
          )}

          {/* Pagination */}
          {notifications.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-white/[0.05]">
              <p className="mb-2 sm:mb-0">
                Showing {pagination.from} to {pagination.to} of {pagination.total} notification{pagination.total !== 1 ? 's' : ''}
              </p>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handlePageChange(pagination.current_page - 1)}
                  disabled={pagination.current_page === 1 || isLoading}
                  className="flex items-center gap-1 px-3 py-1 border hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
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
                        className={`px-3 py-1 border rounded-md transition ${
                          pagination.current_page === pageNum
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                        disabled={isLoading}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button 
                  onClick={() => handlePageChange(pagination.current_page + 1)}
                  disabled={pagination.current_page === pagination.last_page || isLoading}
                  className="flex items-center gap-1 px-3 py-1 border hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Notification Form Modal */}
      {(selectedNotification || modalMode === "create") && (
        <NotificationForm
          notification={selectedNotification}
          mode={modalMode as "view" | "edit" | "create"}
          onClose={handleClose}
          onSave={modalMode === "create" ? handleCreateNotification : handleSave}
        />
      )}
    </div>
  );
}