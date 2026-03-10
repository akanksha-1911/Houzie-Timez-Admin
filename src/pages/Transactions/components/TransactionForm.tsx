import { useState } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Select from "../../../components/form/Select";
import Badge from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { X, Save, Download, DollarSign, Calendar, CreditCard, FileText } from "lucide-react";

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

interface TransactionFormProps {
  transaction?: Transaction | null;
  mode: "view" | "create";
  onClose: () => void;
  onSave?: (transaction: Transaction) => void;
}

export default function TransactionForm({ transaction, mode, onClose, onSave }: TransactionFormProps) {
  const defaultTransaction: Transaction = {
    id: `TXN_${Date.now()}`,
    hostName: "",
    email: "",
    plan: "",
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    status: "Paid",
    paymentMethod: "Manual",
    invoiceId: `INV_${Date.now()}`
  };

  const [formData, setFormData] = useState<Transaction>(transaction || defaultTransaction);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const statusOptions = [
    { value: "Paid", label: "Paid" },
    { value: "Pending", label: "Pending" },
    { value: "Refunded", label: "Refunded" },
    { value: "Failed", label: "Failed" },
  ];

  const paymentMethodOptions = [
    { value: "Rozarpay", label: "Rozarpay"},
    { value: "Stripe" , label: "Stripe"},
    { value: "Manual" , label: "Manual"},
    { value: "Bank Transfer" , label: "Bank Transfer"}
  ];

  const planOptions = [
    { value: "Plan 1 - Per Game", label: "Plan 1 - Per Game" },
    { value: "Plan 2 - 2 Days Access", label: "Plan 2 - 2 Days Access" },
    { value: "Plan 3 - Weekly Unlimited", label: "Plan 3 - Weekly Unlimited" },
    { value: "Trial Plan", label: "Trial Plan" },
  ];

  const handleInputChange = (field: keyof Transaction, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSelectChange = (field: keyof Transaction) => (value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "create" && onSave) {
      setIsSubmitting(true);
      try {
        await onSave(formData);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleDownloadInvoice = () => {
    console.log("Downloading invoice:", formData.invoiceId);
    alert(`Downloading invoice: ${formData.invoiceId}`);
  };

  const isViewMode = mode === "view";
  const isCreateMode = mode === "create";

  // Custom class for disabled inputs
  const disabledInputClass = "bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-white dark:border-gray-600 cursor-not-allowed";

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
            {isCreateMode ? "Create New Transaction" : "Transaction Details"} 
            {transaction?.id && ` - ${transaction.id}`}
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
              {/* Transaction Information */}
              <ComponentCard title="Transaction Information">
                <div className="space-y-4">
                  {isViewMode && (
                    <div>
                      <Label>Transaction ID</Label>
                      <Input
                        type="text"
                        value={formData.id}
                        disabled
                        className={disabledInputClass}
                      />
                    </div>
                  )}

                  <div>
                    <Label>Invoice ID</Label>
                    <Input
                      type="text"
                      value={formData.invoiceId}
                      onChange={(e) => handleInputChange('invoiceId', e.target.value)}
                      disabled={isViewMode}
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Amount</Label>
                      <div className="relative">
                        <Input
                          type="number"
                          value={formData.amount}
                          onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                          disabled={isViewMode}
                          className={isViewMode ? disabledInputClass : "pl-10"}
                        />
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      </div>
                    </div>
                    <div>
                      <Label>Date</Label>
                      <div className="relative">
                        <Input
                          type="date"
                          value={formData.date}
                          onChange={(e) => handleInputChange('date', e.target.value)}
                          disabled={isViewMode}
                          className={isViewMode ? disabledInputClass : "pr-10"}
                        />
                        <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      </div>
                    </div>
                  </div>
                </div>
              </ComponentCard>

              {/* Host Information */}
              <ComponentCard title="Host Information">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="hostName">Host Name</Label>
                    <Input
                      id="hostName"
                      type="text"
                      value={formData.hostName}
                      onChange={(e) => handleInputChange('hostName', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter host name"
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter email address"
                      className={isViewMode ? disabledInputClass : ""}
                    />
                  </div>

                  <div>
                    <Label>Plan</Label>
                    {isViewMode ? (
                      <Input
                        type="text"
                        value={formData.plan}
                        disabled
                        className={disabledInputClass}
                      />
                    ) : (
                      <Select
                        options={planOptions}
                        defaultValue={formData.plan}
                        onChange={handleSelectChange('plan')}
                        placeholder="Select plan"
                      />
                    )}
                  </div>
                </div>
              </ComponentCard>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Payment Details */}
              <ComponentCard title="Payment Details">
                <div className="space-y-4">
                  <div>
                    <Label>Status</Label>
                    {isViewMode ? (
                      <div className="pt-2">
                        <Badge
                          size="sm"
                          color={
                            formData.status === "Paid" ? "success" :
                            formData.status === "Pending" ? "warning" :
                            formData.status === "Refunded" ? "info" : "error"
                          }
                        >
                          {formData.status}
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
                    <Label>Payment Method</Label>
                    {isViewMode ? (
                      <div className="pt-2">
                        <Badge
                          size="sm"
                        //   color={
                        //     formData.paymentMethod === "Razorpay" ? "blue" :
                        //     formData.paymentMethod === "Stripe" ? "purple" :
                        //     formData.paymentMethod === "Manual" ? "gray" : "green"
                        //   }
                        >
                          {formData.paymentMethod}
                        </Badge>
                      </div>
                    ) : (
                      <Select
                        options={paymentMethodOptions}
                        defaultValue={formData.paymentMethod}
                        onChange={handleSelectChange('paymentMethod')}
                        placeholder="Select payment method"
                      />
                    )}
                  </div>

                  {formData.paymentMethod === "Razorpay" && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        💡 <a href="#" className="underline">View in Razorpay Dashboard</a>
                      </p>
                    </div>
                  )}

                  {formData.paymentMethod === "Stripe" && (
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-md">
                      <p className="text-sm text-purple-700 dark:text-purple-300">
                        💡 <a href="#" className="underline">View in Stripe Dashboard</a>
                      </p>
                    </div>
                  )}
                </div>
              </ComponentCard>

              {/* Additional Information */}
              <ComponentCard title="Additional Information">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <TextArea
                      value={formData.description || ''}
                      onChange={(value) => handleInputChange('description', value)}
                      rows={3}
                      disabled={isViewMode}
                      placeholder="Add transaction notes or description..."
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
                      onClick={handleDownloadInvoice}
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                    >
                      <Download size={16} />
                      Download Invoice (PDF)
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                    >
                      <FileText size={16} />
                      Generate Refund
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
                    >
                      <CreditCard size={16} />
                      Payment Gateway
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
                {isSubmitting ? "Creating..." : "Create Transaction"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}