import { useState } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Select from "../../../components/form/Select";
import Badge from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { X, Save, Calendar, Clock, User, Mail, Gift } from "lucide-react";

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

interface ReferralActivityFormProps {
  activity?: ReferralActivity | null;
  mode: "view" | "edit" | "create";
  onClose: () => void;
  onSave?: (activity: ReferralActivity) => void;
}

export default function ReferralActivityForm({ activity, mode, onClose, onSave }: ReferralActivityFormProps) {
  const defaultActivity: ReferralActivity = {
    id: 0,
    referrer: { name: "", email: "", userId: "" },
    referredUser: { name: "", email: "", userId: "" },
    action: "signup",
    pointsEarned: 0,
    date: new Date().toISOString().split('T')[0] + " " + new Date().toTimeString().split(' ')[0].substring(0, 5),
    status: "pending",
    referralCode: ""
  };

  const [formData, setFormData] = useState<ReferralActivity>(activity || defaultActivity);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const actionOptions = [
    { value: "signup", label: "Sign Up" },
    { value: "first_game", label: "First Game" },
    { value: "first_payment", label: "First Payment" },
    { value: "referral_completed", label: "Referral Completed" },
  ];

  const statusOptions = [
    { value: "completed", label: "Completed" },
    { value: "pending", label: "Pending" },
    { value: "failed", label: "Failed" },
  ];

  const handleInputChange = (field: keyof ReferralActivity, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleReferrerChange = (field: keyof ReferralActivity['referrer'], value: string) => {
    setFormData(prev => ({
      ...prev,
      referrer: {
        ...prev.referrer,
        [field]: value
      }
    }));
  };

  const handleReferredUserChange = (field: keyof ReferralActivity['referredUser'], value: string) => {
    setFormData(prev => ({
      ...prev,
      referredUser: {
        ...prev.referredUser,
        [field]: value
      }
    }));
  };

  const handleSelectChange = (field: keyof ReferralActivity) => (value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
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

  const isViewMode = mode === "view";
  const isCreateMode = mode === "create";

  const disabledInputClass = "bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-white dark:border-gray-600 cursor-not-allowed";

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
            {isCreateMode ? "Create Referral Activity" : isViewMode ? "Referral Activity Details" : "Edit Referral Activity"} 
            {activity?.id && ` - #${activity.id}`}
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
              {/* Referrer Information */}
              <ComponentCard title="Referrer Information">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="referrerName">Name</Label>
                    <div className="relative">
                      <Input
                        id="referrerName"
                        type="text"
                        value={formData.referrer.name}
                        onChange={(e) => handleReferrerChange('name', e.target.value)}
                        disabled={isViewMode}
                        placeholder="Enter referrer name"
                        className={isViewMode ? disabledInputClass : "pr-10"}
                      />
                      <User className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="referrerEmail">Email</Label>
                    <div className="relative">
                      <Input
                        id="referrerEmail"
                        type="email"
                        value={formData.referrer.email}
                        onChange={(e) => handleReferrerChange('email', e.target.value)}
                        disabled={isViewMode}
                        placeholder="Enter referrer email"
                        className={isViewMode ? disabledInputClass : "pr-10"}
                      />
                      <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="referrerUserId">User ID</Label>
                    <Input
                      id="referrerUserId"
                      type="text"
                      value={formData.referrer.userId}
                      onChange={(e) => handleReferrerChange('userId', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter user ID"
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>
                </div>
              </ComponentCard>

              {/* Activity Details */}
              <ComponentCard title="Activity Details">
                <div className="space-y-4">
                  <div>
                    <Label>Action Type</Label>
                    {isViewMode ? (
                      <div className="pt-2">
                        <Badge
                          size="sm"
                          color={getActionColor(formData.action)}
                        >
                          {actionOptions.find(opt => opt.value === formData.action)?.label}
                        </Badge>
                      </div>
                    ) : (
                      <Select
                        options={actionOptions}
                        defaultValue={formData.action}
                        onChange={handleSelectChange('action')}
                        placeholder="Select action type"
                      />
                    )}
                  </div>

                  <div>
                    <Label htmlFor="pointsEarned">Points Earned</Label>
                    <div className="relative">
                      <Input
                        id="pointsEarned"
                        type="number"
                        value={formData.pointsEarned}
                        onChange={(e) => handleInputChange('pointsEarned', parseInt(e.target.value) || 0)}
                        disabled={isViewMode}
                        placeholder="Enter points earned"
                        className={isViewMode ? disabledInputClass : "pr-10"}
                      />
                      <Gift className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="referralCode">Referral Code</Label>
                    <Input
                      id="referralCode"
                      type="text"
                      value={formData.referralCode || ''}
                      onChange={(e) => handleInputChange('referralCode', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter referral code"
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Referred User Information */}
              <ComponentCard title="Referred User Information">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="referredUserName">Name</Label>
                    <div className="relative">
                      <Input
                        id="referredUserName"
                        type="text"
                        value={formData.referredUser.name}
                        onChange={(e) => handleReferredUserChange('name', e.target.value)}
                        disabled={isViewMode}
                        placeholder="Enter referred user name"
                        className={isViewMode ? disabledInputClass : "pr-10"}
                      />
                      <User className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="referredUserEmail">Email</Label>
                    <div className="relative">
                      <Input
                        id="referredUserEmail"
                        type="email"
                        value={formData.referredUser.email}
                        onChange={(e) => handleReferredUserChange('email', e.target.value)}
                        disabled={isViewMode}
                        placeholder="Enter referred user email"
                        className={isViewMode ? disabledInputClass : "pr-10"}
                      />
                      <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="referredUserId">User ID</Label>
                    <Input
                      id="referredUserId"
                      type="text"
                      value={formData.referredUser.userId}
                      onChange={(e) => handleReferredUserChange('userId', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter user ID"
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>
                </div>
              </ComponentCard>

              {/* Status & Timestamps */}
              <ComponentCard title="Status & Timestamps">
                <div className="space-y-4">
                  <div>
                    <Label>Status</Label>
                    {isViewMode ? (
                      <div className="pt-2">
                        <Badge
                          size="sm"
                          color={getStatusColor(formData.status)}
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
                    <Label htmlFor="date">Activity Date & Time</Label>
                    <div className="relative">
                      <Input
                        id="date"
                        type="datetime-local"
                        value={formData.date.replace(' ', 'T')}
                        onChange={(e) => handleInputChange('date', e.target.value.replace('T', ' '))}
                        disabled={isViewMode}
                        className={isViewMode ? disabledInputClass : "pr-10"}
                      />
                      <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Activity ID:</span>
                      <span className="font-medium">#{formData.id || 'New'}</span>
                    </div>
                    {activity?.id && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Created:</span>
                        <div className="flex items-center gap-1">
                          <Clock size={14} className="text-gray-400" />
                          <span className="font-medium">{activity.date}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </ComponentCard>

              {/* Additional Information */}
              <ComponentCard title="Additional Information">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="notes">Admin Notes</Label>
                    <TextArea
                      value={formData.notes || ''}
                      onChange={(value) => handleInputChange('notes', value)}
                      rows={3}
                      disabled={isViewMode}
                      placeholder="Add any additional notes..."
                      className={isViewMode ? disabledInputClass : ""}
                    />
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
                      Resend Notification
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                    >
                      {formData.status === "pending" ? "Approve" : "Mark Pending"}
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
                    >
                      View User Profile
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
                {isSubmitting ? "Saving..." : isCreateMode ? "Create Activity" : "Save Changes"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}