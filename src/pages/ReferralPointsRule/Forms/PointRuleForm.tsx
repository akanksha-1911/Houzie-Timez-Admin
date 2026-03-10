import { useState } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Select from "../../../components/form/Select";
import Badge from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { X, Save, Calendar, Clock } from "lucide-react";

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

interface PointRuleFormProps {
  rule?: PointRule | null;
  mode: "view" | "edit" | "create";
  onClose: () => void;
  onSave?: (rule: PointRule) => void;
}

export default function PointRuleForm({ rule, mode, onClose, onSave }: PointRuleFormProps) {
  const defaultRule: PointRule = {
    id: 0,
    name: "",
    actionType: "custom",
    points: 0,
    description: "",
    status: "active",
    createdAt: new Date().toISOString().split('T')[0],
    updatedAt: new Date().toISOString().split('T')[0],
    conditions: {}
  };

  const [formData, setFormData] = useState<PointRule>(rule || defaultRule);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const actionTypeOptions = [
    { value: "signup", label: "Sign Up" },
    { value: "first_game", label: "First Game" },
    { value: "first_payment", label: "First Payment" },
    { value: "referral_completed", label: "Referral Completed" },
    { value: "custom", label: "Custom" },
  ];

  const statusOptions = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  const handleInputChange = (field: keyof PointRule, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      updatedAt: new Date().toISOString().split('T')[0]
    }));
  };

  const handleConditionsChange = (field: keyof NonNullable<PointRule['conditions']>, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      conditions: {
        ...prev.conditions,
        [field]: value
      },
      updatedAt: new Date().toISOString().split('T')[0]
    }));
  };

  const handleSelectChange = (field: keyof PointRule) => (value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      updatedAt: new Date().toISOString().split('T')[0]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((mode === "edit" || mode === "create") && onSave) {
      setIsSubmitting(true);
      try {
        await onSave(formData);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const isViewMode = mode === "view";
  const isCreateMode = mode === "create";

  const disabledInputClass = "bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-white dark:border-gray-600 cursor-not-allowed";

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
            {isCreateMode ? "Create Point Rule" : isViewMode ? "Point Rule Details" : "Edit Point Rule"} 
            {rule?.name && ` - ${rule.name}`}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Basic Information */}
              <ComponentCard title="Basic Information">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Rule Name</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter rule name"
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>

                  <div>
                    <Label>Action Type</Label>
                    {isViewMode ? (
                      <Input
                        type="text"
                        value={formData.actionType}
                        disabled
                        className={disabledInputClass}
                      />
                    ) : (
                      <Select
                        options={actionTypeOptions}
                        defaultValue={formData.actionType}
                        onChange={handleSelectChange('actionType')}
                        placeholder="Select action type"
                      />
                    )}
                  </div>

                  <div>
                    <Label htmlFor="points">Points Awarded</Label>
                    <Input
                      id="points"
                      type="number"
                      value={formData.points}
                      onChange={(e) => handleInputChange('points', parseInt(e.target.value) || 0)}
                      disabled={isViewMode}
                      placeholder="Enter points"
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>
                </div>
              </ComponentCard>

              {/* Conditions */}
              <ComponentCard title="Conditions (Optional)">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="minGames">Minimum Games</Label>
                    <Input
                      id="minGames"
                      type="number"
                      value={formData.conditions?.minGames || ''}
                      onChange={(e) => handleConditionsChange('minGames', parseInt(e.target.value) || 0)}
                      disabled={isViewMode}
                      placeholder="Minimum games required"
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="minAmount">Minimum Amount ($)</Label>
                    <Input
                      id="minAmount"
                      type="number"
                      value={formData.conditions?.minAmount || ''}
                      onChange={(e) => handleConditionsChange('minAmount', parseFloat(e.target.value) || 0)}
                      disabled={isViewMode}
                      placeholder="Minimum amount required"
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="validUntil">Valid Until</Label>
                    <div className="relative">
                      <Input
                        id="validUntil"
                        type="date"
                        value={formData.conditions?.validUntil || ''}
                        onChange={(e) => handleConditionsChange('validUntil', e.target.value)}
                        disabled={isViewMode}
                        className={isViewMode ? disabledInputClass : "pr-10"}
                      />
                      <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>
                </div>
              </ComponentCard>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Status & Description */}
              <ComponentCard title="Status & Description">
                <div className="space-y-4">
                  <div>
                    <Label>Status</Label>
                    {isViewMode ? (
                      <div className="pt-2">
                        <Badge
                          size="sm"
                          color={formData.status === "active" ? "success" : "error"}
                        >
                          {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
                        </Badge>
                      </div>
                    ) : (
                      <Select
                        options={statusOptions}
                        defaultValue={formData.status}
                        onChange={handleSelectChange('status')}
                        placeholder="Select status"
                      />
                    )}
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <TextArea
                      value={formData.description}
                      onChange={(value) => handleInputChange('description', value)}
                      rows={4}
                      disabled={isViewMode}
                      placeholder="Describe what this rule does..."
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>
                </div>
              </ComponentCard>

              {/* Timestamps */}
              <ComponentCard title="Timestamps">
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Created:</span>
                    <div className="flex items-center gap-1">
                      <Clock size={14} className="text-gray-400" />
                      <span className="font-medium">{formData.createdAt}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Last Updated:</span>
                    <div className="flex items-center gap-1">
                      <Clock size={14} className="text-gray-400" />
                      <span className="font-medium">{formData.updatedAt}</span>
                    </div>
                  </div>
                </div>
              </ComponentCard>

              {/* Quick Actions */}
              {isViewMode && (
                <ComponentCard title="Quick Actions">
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                    >
                      Duplicate Rule
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                    >
                      {formData.status === "active" ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
                    >
                      View Usage History
                    </button>
                  </div>
                </ComponentCard>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              Cancel
            </button>
            
            {!isViewMode && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <Save size={16} />
                {isSubmitting ? "Saving..." : isCreateMode ? "Create Rule" : "Save Changes"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}