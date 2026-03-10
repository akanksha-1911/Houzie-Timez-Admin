import { useState } from "react";
import { X, Calendar, CheckCircle } from "lucide-react";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import { SubscriptionRequest } from "../services/subscriptionReqApi";

interface ApproveModalProps {
  request: SubscriptionRequest;
  onClose: () => void;
  onApprove: (approvedStartDate: string, approvedEndDate: string, adminNotes?: string) => void;
}

export default function ApproveModal({ request, onClose, onApprove }: ApproveModalProps) {
  const [adminNotes, setAdminNotes] = useState("");
  const [approvedStartDate, setApprovedStartDate] = useState(
    request.requested_start_date.split('T')[0]
  );
  const [approvedEndDate, setApprovedEndDate] = useState(
    request.requested_end_date.split('T')[0]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{approved_start_date?: string; approved_end_date?: string; general?: string}>({});

  const validateDates = () => {
    const newErrors: {approved_start_date?: string; approved_end_date?: string} = {};

    if (!approvedStartDate) {
      newErrors.approved_start_date = "Start date is required";
    } else {
      const today = new Date().toISOString().split('T')[0];
      if (approvedStartDate < today) {
        newErrors.approved_start_date = "Cannot be in the past";
      }
    }

    if (!approvedEndDate) {
      newErrors.approved_end_date = "End date is required";
    }

    if (approvedStartDate && approvedEndDate) {
      const start = new Date(approvedStartDate);
      const end = new Date(approvedEndDate);
      
      if (start > end) {
        newErrors.approved_end_date = "Must be after start date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateDates()) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Format dates to ISO string format
      const formattedStartDate = new Date(approvedStartDate).toISOString();
      const formattedEndDate = new Date(approvedEndDate).toISOString();
      
      // Call onApprove with the correct parameters
      await onApprove(formattedStartDate, formattedEndDate, adminNotes || undefined);
    } catch (error: any) {
      // Handle API validation errors
      if (error.errors) {
        const backendErrors: any = {};
        Object.keys(error.errors).forEach(key => {
          if (error.errors[key] && error.errors[key].length > 0) {
            backendErrors[key] = error.errors[key][0]; // Take first error message
          }
        });
        setErrors(backendErrors);
      } else {
        setErrors({ general: error.message || "Failed to approve request" });
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100001] flex items-center justify-center backdrop-blur-sm bg-black/30 p-4">
      <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-lg border border-gray-200 dark:border-gray-800">
        {/* Header - Compact */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-lg">
              <CheckCircle className="text-green-600 dark:text-green-400" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                Approve Request
              </h2>
              <div className="flex items-center gap-2 mt-0.5"> 
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {request.plan.duration_value} {request.plan.duration}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          <div className="space-y-4">
            {/* Request Info - Compact */}
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">REQUEST INFO</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Host</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                    {request.host.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Plan</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                    {request.plan.name}
                  </p>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                <span className="font-medium">₹{request.plan_price}</span>
                {request.discounted_price && (
                  <span className="text-xs text-gray-500 ml-2">
                    (Was ₹{request.original_price})
                  </span>
                )}
              </div>
            </div>

            {/* Dates Section - Compact */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-gray-800 dark:text-white">Set Approved Dates</p>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="text-blue-500" size={14} />
                  <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Requested Period</p>
                </div>
                <div className="text-xs text-blue-600 dark:text-blue-400">
                  {new Date(request.requested_start_date).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  })} - {new Date(request.requested_end_date).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-sm">
                    Start Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={approvedStartDate}
                    onChange={(e) => {
                      setApprovedStartDate(e.target.value);
                      if (errors.approved_start_date) {
                        setErrors(prev => ({...prev, approved_start_date: undefined}));
                      }
                    }}
                    className={`text-sm ${errors.approved_start_date ? "border-red-500" : ""}`}
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.approved_start_date && (
                    <p className="text-xs text-red-500">{errors.approved_start_date}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label className="text-sm">
                    End Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={approvedEndDate}
                    onChange={(e) => {
                      setApprovedEndDate(e.target.value);
                      if (errors.approved_end_date) {
                        setErrors(prev => ({...prev, approved_end_date: undefined}));
                      }
                    }}
                    className={`text-sm ${errors.approved_end_date ? "border-red-500" : ""}`}
                    min={approvedStartDate || new Date().toISOString().split('T')[0]}
                  />
                  {errors.approved_end_date && (
                    <p className="text-xs text-red-500">{errors.approved_end_date}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Admin Notes - Compact */}
            <div className="space-y-2">
              <Label className="text-sm">Admin Notes (Optional)</Label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={2}
                placeholder="Add notes about this approval..."
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Will be visible in request history
              </p>
            </div>

            {/* General error display */}
            {errors.general && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">{errors.general}</p>
              </div>
            )}

            {/* Action Buttons - Compact */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <CheckCircle size={14} />
                {isSubmitting ? "Approving..." : "Approve Request"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}