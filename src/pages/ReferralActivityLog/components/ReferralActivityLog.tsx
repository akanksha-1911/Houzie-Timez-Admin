import { useState } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import Badge from "../../../components/ui/badge/Badge";
import { Eye, Download, Filter, Search, Pencil, Trash2 } from "lucide-react";
import ReferralActivityForm from "./ReferralActivityForm";

interface ReferralActivity {
  id: number;
  referrer: {
    name: string;
    email: string;
    userId: string;
  };
  referredUser: {
    name: string;
    email: string;
    userId: string;
  };
  action: "signup" | "first_game" | "first_payment" | "referral_completed";
  pointsEarned: number;
  date: string;
  status: "completed" | "pending" | "failed";
  notes?: string;
  referralCode?: string;
}

const referralActivities: ReferralActivity[] = [
  {
    id: 1,
    referrer: { name: "John Carter", email: "john@example.com", userId: "USR001" },
    referredUser: { name: "Mike Johnson", email: "mike@example.com", userId: "USR002" },
    action: "signup",
    pointsEarned: 100,
    date: "2024-03-20 14:30",
    status: "completed",
    referralCode: "REF123"
  },
  {
    id: 2,
    referrer: { name: "Sarah Wilson", email: "sarah@example.com", userId: "USR003" },
    referredUser: { name: "Emma Davis", email: "emma@example.com", userId: "USR004" },
    action: "first_game",
    pointsEarned: 250,
    date: "2024-03-20 12:15",
    status: "completed",
    referralCode: "REF456"
  },
  {
    id: 3,
    referrer: { name: "Alex Brown", email: "alex@example.com", userId: "USR005" },
    referredUser: { name: "Chris Lee", email: "chris@example.com", userId: "USR006" },
    action: "first_payment",
    pointsEarned: 500,
    date: "2024-03-19 16:45",
    status: "completed",
    referralCode: "REF789"
  },
  {
    id: 4,
    referrer: { name: "Maria Garcia", email: "maria@example.com", userId: "USR007" },
    referredUser: { name: "David Kim", email: "david@example.com", userId: "USR008" },
    action: "referral_completed",
    pointsEarned: 1000,
    date: "2024-03-19 10:20",
    status: "completed",
    referralCode: "REF101"
  },
  {
    id: 5,
    referrer: { name: "Tom Wilson", email: "tom@example.com", userId: "USR009" },
    referredUser: { name: "Lisa Brown", email: "lisa@example.com", userId: "USR010" },
    action: "signup",
    pointsEarned: 100,
    date: "2024-03-18 09:30",
    status: "pending",
    referralCode: "REF112"
  }
];

const actionLabels = {
  signup: "Sign Up",
  first_game: "First Game",
  first_payment: "First Payment",
  referral_completed: "Referral Completed"
};

type ModalMode = "view" | "edit" | "create" | null;

