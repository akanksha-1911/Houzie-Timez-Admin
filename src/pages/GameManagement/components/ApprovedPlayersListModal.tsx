// components/ApprovedPlayersListModal.tsx
import { X, Users, XCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table";
import Badge from "../../../components/ui/badge/Badge";
import { GameUsersResponse } from "../services/gameApi";

interface ApprovedPlayersListModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameUsersData: GameUsersResponse | null;
  isLoading: boolean;
  error: string | null;
}

export default function ApprovedPlayersListModal({
  isOpen,
  onClose,
  gameUsersData,
  isLoading,
  error,
}: ApprovedPlayersListModalProps) {
  if (!isOpen) return null;

  const getPaymentStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "success";
      case "pending":
        return "warning";
      case "failed":
      case "cancelled":
        return "error";
      case "not required":
        return "info";
      default:
        return "light";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header - Compact */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-800/30 rounded-lg">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                Approved Players List
              </h2>
              {gameUsersData && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {gameUsersData.game_name} • {new Date(gameUsersData.game_date).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md">
              {error}
            </div>
          )}

          {/* Summary Stats - Compact */}
          {gameUsersData && (
            <div className="mb-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/[0.03]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Total Players</p>
                      <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                        {gameUsersData.summary.total_users}
                      </h3>
                    </div>
                    <div className="p-2 bg-blue-100 dark:bg-blue-800/30 rounded-lg">
                      <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/[0.03]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-green-600 dark:text-green-400 mb-1">Approved Tickets</p>
                      <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                        {gameUsersData.summary.total_approved_tickets}
                      </h3>
                    </div>
                    <div className="p-2 bg-green-100 dark:bg-green-800/30 rounded-lg">
                      <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/[0.03]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">Total Paid</p>
                      <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                        {formatCurrency(gameUsersData.summary.total_paid_amount)}
                      </h3>
                    </div>
                    <div className="p-2 bg-purple-100 dark:bg-purple-800/30 rounded-lg">
                      <svg className="w-4 h-4 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                        <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/[0.03]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-purple-600 dark:text-purple-400 mb-1">Avg Tickets/Player</p>
                      <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                        {gameUsersData.summary.average_tickets_per_user}
                      </h3>
                    </div>
                    <div className="p-2 bg-orange-100 dark:bg-orange-800/30 rounded-lg">
                      <svg className="w-4 h-4 text-orange-600 dark:text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Content */}
          <div>
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">Loading players data...</p>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <XCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-2">Error loading players</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{error}</p>
              </div>
            ) : gameUsersData && gameUsersData.users.length > 0 ? (
              <div className="overflow-hidden border border-gray-200 dark:border-white/[0.05]">
                <div className="max-w-full overflow-x-auto text-xs">
                  <Table>
                    <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50">
                      <TableRow>
                        <TableCell isHeader className="px-4 py-2 font-medium text-gray-600 text-start">
                          ID
                        </TableCell>
                        <TableCell isHeader className="px-4 py-2 font-medium text-gray-600 text-start">
                          Player Name
                        </TableCell>
                        <TableCell isHeader className="px-4 py-2 font-medium text-gray-600 text-start">
                          Contact Details
                        </TableCell>
                        <TableCell isHeader className="px-4 py-2 font-medium text-gray-600 text-start">
                          Requested Tickets
                        </TableCell>
                        <TableCell isHeader className="px-4 py-2 font-medium text-gray-600 text-start">
                          Payment Status
                        </TableCell>
                        <TableCell isHeader className="px-4 py-2 font-medium text-gray-600 text-start">
                          Amount Paid
                        </TableCell>
                      </TableRow>
                    </TableHeader>

                    <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                      {gameUsersData.users.map((user) => (
                        <TableRow
                          key={user.user_id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                        >
                          <TableCell className="px-4 py-2 text-gray-800 dark:text-white font-medium">
                            {user.user_id}
                          </TableCell>
                          <TableCell className="px-4 py-2">
                            <div className="font-medium text-gray-800 dark:text-white">
                              {user.user_name}
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-2 text-gray-600 dark:text-gray-400">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1">
                                <svg
                                  className="w-3 h-3 text-gray-400"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                                </svg>
                                <span className="text-xs">{user.mobile}</span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-2 text-gray-600 dark:text-gray-400">
                            <div className="space-y-1">
                              {/* <div className="flex items-center justify-between">
                                <span className="text-xs">Requests:</span>
                                <span className="font-medium">{user.total_requests}</span>
                              </div> */}
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-orange-600 dark:text-orange-400">
                                  {user.total_tickets_requested}
                                </span>
                              </div>
                              
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-2">
                            <Badge
                              size="sm"
                              color={getPaymentStatusColor(user.payment_status)}
                              className="capitalize"
                            >
                              {user.payment_status}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 py-2 text-gray-600 dark:text-gray-400">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-green-600 dark:text-green-400">
                                  {formatCurrency(user.paid_amount)}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-4 py-3 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-white/[0.05]">
                  <p>
                    Showing {gameUsersData.users.length} of {gameUsersData.users.length} players
                  </p>
                  {/* <div className="flex items-center gap-2">
                    <button className="px-3 py-1 text-xs border border-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 dark:border-gray-700 rounded-md transition-colors">
                      Export CSV
                    </button>
                  </div> */}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  No approved players found
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  This game doesn't have any approved players yet.
                </p>
              </div>
            )}
          </div>

          {/* Footer Actions - Compact */}
          <div className="flex justify-end gap-2 pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}