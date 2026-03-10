// components/HostForm.tsx
import { useState, useEffect } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Select from "../../../components/form/Select";
import Badge from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import { Eye, X, Save, FileText, CheckCircle, XCircle, AlertCircle, RefreshCw, Star } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { Host } from "../services/hostsApi";
import { API_CONFIG } from "../../../config/api";

interface HostFormProps {
  host: Host;
  mode: "view" | "edit";
  onClose: () => void;
  onSave?: (host: Host) => void;
  onDelete?: (hostId: number) => void;
}

// API functions
const hostsApi = {
  async updateHost(token: string, hostId: number, data: any): Promise<Host> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/hosts/${hostId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to update host: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (!result.status) {
      throw new Error(result.message || 'Failed to update host');
    }

    return result.data;
  },

  async deleteHost(token: string, hostId: number): Promise<void> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/hosts/${hostId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete host: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (!result.status) {
      throw new Error(result.message || 'Failed to delete host');
    }
  }
};

export default function HostForm({ host, mode, onClose, onSave, onDelete }: HostFormProps) {
  const [formData, setFormData] = useState<Host>(host);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { getToken } = useAuth();

  const statusOptions = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
    { value: "suspended", label: "Suspended" },
  ];

  const kycStatusOptions = [
    { value: "pending", label: "Pending" },
    { value: "verified", label: "Verified" },
    { value: "rejected", label: "Rejected" },
    { value: "not_submitted", label: "Not Submitted" },
  ];

  // Update form data when host prop changes
  useEffect(() => {
    setFormData(host);
  }, [host]);

  const handleInputChange = (field: keyof Host, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleSelectChange = (field: keyof Host) => (value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "edit" && onSave) {
      setIsSubmitting(true);
      setError(null);
      setSuccess(null);
      
      try {
        const token = getToken();
        if (!token) {
          throw new Error('No authentication token found');
        }

        // Prepare data for API (only include fields that can be updated)
        const updateData = {
          name: formData.name,
          username: formData.username,
          email: formData.email,
          mobile: formData.mobile,
          dob: formData.dob,
          address: formData.address,
          status: formData.status,
          kyc_status: formData.kyc_status
        };

        const updatedHost = await hostsApi.updateHost(token, host.id, updateData);
        onSave(updatedHost);
        setSuccess('Host updated successfully!');
        
        // Auto-close after success
        setTimeout(() => {
          onClose();
        }, 1500);
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update host');
        console.error('Error updating host:', err);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);
    
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      await hostsApi.deleteHost(token, host.id);
      
      if (onDelete) {
        onDelete(host.id);
      }
      
      setSuccess('Host deleted successfully!');
      
      // Auto-close after success
      setTimeout(() => {
        onClose();
      }, 1500);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete host');
      console.error('Error deleting host:', err);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "success";
      case "inactive": return "warning";
      case "suspended": return "error";
      default: return "default";
    }
  };

  const getKYCStatusColor = (status: string) => {
    switch (status) {
      case "verified": return "success";
      case "pending": return "warning";
      case "rejected": return "error";
      case "not_submitted": return "default";
      default: return "default";
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isViewMode = mode === "view";
  const disabledInputClass = "bg-gray-50 text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-white dark:border-gray-600 cursor-not-allowed";

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
            {isViewMode ? "Host Details" : "Edit Host"} - {host.name}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1"
          >
            <X size={24} />
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle size={16} />
              <span className="font-medium">Error:</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {success && (
          <div className="mx-6 mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle size={16} />
              <span className="font-medium">Success:</span>
              <span>{success}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Basic Information */}
            <div className="space-y-6">
              {/* Basic Information */}
              <ComponentCard title="Basic Information">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter host name"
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
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter email address"
                      className={isViewMode ? disabledInputClass : ""}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="mobile">Mobile Number *</Label>
                    <Input
                      id="mobile"
                      type="tel"
                      value={formData.mobile}
                      onChange={(e) => handleInputChange('mobile', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter mobile number"
                      className={isViewMode ? disabledInputClass : ""}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={formData.dob ? formData.dob.split('T')[0] : ''}
                      onChange={(e) => handleInputChange('dob', e.target.value)}
                      disabled={isViewMode}
                      className={isViewMode ? disabledInputClass : ""}
                    />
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
                        {formData.ratings}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Ratings</div>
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

            {/* Right Column */}
            <div className="space-y-6">
              {/* Status & KYC */}
              <ComponentCard title="Status & Verification">
                <div className="space-y-4">
                  <div>
                    <Label>Account Status</Label>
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
                    <Label>KYC Status</Label>
                    {isViewMode ? (
                      <div className="pt-2">
                        <Badge
                          size="sm"
                          color={getKYCStatusColor(formData.kyc_status)}
                        >
                          {formData.kyc_status.split('_').map(word => 
                            word.charAt(0).toUpperCase() + word.slice(1)
                          ).join(' ')}
                        </Badge>
                      </div>
                    ) : (
                      <Select
                        options={kycStatusOptions}
                        defaultValue={formData.kyc_status}
                        onChange={handleSelectChange('kyc_status')}
                        placeholder="Select KYC status"
                      />
                    )}
                  </div>

                  {/* KYC Document */}
                  {formData.kyc_document && (
                    <div>
                      <Label>KYC Document</Label>
                      <div className="mt-2 flex items-center gap-3 p-3 border rounded-lg dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                        <FileText size={20} className="text-blue-600" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800 dark:text-white">
                            {formData.kyc_document.split('/').pop()}
                          </p>
                          <p className="text-xs text-gray-500">Uploaded on {formatDate(formData.created_at)}</p>
                        </div>
                        <a
                          href={`https://tambolatime.co.in/public/storage/${formData.kyc_document}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 p-1"
                          title="View Document"
                        >
                          <Eye size={16} />
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Profile Image */}
                  {formData.profile_image && (
                    <div>
                      <Label>Profile Image</Label>
                      <div className="mt-2">
                        <img 
                          src={`https://tambolatime.co.in/public/storage/${formData.profile_image}`}
                          alt="Profile"
                          className="w-20 h-20 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </ComponentCard>

              {/* Subscription & Dates */}
              <ComponentCard title="Subscription & Dates">
                <div className="space-y-4">
                  <div>
                    <Label>Subscription Plan</Label>
                    <div className="mt-2 p-3 border rounded-lg dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                      <p className="text-sm text-gray-800 dark:text-white">
                        {formData.subscription || "No active subscription"}
                      </p>
                      {!formData.subscription && (
                        <p className="text-xs text-gray-500 mt-1">Host has not subscribed to any plan yet</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                      <span className="text-gray-600 dark:text-gray-400">Join Date:</span>
                      <span className="font-medium">{formatDate(formData.created_at)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                      <span className="text-gray-600 dark:text-gray-400">Last Updated:</span>
                      <span className="font-medium">{formatDateTime(formData.updated_at)}</span>
                    </div>
                  </div>
                </div>
              </ComponentCard>
            </div>
          </div>

          {/* Additional Information */}
          <div className="mt-6">
            <ComponentCard title="Additional Information">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="address">Address</Label>
                  {isViewMode ? (
                    <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800 min-h-[44px]">
                      <p className="text-gray-700 dark:text-gray-300">{formData.address || "No address provided"}</p>
                    </div>
                  ) : (
                    <Input
                      id="address"
                      type="text"
                      value={formData.address || ''}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter address"
                    />
                  )}
                </div>
              </div>
            </ComponentCard>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-between items-center pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
            <div>
              {!isViewMode && onDelete && (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isDeleting}
                  className="flex items-center gap-2 px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {isDeleting ? <RefreshCw size={16} className="animate-spin" /> : <XCircle size={16} />}
                  {isDeleting ? "Deleting..." : "Delete Host"}
                </button>
              )}
            </div>

            <div className="flex gap-3">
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
                  {isSubmitting ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[100001] flex items-center justify-center backdrop-blur-sm bg-black/50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold mb-2 text-red-600">Confirm Deletion</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Are you sure you want to delete host "{host.name}"? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {isDeleting ? "Deleting..." : "Delete Host"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}