import { useState } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import Badge from "../../../components/ui/badge/Badge";
import { Eye, Download, FileText, Filter, DollarSign, Users, TrendingUp, RefreshCw, Plus } from "lucide-react";
import TransactionForm from "./TransactionForm";

interface Transaction {
  id: string;
  hostName: string;
  email: string;
  plan: string;
  amount: number;
  date: string;
  status: "Paid" | "Refunded" | "Failed" | "Pending";
  paymentMethod: "Razorpay" | "Stripe" | "Manual" | "Bank Transfer";
  invoiceId: string;
  description?: string;
}
const transactions: Transaction[] = [
  {
    id: "TXN_001",
    hostName: "John Carter",
    email: "johncarter@hostmail.com",
    plan: "Plan 3 - Weekly Unlimited",
    amount: 45,
    date: "2024-03-08",
    status: "Paid",
    paymentMethod: "Razorpay",
    invoiceId: "INV_2024_001"
  },
  {
    id: "TXN_002",
    hostName: "Ava Singh",
    email: "ava.singh@hostmail.com",
    plan: "Plan 1 - Per Game",
    amount: 5,
    date: "2024-03-08",
    status: "Paid",
    paymentMethod: "Stripe",
    invoiceId: "INV_2024_002"
  },
  {
    id: "TXN_003",
    hostName: "Rahul Mehta",
    email: "rahulmehta@hostmail.com",
    plan: "Plan 2 - 2 Days Access",
    amount: 15,
    date: "2024-03-07",
    status: "Refunded",
    paymentMethod: "Razorpay",
    invoiceId: "INV_2024_003",
    description: "Customer requested refund"
  },
  {
    id: "TXN_004",
    hostName: "Emily Brown",
    email: "emilybrown@hostmail.com",
    plan: "Plan 1 - Per Game",
    amount: 5,
    date: "2024-03-07",
    status: "Failed",
    paymentMethod: "Stripe",
    invoiceId: "INV_2024_004"
  },
  {
    id: "TXN_005",
    hostName: "Karan Patel",
    email: "karanpatel@hostmail.com",
    plan: "Plan 3 - Weekly Unlimited",
    amount: 45,
    date: "2024-03-06",
    status: "Paid",
    paymentMethod: "Manual",
    invoiceId: "INV_2024_005",
    description: "Manual adjustment for promo"
  },
  {
    id: "TXN_006",
    hostName: "Sophia Chen",
    email: "sophia.chen@hostmail.com",
    plan: "Plan 2 - 2 Days Access",
    amount: 15,
    date: "2024-03-06",
    status: "Pending",
    paymentMethod: "Bank Transfer",
    invoiceId: "INV_2024_006"
  }
];

type ModalMode = "view" | "create" | null;

