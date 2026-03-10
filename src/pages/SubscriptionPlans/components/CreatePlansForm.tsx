import { useState, useEffect } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Select from "../../../components/form/Select";
import Badge from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { X, Save, Eye, Plus, Minus, Check, DollarSign, AlertCircle, CheckCircle, Edit } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { SubscriptionPlan, subscriptionPlansApi } from "../services/subscriptionApi";

interface PlanFormProps {
  plan?: SubscriptionPlan | null;
  mode: "view" | "create" | "edit";
  onClose: () => void;
  onSave?: () => void;
}

interface PlanFormData {
  name: string;
  description: string;
  duration: 'months' | 'days' | 'years';
  duration_value: number;
  original_price: number;
  discounted_price?: number;
  features: string[];
  is_popular: boolean;
  sort_order: number;
}

const defaultPlan: PlanFormData = {
  name: "",
  description: "",
  duration: 'months',
  duration_value: 1,
  original_price: 0,
  features: [""],
  is_popular: false,
  sort_order: 1,
};

const durationOptions = [
  { value: "days", label: "Days" },
  { value: "months", label: "Months" },
  { value: "years", label: "Years" },
];

export default function PlanForm({ plan, mode, onClose, onSave }: PlanFormProps) {
  const [formData, setFormData] = useState<PlanFormData>(defaultPlan);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { getToken } = useAuth();

  useEffect(() => {
    if (plan) {
      // For view mode, populate form with plan data
      setFormData({
        name: plan.name || "",
        description: plan.description || "",
        duration: plan.duration || 'months',
        duration_value: plan.duration_value || 1,
        original_price: parseFloat(plan.original_price) || 0,
        discounted_price: plan.discounted_price ? parseFloat(plan.discounted_price) : undefined,
        features: plan.features && plan.features.length > 0 ? plan.features : [""],
        is_popular: plan.is_popular || false,
        sort_order: plan.sort_order || 1,
      });
    } else {
      setFormData(defaultPlan);
    }
    // If mode is "edit", start in editing mode
    setIsEditing(mode === "create" || mode === "edit");
  }, [plan, mode]);

  const handleInputChange = (field: keyof PlanFormData, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleSelectChange = (field: keyof PlanFormData) => (value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...formData.features];
    newFeatures[index] = value;
    setFormData(prev => ({
      ...prev,
      features: newFeatures
    }));
  };

  const addFeature = () => {
    setFormData(prev => ({
      ...prev,
      features: [...prev.features, ""]
    }));
  };

  const removeFeature = (index: number) => {
    if (formData.features.length > 1) {
      setFormData(prev => ({
        ...prev,
        features: prev.features.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (mode === "create" || isEditing) {
      setIsSubmitting(true);
      setError(null);
      setSuccess(null);
      
      try {
        const token = getToken();
        if (!token) {
          throw new Error('No authentication token found');
        }

        // Validate required fields
        if (!formData.name.trim()) {
          throw new Error('Plan name is required');
        }
        if (formData.original_price <= 0) {
          throw new Error('Original price must be greater than 0');
        }
        if (formData.duration_value <= 0) {
          throw new Error('Duration value must be greater than 0');
        }
        if (formData.sort_order <= 0) {
          throw new Error('Sort order must be greater than 0');
        }

        // Filter out empty features
        const validFeatures = formData.features.filter(f => f.trim() !== "");

        // Prepare data for API
        const apiData = {
          name: formData.name,
          duration: formData.duration,
          duration_value: formData.duration_value,
          original_price: formData.original_price,
          discounted_price: formData.discounted_price,
          description: formData.description,
          features: validFeatures,
          is_popular: formData.is_popular,
          sort_order: formData.sort_order,
        };

        if (mode === "create") {
          await subscriptionPlansApi.createPlan(token, apiData);
          setSuccess('Plan created successfully!');
        } else if (plan && isEditing) {
          await subscriptionPlansApi.updatePlan(token, plan.id, apiData);
          setSuccess('Plan updated successfully!');
        }
        
        if (onSave) {
          onSave();
        }
        
        // Auto-close after success for create mode
        if (mode === "create") {
          setTimeout(() => {
            onClose();
          }, 1500);
        } else {
          // For edit mode, just exit edit mode
          setIsEditing(false);
        }
        
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to ${mode === "create" ? "create" : "update"} plan`);
        console.error(`Error ${mode === "create" ? "creating" : "updating"} plan:`, err);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const isViewMode = mode === "view" && !isEditing;
  const isCreateMode = mode === "create";
  const isEditMode = mode === "edit";

  const disabledInputClass = "bg-gray-50 text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 cursor-not-allowed";

  const getDurationLabel = (duration: string, value: number): string => {
    return `${value} ${duration}${value > 1 ? 's' : ''}`;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(price);
  };

  const calculateDiscountPercentage = () => {
    if (!formData.discounted_price || formData.discounted_price >= formData.original_price) {
      return 0;
    }
    return Math.round(((formData.original_price - formData.discounted_price) / formData.original_price) * 100);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch {
      return dateString;
    }
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-sm bg-black/30 p-4">
      <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white truncate">
              {isCreateMode ? "Create New Plan" : isEditMode ? "Edit Plan" : isEditing ? "Edit Plan" : "Plan Details"} 
              {plan?.name && ` - ${plan.name}`}
            </h2>
            {plan && !isEditing && (
              <Badge
                size="sm"
                color={plan.is_active ? "success" : "error"}
                className="ml-2"
              >
                {plan.is_active ? 'Active' : 'Inactive'}
              </Badge>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1 flex-shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        {(error || success) && (
          <div className="mx-4 mt-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertCircle size={16} />
                  <span className="font-medium">Error:</span>
                  <span className="text-sm">{error}</span>
                </div>
              </div>
            )}
            {success && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle size={16} />
                  <span className="font-medium">Success:</span>
                  <span className="text-sm">{success}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-4">
          <div className="space-y-4">
            {/* Plan Basic Info */}
            <ComponentCard title="Plan Information" className="p-4">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="name" className="text-sm">Plan Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    disabled={isViewMode}
                    placeholder="e.g., Professional Plan"
                    className={`text-sm ${isViewMode ? disabledInputClass : ""}`}
                    required={!isViewMode}
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm">Description *</Label>
                  {isViewMode ? (
                    <div className="p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800 min-h-[60px]">
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {formData.description || "No description provided"}
                      </p>
                    </div>
                  ) : (
                    <TextArea
                      value={formData.description}
                      onChange={(value) => handleInputChange('description', value)}
                      rows={3}
                      placeholder="Describe what this plan offers..."
                      className="text-sm"
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm">Duration Type *</Label>
                    {isViewMode ? (
                      <div className="pt-1">
                        <Badge size="sm" color="primary">
                          {formData.duration.charAt(0).toUpperCase() + formData.duration.slice(1)}
                        </Badge>
                      </div>
                    ) : (
                      <Select
                        options={durationOptions}
                        defaultValue={formData.duration}
                        onChange={handleSelectChange('duration')}
                        placeholder="Select duration type"
                        className="text-sm"
                      />
                    )}
                  </div>

                  <div>
                    <Label htmlFor="sort_order" className="text-sm">Sort Order *</Label>
                    <Input
                      id="sort_order"
                      type="number"
                      value={formData.sort_order}
                      onChange={(e) => handleInputChange('sort_order', parseInt(e.target.value) || 0)}
                      disabled={isViewMode}
                      minLength={1}
                      className={`text-sm ${isViewMode ? disabledInputClass : ""}`}
                      required={!isViewMode}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="duration_value" className="text-sm">Duration Value *</Label>
                  <Input
                    id="duration_value"
                    type="number"
                    value={formData.duration_value}
                    onChange={(e) => handleInputChange('duration_value', parseInt(e.target.value) || 0)}
                    disabled={isViewMode}
                    minLength={1}
                    className={`text-sm ${isViewMode ? disabledInputClass : ""}`}
                    required={!isViewMode}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Duration: {getDurationLabel(formData.duration, formData.duration_value)}
                  </div>
                </div>
              </div>
            </ComponentCard>

            {/* Pricing Information */}
            <ComponentCard title="Pricing Information" className="p-4">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="original_price" className="text-sm">Original Price (₹) *</Label>
                  <div className="relative">
                    <Input
                      id="original_price"
                      type="number"
                      value={formData.original_price}
                      onChange={(e) => handleInputChange('original_price', parseFloat(e.target.value) || 0)}
                      disabled={isViewMode}
                      minLength={0}
                      step={0.01}
                      className={`text-sm pl-8 ${isViewMode ? disabledInputClass : ""}`}
                      required={!isViewMode}
                    />
                    <div className="absolute left-2.5 top-1/2 transform -translate-y-1/2">
                      <DollarSign size={14} className="text-gray-400" />
                    </div>
                  </div>
                  {isViewMode && (
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Display: {formatPrice(formData.original_price)}
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="discounted_price" className="text-sm">Discounted Price (₹)</Label>
                  <div className="relative">
                    <Input
                      id="discounted_price"
                      type="number"
                      value={formData.discounted_price || ''}
                      onChange={(e) => handleInputChange('discounted_price', parseFloat(e.target.value))}
                      disabled={isViewMode}
                      minLength={0}
                      step={0.01}
                      className={`text-sm pl-8 ${isViewMode ? disabledInputClass : ""}`}
                    />
                    <div className="absolute left-2.5 top-1/2 transform -translate-y-1/2">
                      <DollarSign size={14} className="text-gray-400" />
                    </div>
                  </div>
                  {formData.discounted_price && formData.discounted_price < formData.original_price && (
                    <div className="mt-1 text-xs text-green-600 font-medium">
                      Save {calculateDiscountPercentage()}% ({formatPrice(formData.original_price - formData.discounted_price)})
                    </div>
                  )}
                  {isViewMode && formData.discounted_price && (
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Display: {formatPrice(formData.discounted_price)}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="is_popular"
                    checked={formData.is_popular}
                    onChange={(e) => handleInputChange('is_popular', e.target.checked)}
                    disabled={isViewMode}
                    className="w-3.5 h-3.5 text-blue-600 rounded focus:ring-blue-500 disabled:opacity-50"
                  />
                  <label htmlFor="is_popular" className="text-xs text-gray-700 dark:text-gray-300">
                    Mark as popular plan
                  </label>
                </div>
              </div>
            </ComponentCard>

            {/* Features */}
            <ComponentCard title="Features" className="p-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between mb-1">
                  <Label className="text-sm mb-0">Features *</Label>
                  {!isViewMode && (
                    <button
                      type="button"
                      onClick={addFeature}
                      className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400"
                    >
                      <Plus size={12} />
                      Add Feature
                    </button>
                  )}
                </div>
                
                {formData.features.length === 0 ? (
                  <div className="text-center py-4 text-sm text-gray-500">
                    No features added
                  </div>
                ) : (
                  formData.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check size={14} className="text-green-500 flex-shrink-0" />
                      {isViewMode ? (
                        <div className="flex-1 p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800">
                          <p className="text-gray-700 dark:text-gray-300">{feature}</p>
                        </div>
                      ) : (
                        <>
                          <Input
                            type="text"
                            value={feature}
                            onChange={(e) => handleFeatureChange(index, e.target.value)}
                            placeholder={`Feature ${index + 1}`}
                            className="text-sm flex-1"
                            required={!isViewMode}
                          />
                          {formData.features.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeFeature(index)}
                              className="p-1.5 text-gray-500 hover:text-red-500 transition flex-shrink-0"
                              disabled={isViewMode}
                            >
                              <Minus size={14} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  ))
                )}
                {!isViewMode && (
                  <p className="text-xs text-gray-500 mt-1">
                    Note: Empty features will be automatically removed
                  </p>
                )}
              </div>
            </ComponentCard>
          </div>

          {/* Footer Actions */}
          <div className="sticky bottom-0 bg-white dark:bg-gray-900 pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              {isViewMode && plan && (
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Last updated: {formatDate(plan.updated_at)}
                </div>
              )}
              
              <div className="flex justify-end gap-2 ml-auto">
                {(isCreateMode || isEditing) && (
                  <button
                    type="button"
                    onClick={() => setShowPreview(!showPreview)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
                  >
                    <Eye size={12} />
                    {showPreview ? "Hide Preview" : "Show Preview"}
                  </button>
                )}
                
                {isViewMode && plan && mode === "view" && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                  >
                    <Edit size={12} />
                    Edit Plan
                  </button>
                )}
                
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
                >
                  {isEditing ? 'Cancel Edit' : 'Close'}
                </button>
                
                {(isCreateMode || isEditing) && (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <Save size={12} />
                    {isSubmitting 
                      ? (isCreateMode ? "Creating..." : "Updating...") 
                      : (isCreateMode ? "Create Plan" : "Update Plan")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}