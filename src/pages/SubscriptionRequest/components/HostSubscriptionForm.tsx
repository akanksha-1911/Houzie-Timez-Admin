import ComponentCard from "../../../components/common/ComponentCard";
import Badge from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { X, Calendar, User, Mail, Phone, CreditCard, Clock, CheckCircle, XCircle } from "lucide-react";

interface HostSubscription {
  id: number;
  hostName: string;
  email: string;
  mobile: string;
  currentPlan: string;
  originalPrice: string;
  discountedPrice: string | null;
  discountPercentage: string;
  requestedStartDate: string;
  requestedEndDate: string;
  approvedStartDate: string | null;
  approvedEndDate: string | null;
  status: "Pending" | "Approved" | "Rejected" | "Cancelled";
  adminNotes: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  host_id: number;
  plan_id: number;
  plan_price: string;
}

interface HostSubscriptionFormProps {
  subscription: HostSubscription;
  mode: "view";
  onClose: () => void;
}

export default function HostSubscriptionForm({ subscription, onClose }: HostSubscriptionFormProps) {
  const getBadgeColor = (status: string): "primary" | "success" | "error" | "warning" | "info" => {
    switch (status) {
      case "Approved":
        return "success";
      case "Pending":
        return "warning";
      case "Rejected":
        return "error";
      case "Cancelled":
        return "primary";
      default:
        return "primary";
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Custom class for disabled inputs
  const disabledInputClass = "bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-white dark:border-gray-600 cursor-not-allowed";

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
              Subscription Request Details
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Request ID: #{subscription.id}
              </p>
              <Badge 
                size="sm" 
                color={getBadgeColor(subscription.status)}
                variant="light"
                className="ml-2"
              >
                {subscription.status}
              </Badge>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Host Information */}
              <ComponentCard title="Host Information">
                <div className="space-y-4">
                  <div>
                    <Label>Host Name</Label>
                    <div className="flex items-center gap-2">
                      <User className="text-gray-400" size={16} />
                      <Input
                        type="text"
                        value={subscription.hostName}
                        disabled
                        className={disabledInputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Email Address</Label>
                    <div className="flex items-center gap-2">
                      <Mail className="text-gray-400" size={16} />
                      <Input
                        type="email"
                        value={subscription.email}
                        disabled
                        className={disabledInputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Mobile Number</Label>
                    <div className="flex items-center gap-2">
                      <Phone className="text-gray-400" size={16} />
                      <Input
                        type="text"
                        value={subscription.mobile}
                        disabled
                        className={disabledInputClass}
                      />
                    </div>
                  </div>
                </div>
              </ComponentCard>

              {/* Plan Information */}
              <ComponentCard title="Plan Details">
                <div className="space-y-4">
                  <div>
                    <Label>Plan Name</Label>
                    <Input
                      type="text"
                      value={subscription.currentPlan}
                      disabled
                      className={disabledInputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Duration</Label>
                      <div className="flex items-center gap-2">
                        <Clock className="text-gray-400" size={16} />
                        <Input
                          type="text"
                          value={subscription.requestedStartDate ? 
                            `${formatDate(subscription.requestedStartDate)} to ${formatDate(subscription.requestedEndDate)}` : 
                            "-"}
                          disabled
                          className={disabledInputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Price</Label>
                      <div className="flex items-center gap-2">
                        <CreditCard className="text-gray-400" size={16} />
                        <Input
                          type="text"
                          value={
                            subscription.discountedPrice ?
                              `₹${subscription.discountedPrice} (${subscription.discountPercentage}% OFF)` :
                              `₹${subscription.originalPrice}`
                          }
                          disabled
                          className={disabledInputClass}
                        />
                      </div>
                    </div>
                  </div>

                  {subscription.discountedPrice && (
                    <div className="flex items-center gap-2">
                      <Badge 
                        size="sm" 
                        color="success" 
                        variant="light"
                        startIcon={<CreditCard size={12} />}
                      >
                        Discount Applied: {subscription.discountPercentage}% OFF
                      </Badge>
                    </div>
                  )}
                </div>
              </ComponentCard>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Status & Dates */}
              <ComponentCard title="Status & Timeline">
                <div className="space-y-4">
                  <div>
                    <Label>Request Status</Label>
                    <div className="pt-2">
                      <Badge
                        size="md"
                        color={getBadgeColor(subscription.status)}
                        variant="light"
                        className="flex items-center gap-2"
                        startIcon={
                          subscription.status === "Approved" ? <CheckCircle size={16} /> :
                          subscription.status === "Rejected" ? <XCircle size={16} /> :
                          <Clock size={16} />
                        }
                      >
                        {subscription.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <Label>Requested Dates</Label>
                      <div className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} />
                          <span>From: {formatDate(subscription.requestedStartDate)}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar size={14} />
                          <span>To: {formatDate(subscription.requestedEndDate)}</span>
                        </div>
                      </div>
                    </div>

                    {subscription.approvedStartDate && (
                      <div>
                        <Label>Approved Dates</Label>
                        <div className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                          <div className="flex items-center gap-2">
                            <Calendar size={14} />
                            <span>From: {formatDate(subscription.approvedStartDate)}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Calendar size={14} />
                            <span>To: {formatDate(subscription.approvedEndDate)}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div>
                      <Label>Request Timeline</Label>
                      <div className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                        <div>Requested: {formatDateTime(subscription.createdAt)}</div>
                        {subscription.updatedAt !== subscription.createdAt && (
                          <div className="mt-1">Last Updated: {formatDateTime(subscription.updatedAt)}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </ComponentCard>

              {/* Admin Notes & Rejection Reason */}
              <ComponentCard title="Administration">
                <div className="space-y-4">
                  {subscription.adminNotes && (
                    <div>
                      <Label>Admin Notes</Label>
                      <TextArea
                        value={subscription.adminNotes}
                        rows={3}
                        disabled
                        className={disabledInputClass}
                      />
                    </div>
                  )}

                  {subscription.rejectionReason && (
                    <div>
                      <Label>Rejection Reason</Label>
                      <div className="mb-2">
                        <Badge 
                          size="sm" 
                          color="error" 
                          variant="light"
                          startIcon={<XCircle size={12} />}
                        >
                          Request Rejected
                        </Badge>
                      </div>
                      <TextArea
                        value={subscription.rejectionReason}
                        rows={3}
                        disabled
                        className={`${disabledInputClass} border-red-200 dark:border-red-900`}
                      />
                    </div>
                  )}

                  {!subscription.adminNotes && !subscription.rejectionReason && (
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                      No administrative notes or reasons provided.
                    </div>
                  )}
                </div>
              </ComponentCard>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}