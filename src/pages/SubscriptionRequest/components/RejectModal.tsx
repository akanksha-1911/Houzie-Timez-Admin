import { useState } from "react";
import { X, XCircle } from "lucide-react";
import Label from "../../../components/form/Label";
import TextArea from "../../../components/form/input/TextArea";
import { SubscriptionRequest } from "../services/subscriptionReqApi";

interface RejectModalProps {
  request: SubscriptionRequest;
  onClose: () => void;
  onReject: (rejectionReason?: string) => void;
}

export default function RejectModal({ request, onClose, onReject }: RejectModalProps) {
  const [rejectionReason, setRejectionReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      alert("Please provide a rejection reason");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onReject(rejectionReason);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100001] flex items-center justify-center backdrop-blur-sm bg-black/30 p-4">
      <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-md border border-gray-200 dark:border-gray-800">
        {/* Header - More Compact */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                Reject Request
              </h2>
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
            {/* Warning Message - Compact */}
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900 rounded-lg p-2">
              <div className="flex items-start gap-2">
                <XCircle className="text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" size={16} />
                <div>
                  <p className="text-sm font-medium text-red-800 dark:text-red-300">
                    This action cannot be undone
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">
                    Host will be notified about the rejection
                  </p>
                </div>
              </div>
            </div>

            {/* Request Details - Compact */}
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">REQUEST DETAILS</p>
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
            </div>

            {/* Rejection Reason - Compact */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">
                  Rejection Reason*
                </Label>
                <span className="text-xs text-gray-500">
                  {rejectionReason.length}/500
                </span>
              </div>
              <TextArea
                value={rejectionReason}
                onChange={(value) => setRejectionReason(value)}
                rows={3}
                placeholder="Why are you rejecting this request? (Required)"
                className="text-sm border-gray-200 dark:border-gray-70"
              />
            </div>

            {/* Action Buttons - Compact */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !rejectionReason.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <XCircle size={14} />
                {isSubmitting ? "Rejecting..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}