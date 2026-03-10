// components/PlayerForm.tsx
import { useState } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Select from "../../../components/form/Select";
import Badge, { BadgeColor } from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import { X, Save, Mail, Phone, Calendar, Star } from "lucide-react";

interface Player {
  id: number;
  name: string;
  username: string;
  email: string;
  mobile: string;
  profile_image: string | null;
  referral_code: string;
  under_referral: string | null;
  referral_points: number;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
  gamesPlayed?: number;
  ticketsOwned?: number;
  totalWinnings?: string;
  address?: string;
  notes?: string;
  lastActive?: string;
}

interface PlayerFormProps {
  player?: Player | null;
  mode: "view" | "edit" | "create";
  onClose: () => void;
  onSave?: (player: Player) => void;
}

export default function PlayerForm({ player, mode, onClose, onSave }: PlayerFormProps) {
  const defaultPlayer: Player = {
    id: 0,
    name: "",
    username: "",
    email: "",
    mobile: "",
    profile_image: null,
    referral_code: "",
    under_referral: null,
    referral_points: 0,
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    gamesPlayed: 0,
    ticketsOwned: 0,
    totalWinnings: "$0",
    address: "",
    notes: "",
    lastActive: new Date().toISOString()
  };

  const [formData, setFormData] = useState<Player>(player || defaultPlayer);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const statusOptions = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  const handleInputChange = (field: keyof Player, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSelectChange = (field: keyof Player) => (value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value as any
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

  const getStatusColor = (status: string): BadgeColor => {
    switch (status) {
      case "active": return "success";
      case "inactive": return "warning";
      default: return "light";
    }
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
            {isCreateMode ? "Create New Player" : isViewMode ? "Player Details" : "Edit Player"} 
            {player?.name && ` - ${player.name}`}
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
            {/* Left Column - Editable Fields */}
            <div className="space-y-6">
              {/* Personal Information */}
              <ComponentCard title="Personal Information">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter player name"
                      className={isViewMode ? disabledInputClass : ""}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="username">Username *</Label>
                    <Input
                      id="username"
                      type="text"
                      value={formData.username}
                      onChange={(e) => handleInputChange('username', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter username"
                      className={isViewMode ? disabledInputClass : ""}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <div className="relative">
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        disabled={isViewMode}
                        placeholder="Enter email address"
                        className={`pl-10 ${isViewMode ? disabledInputClass : ""}`}
                        required
                      />
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="mobile">Phone Number *</Label>
                    <div className="relative">
                      <Input
                        id="mobile"
                        type="tel"
                        value={formData.mobile}
                        onChange={(e) => handleInputChange('mobile', e.target.value)}
                        disabled={isViewMode}
                        placeholder="Enter phone number"
                        className={`pl-10 ${isViewMode ? disabledInputClass : ""}`}
                        required
                      />
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>
                </div>
              </ComponentCard>

              {/* Referral Information */}
              <ComponentCard title="Referral Information">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="flex items-center justify-center gap-1">
                        <Star className="text-purple-600 dark:text-purple-400" size={20} />
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                          {formData.referral_points}
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Referral Points</div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {formData.gamesPlayed || 0}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Games Played</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                      <span className="text-gray-600 dark:text-gray-400">Referral Code:</span>
                      <span className="font-medium text-blue-600">{formData.referral_code}</span>
                    </div>
                    {formData.under_referral && (
                      <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                        <span className="text-gray-600 dark:text-gray-400">Under Referral:</span>
                        <span className="font-medium text-green-600">{formData.under_referral}</span>
                      </div>
                    )}
                  </div>
                </div>
              </ComponentCard>
            </div>

            {/* Right Column - Mixed Fields */}
            <div className="space-y-6">
              {/* Account Information */}
              <ComponentCard title="Account Information">
                <div className="space-y-4">
                  <div>
                    <Label>Status *</Label>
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

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <Label>Join Date</Label>
                      <div className="relative">
                        <Input
                          type="text"
                          value={new Date(formData.created_at).toLocaleDateString()}
                          disabled
                          className={`pr-10 ${disabledInputClass}`}
                        />
                        <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      </div>
                    </div>
                    <div>
                      <Label>Last Updated</Label>
                      <div className="relative">
                        <Input
                          type="text"
                          value={new Date(formData.updated_at).toLocaleDateString()}
                          disabled
                          className={`pr-10 ${disabledInputClass}`}
                        />
                        <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      </div>
                    </div>
                  </div>

                  {/* Game Statistics */}
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <Label>Tickets Owned</Label>
                      <Input
                        type="number"
                        value={formData.ticketsOwned || 0}
                        disabled
                        className={disabledInputClass}
                      />
                    </div>
                    <div>
                      <Label>Total Winnings</Label>
                      <Input
                        type="text"
                        value={formData.totalWinnings || "$0"}
                        disabled
                        className={disabledInputClass}
                      />
                    </div>
                  </div>
                </div>
              </ComponentCard>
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
                {isSubmitting ? "Saving..." : isCreateMode ? "Create Player" : "Save Changes"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}