export default function TransactionsTable() {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPaymentMethod, setFilterPaymentMethod] = useState<string>("all");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  // Calculate summary statistics
  const totalRevenue = transactions
    .filter(t => t.status === "Paid")
    .reduce((sum, t) => sum + t.amount, 0);

  const todaysRevenue = transactions
    .filter(t => t.status === "Paid" && t.date === new Date().toISOString().split('T')[0])
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRefunds = transactions
    .filter(t => t.status === "Refunded")
    .reduce((sum, t) => sum + t.amount, 0);

  const activeSubscriptions = new Set(transactions
    .filter(t => t.status === "Paid")
    .map(t => t.hostName)
  ).size;

  const handleView = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setModalMode("view");
  };

  const handleCreate = () => {
    setSelectedTransaction(null);
    setModalMode("create");
  };

  const handleClose = () => {
    setSelectedTransaction(null);
    setModalMode(null);
  };

  const handleSave = async (newTransaction: Transaction) => {
    console.log("Creating transaction:", newTransaction);
    await new Promise(resolve => setTimeout(resolve, 1000));
    handleClose();
  };

  const handleDownloadInvoice = (transaction: Transaction) => {
    console.log("Downloading invoice:", transaction.invoiceId);
    alert(`Downloading invoice: ${transaction.invoiceId}`);
  };

  const handleExportCSV = () => {
    console.log("Exporting CSV");
    alert("Exporting transactions as CSV");
  };

  const handleExportPDF = () => {
    console.log("Exporting PDF");
    alert("Exporting transactions as PDF");
  };

  const filteredTransactions = transactions.filter(transaction => {
    const statusMatch = filterStatus === "all" || transaction.status === filterStatus;
    const methodMatch = filterPaymentMethod === "all" || transaction.paymentMethod === filterPaymentMethod;
    const dateMatch = (!dateRange.start || transaction.date >= dateRange.start) && 
                     (!dateRange.end || transaction.date <= dateRange.end);
    return statusMatch && methodMatch && dateMatch;
  });

  const paymentMethods = Array.from(new Set(transactions.map(t => t.paymentMethod)));

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-6 border-b border-gray-100 dark:border-white/[0.05]">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Revenue</p>
              <p className="text-2xl font-bold">${totalRevenue}</p>
            </div>
            <DollarSign size={24} className="opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Today's Revenue</p>
              <p className="text-2xl font-bold">${todaysRevenue}</p>
            </div>
            <TrendingUp size={24} className="opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Refunds</p>
              <p className="text-2xl font-bold">${totalRefunds}</p>
            </div>
            <RefreshCw size={24} className="opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Active Subscriptions</p>
              <p className="text-2xl font-bold">{activeSubscriptions}</p>
            </div>
            <Users size={24} className="opacity-80" />
          </div>
        </div>
      </div>

      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Refunded">Refunded</option>
              <option value="Failed">Failed</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <select 
              value={filterPaymentMethod}
              onChange={(e) => setFilterPaymentMethod(e.target.value)}
              className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Methods</option>
              {paymentMethods.map(method => (
                <option key={method} value={method}>{method}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
              placeholder="Start Date"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
              placeholder="End Date"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
          <button 
            onClick={handleCreate}
            className="flex items-center gap-1 bg-blue-600 text-white rounded-md px-3 py-1.5 text-sm hover:bg-blue-700 transition"
          >
            <Plus size={16} />
            Add Transaction
          </button>
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition"
          >
            <FileText size={16} />
            Export CSV
          </button>
          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition"
          >
            <Download size={16} />
            Export PDF
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="max-w-full overflow-x-auto text-sm">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50 text-xs">
            <TableRow>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Transaction ID
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Host
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Plan
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Amount
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Date
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Status
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Payment Mode
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
            {filteredTransactions.map((transaction) => (
              <TableRow key={transaction.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                <TableCell className="px-5 py-3 font-mono text-sm text-gray-600 dark:text-gray-400">
                  {transaction.id}
                </TableCell>

                <TableCell className="px-5 py-3 text-start">
                  <div>
                    <span className="block font-medium text-gray-800 dark:text-white">
                      {transaction.hostName}
                    </span>
                    <span className="block text-xs text-gray-500">
                      {transaction.email}
                    </span>
                  </div>
                </TableCell>

                <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                  {transaction.plan}
                </TableCell>

                <TableCell className="px-5 py-3 font-medium text-gray-800 dark:text-white">
                  ${transaction.amount}
                </TableCell>

                <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                  {transaction.date}
                </TableCell>

                <TableCell className="px-5 py-3">
                  <Badge
                    size="sm"
                    color={
                      transaction.status === "Paid" ? "success" :
                      transaction.status === "Pending" ? "warning" :
                      transaction.status === "Refunded" ? "info" : "error"
                    }
                  >
                    {transaction.status}
                  </Badge>
                </TableCell>

                <TableCell className="px-5 py-3">
                  <Badge
                    size="sm"
                    // color={
                    //   transaction.paymentMethod === "Razorpay" ? "blue" :
                    //   transaction.paymentMethod === "Stripe" ? "purple" :
                    //   transaction.paymentMethod === "Manual" ? "gray" : "green"
                    // }
                  >
                    {transaction.paymentMethod}
                  </Badge>
                </TableCell>

                <TableCell className="px-5 py-3 flex items-center gap-2">
                  <button
                    className="text-gray-500 hover:text-blue-500 transition"
                    title="View Details"
                    onClick={() => handleView(transaction)}
                  >
                    <Eye size={16} />
                  </button>
                  <button 
                    className="text-gray-500 hover:text-green-500 transition" 
                    title="Download Invoice"
                    onClick={() => handleDownloadInvoice(transaction)}
                  >
                    <Download size={16} />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400">
        <p>Showing 1 to {filteredTransactions.length} of {filteredTransactions.length} transactions</p>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 border rounded-md hover:bg-gray-100 dark:hover:bg-gray-800">
            Previous
          </button>
          <button className="px-3 py-1 border rounded-md bg-blue-600 text-white">
            1
          </button>
          <button className="px-3 py-1 border rounded-md hover:bg-gray-100 dark:hover:bg-gray-800">
            2
          </button>
          <button className="px-3 py-1 border rounded-md hover:bg-gray-100 dark:hover:bg-gray-800">
            Next
          </button>
        </div>
      </div>

      {/* Transaction Form Modal */}
      {(selectedTransaction || modalMode === "create") && (
        <TransactionForm
          transaction={selectedTransaction}
          mode={modalMode as "view" | "create"}
          onClose={handleClose}
          onSave={handleSave}
        />
      )}
    </div>
  );
}