export default function ReferralActivityLog() {
  const [filterAction, setFilterAction] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedActivity, setSelectedActivity] = useState<ReferralActivity | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);

  const handleView = (activity: ReferralActivity) => {
    setSelectedActivity(activity);
    setModalMode("view");
  };

  const handleEdit = (activity: ReferralActivity) => {
    setSelectedActivity(activity);
    setModalMode("edit");
  };

  const handleCreate = () => {
    setSelectedActivity(null);
    setModalMode("create");
  };

  const handleDelete = (activity: ReferralActivity) => {
    if (confirm(`Are you sure you want to delete referral activity #${activity.id}?`)) {
      console.log("Deleting activity:", activity);
      alert(`Referral activity #${activity.id} deleted successfully!`);
    }
  };

  const handleClose = () => {
    setSelectedActivity(null);
    setModalMode(null);
  };

  const handleSave = async (updatedActivity: ReferralActivity) => {
    console.log("Saving activity:", updatedActivity);
    await new Promise(resolve => setTimeout(resolve, 1000));
    handleClose();
  };

  const handleCreateActivity = async (newActivity: ReferralActivity) => {
    console.log("Creating activity:", newActivity);
    await new Promise(resolve => setTimeout(resolve, 1000));
    handleClose();
  };

  const filteredActivities = referralActivities.filter(activity => {
    const actionMatch = filterAction === "all" || activity.action === filterAction;
    const statusMatch = filterStatus === "all" || activity.status === filterStatus;
    const searchMatch = 
      activity.referrer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.referrer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.referredUser.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.referredUser.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    return actionMatch && statusMatch && searchMatch;
  });

  const getActionColor = (action: string) => {
    switch (action) {
      case "signup": return "success";
      case "first_game": return "info";
      case "first_payment": return "light";
      case "referral_completed": return "warning";
      default: return "primary";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "success";
      case "pending": return "warning";
      case "failed": return "error";
      default: return "primary";
    }
  };

  return (
    <div className="overflow-hidden border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
            <span className="text-sm text-gray-600 dark:text-gray-300">Action:</span>
            <select 
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="border border-gray-300 dark:border-gray-700  px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Actions</option>
              <option value="signup">Sign Up</option>
              <option value="first_game">First Game</option>
              <option value="first_payment">First Payment</option>
              <option value="referral_completed">Referral Completed</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">Status:</span>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 dark:border-gray-700  px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Search + Download + Create */}
        <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search referrals..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-700  pl-10 pr-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          <button className="flex items-center gap-1 border border-gray-300 dark:border-gray-700  px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition">
            <Download size={16} />
            Export
          </button>
          <button 
            onClick={handleCreate}
            className="flex items-center gap-1 bg-blue-600 text-white  px-3 py-1.5 text-sm hover:bg-blue-700 transition"
          >
            <Pencil size={16} />
            Add Activity
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="max-w-full overflow-x-auto text-sm">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50 text-xs">
            <TableRow>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Referrer
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Referred User
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Action
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Points Earned
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Date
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
            {filteredActivities.map((activity) => (
              <TableRow key={activity.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                <TableCell className="px-5 py-3 text-start">
                  <div>
                    <span className="block font-medium text-gray-800 dark:text-white">
                      {activity.referrer.name}
                    </span>
                    <span className="block text-xs text-gray-500">
                      {activity.referrer.email}
                    </span>
                  </div>
                </TableCell>

                <TableCell className="px-5 py-3 text-start">
                  <div>
                    <span className="block font-medium text-gray-800 dark:text-white">
                      {activity.referredUser.name}
                    </span>
                    <span className="block text-xs text-gray-500">
                      {activity.referredUser.email}
                    </span>
                  </div>
                </TableCell>

                <TableCell className="px-5 py-3">
                  <Badge
                    size="sm"
                    color={getActionColor(activity.action)}
                  >
                    {actionLabels[activity.action]}
                  </Badge>
                </TableCell>

                <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400 font-medium">
                  +{activity.pointsEarned} pts
                </TableCell>

                <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                  {activity.date}
                </TableCell>

                <TableCell className="px-5 py-3">
                  <Badge
                    size="sm"
                    color={getStatusColor(activity.status)}
                  >
                    {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                  </Badge>
                </TableCell>

                <TableCell className="px-5 py-3 flex items-center gap-2">
                  <button 
                    className="text-gray-500 hover:text-blue-500 transition"
                    title="View"
                    onClick={() => handleView(activity)}
                  >
                    <Eye size={16} />
                  </button>
                  <button 
                    className="text-gray-500 hover:text-green-500 transition" 
                    title="Edit"
                    onClick={() => handleEdit(activity)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button 
                    className="text-gray-500 hover:text-red-500 transition" 
                    title="Delete"
                    onClick={() => handleDelete(activity)}
                  >
                    <Trash2 size={16} />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      <div className="flex items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400">
        <p>Showing 1 to {filteredActivities.length} of {filteredActivities.length} activities</p>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 border  hover:bg-gray-100 dark:hover:bg-gray-800">
            Previous
          </button>
          <button className="px-3 py-1 border  bg-blue-600 text-white">
            1
          </button>
          <button className="px-3 py-1 border  hover:bg-gray-100 dark:hover:bg-gray-800">
            2
          </button>
          <button className="px-3 py-1 border  hover:bg-gray-100 dark:hover:bg-gray-800">
            Next
          </button>
        </div>
      </div>

      {/* Referral Activity Form Modal */}
      {(selectedActivity || modalMode === "create") && (
        <ReferralActivityForm
          activity={selectedActivity}
          mode={modalMode as "view" | "edit" | "create"}
          onClose={handleClose}
          onSave={modalMode === "create" ? handleCreateActivity : handleSave}
        />
      )}
    </div>
  );
}