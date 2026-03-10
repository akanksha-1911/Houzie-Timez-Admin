import { useState } from "react";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../../components/ui/table/index";
import Badge from "../../../components/ui/badge/Badge";
import { Eye, Pencil, Trash2, Plus, Download, Search } from "lucide-react";
import PointRuleForm from "../Forms/PointRuleForm";

interface PointRule {
  id: number;
  name: string;
  actionType: "signup" | "first_game" | "first_payment" | "referral_completed" | "custom";
  points: number;
  description: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
  conditions?: {
    minGames?: number;
    minAmount?: number;
    validUntil?: string;
  };
}

const pointRules: PointRule[] = [
  {
    id: 1,
    name: "Referral Signup Bonus",
    actionType: "signup",
    points: 100,
    description: "Points awarded when referred user signs up",
    status: "active",
    createdAt: "2024-01-15",
    updatedAt: "2024-03-01"
  },
  {
    id: 2,
    name: "First Game Played",
    actionType: "first_game",
    points: 250,
    description: "Points awarded when referred user plays first game",
    status: "active",
    createdAt: "2024-01-15",
    updatedAt: "2024-02-20"
  },
  {
    id: 3,
    name: "First Payment Reward",
    actionType: "first_payment",
    points: 500,
    description: "Points awarded when referred user makes first payment",
    status: "active",
    createdAt: "2024-01-15",
    updatedAt: "2024-01-15"
  },
  {
    id: 4,
    name: "Complete Referral Bonus",
    actionType: "referral_completed",
    points: 1000,
    description: "Bonus points when referral cycle is completed",
    status: "active",
    createdAt: "2024-02-01",
    updatedAt: "2024-02-01"
  },
  {
    id: 5,
    name: "Seasonal Promotion",
    actionType: "custom",
    points: 200,
    description: "Limited time bonus for holiday season",
    status: "inactive",
    createdAt: "2024-03-01",
    updatedAt: "2024-03-15",
    conditions: {
      validUntil: "2024-04-01"
    }
  }
];

const actionTypeLabels = {
  signup: "Sign Up",
  first_game: "First Game",
  first_payment: "First Payment",
  referral_completed: "Referral Completed",
  custom: "Custom"
};

type ModalMode = "view" | "edit" | "create" | null;

export default function PointRulesManagement() {
  const [selectedRule, setSelectedRule] = useState<PointRule | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const handleView = (rule: PointRule) => {
    setSelectedRule(rule);
    setModalMode("view");
  };

  const handleEdit = (rule: PointRule) => {
    setSelectedRule(rule);
    setModalMode("edit");
  };

  const handleCreate = () => {
    setSelectedRule(null);
    setModalMode("create");
  };

  const handleDelete = (rule: PointRule) => {
    if (confirm(`Are you sure you want to delete the rule "${rule.name}"?`)) {
      console.log("Deleting rule:", rule);
      alert(`Rule "${rule.name}" deleted successfully!`);
    }
  };

  const handleClose = () => {
    setSelectedRule(null);
    setModalMode(null);
  };

  const handleSave = async (updatedRule: PointRule) => {
    console.log("Saving rule:", updatedRule);
    await new Promise(resolve => setTimeout(resolve, 1000));
    handleClose();
  };

  const handleCreateRule = async (newRule: PointRule) => {
    console.log("Creating rule:", newRule);
    await new Promise(resolve => setTimeout(resolve, 1000));
    handleClose();
  };

  const filteredRules = pointRules.filter(rule => {
    const statusMatch = filterStatus === "all" || rule.status === filterStatus;
    const typeMatch = filterType === "all" || rule.actionType === filterType;
    const searchMatch = 
      rule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    return statusMatch && typeMatch && searchMatch;
  });

  const getActionTypeColor = (actionType: string) => {
    switch (actionType) {
      case "signup": return "success";
      case "first_game": return "light";
      case "first_payment": return "info";
      case "referral_completed": return "warning";
      case "custom": return "info";
      default: return "primary";
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-white/[0.05]">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">Status:</span>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">Type:</span>
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Types</option>
              <option value="signup">Sign Up</option>
              <option value="first_game">First Game</option>
              <option value="first_payment">First Payment</option>
              <option value="referral_completed">Referral Completed</option>
              <option value="custom">Custom</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto mt-3 sm:mt-0">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search rules..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-700 rounded-md pl-10 pr-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          <button className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 transition">
            <Download size={16} />
            Export
          </button>
          <button 
            onClick={handleCreate}
            className="flex items-center gap-1 bg-blue-600 text-white rounded-md px-3 py-1.5 text-sm hover:bg-blue-700 transition"
          >
            <Plus size={16} />
            Add Rule
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="max-w-full overflow-x-auto text-sm">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05] bg-gray-50 dark:bg-gray-800/50 text-xs">
            <TableRow>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Rule Name
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Action Type
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Points
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Description
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Status
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Last Updated
              </TableCell>
              <TableCell isHeader className="px-5 py-3 font-medium text-gray-600 text-start">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05] text-[13px]">
            {filteredRules.map((rule) => (
              <TableRow key={rule.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                <TableCell className="px-5 py-3 text-start">
                  <span className="font-medium text-gray-800 dark:text-white">
                    {rule.name}
                  </span>
                </TableCell>

                <TableCell className="px-5 py-3">
                  <Badge
                    size="sm"
                    color={getActionTypeColor(rule.actionType)}
                  >
                    {actionTypeLabels[rule.actionType]}
                  </Badge>
                </TableCell>

                <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400 font-medium">
                  {rule.points} pts
                </TableCell>

                <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                  {rule.description}
                </TableCell>

                <TableCell className="px-5 py-3">
                  <Badge
                    size="sm"
                    color={rule.status === "active" ? "success" : "error"}
                  >
                    {rule.status.charAt(0).toUpperCase() + rule.status.slice(1)}
                  </Badge>
                </TableCell>

                <TableCell className="px-5 py-3 text-gray-600 dark:text-gray-400">
                  {rule.updatedAt}
                </TableCell>

                <TableCell className="px-5 py-3 flex items-center gap-2">
                  <button
                    className="text-gray-500 hover:text-blue-500 transition"
                    title="View"
                    onClick={() => handleView(rule)}
                  >
                    <Eye size={16} />
                  </button>
                  <button 
                    className="text-gray-500 hover:text-green-500 transition" 
                    title="Edit"
                    onClick={() => handleEdit(rule)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button 
                    className="text-gray-500 hover:text-red-500 transition" 
                    title="Delete"
                    onClick={() => handleDelete(rule)}
                  >
                    <Trash2 size={16} />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-5 py-4 text-xs text-gray-500 dark:text-gray-400">
        <p>Showing 1 to {filteredRules.length} of {filteredRules.length} rules</p>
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

      {/* Point Rule Form Modal */}
      {(selectedRule || modalMode === "create") && (
        <PointRuleForm
          rule={selectedRule}
          mode={modalMode as "view" | "edit" | "create"}
          onClose={handleClose}
          onSave={modalMode === "create" ? handleCreateRule : handleSave}
        />
      )}
    </div>
  );
}