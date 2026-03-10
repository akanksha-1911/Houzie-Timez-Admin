import { useState } from "react";
import Select from "../../../components/form/Select";
import Badge, { BadgeColor } from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { X, Save, Eye } from "lucide-react";
import { getUserTypeOptions, getCategoryColor } from "../services/faqApi";

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string; 
  for_user_type: "user" | "host" | "both";
  created_at?: string;
  updated_at?: string;
}

interface FAQFormProps {
  faq?: FAQ | null;
  mode: "view" | "edit" | "create";
  onClose: () => void;
  onSave?: (faq: FAQ) => Promise<void>;
  token?: string;
  onSuccess?: () => void;
}

export default function FAQForm({ 
  faq, 
  mode, 
  onClose, 
  onSave,
  token,
  onSuccess 
}: FAQFormProps) {
  const defaultFAQ: FAQ = {
    id: 0,
    question: "",
    answer: "",
    category: "General",
    for_user_type: "both",
  };

  const [formData, setFormData] = useState<FAQ>(faq || defaultFAQ);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userTypeOptions = getUserTypeOptions();

  const predefinedCategoryOptions = [
    { value: "General", label: "General" },
    { value: "Games", label: "Games" },
    { value: "Payment", label: "Payment" },
    { value: "Technical", label: "Technical" },
    { value: "Account", label: "Account" },
    { value: "Rules", label: "Rules" },
    { value: "Prizes", label: "Prizes" },
  ];

  const handleInputChange = (field: keyof FAQ, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleSelectChange = (field: keyof FAQ) => (value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value as any
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.question.trim()) {
      setError("Question is required");
      return;
    }
    
    if (!formData.answer.trim()) {
      setError("Answer is required");
      return;
    }
    
    if (!formData.category.trim()) {
      setError("Category is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    
    try {
      if (onSave) {
        // If parent provides onSave callback
        await onSave(formData);
      } else if (token) {
        // Direct API call if no onSave provided
        await saveFAQDirectly();
      } else {
        throw new Error("No save method provided");
      }
      
      // Call success callback if provided
      if (onSuccess) {
        onSuccess();
      }
      
      // Close the form on success
      onClose();
    } catch (err: any) {
      setError(err.message || "An error occurred while saving the FAQ");
      console.error("FAQ save error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveFAQDirectly = async () => {
    const apiUrl = "https://tambolatime.co.in/public/api/admin/faqs";
    
    // Prepare payload
    const payload = {
      question: formData.question,
      answer: formData.answer,
      category: formData.category,
      for_user_type: formData.for_user_type,
    };

    let method = 'POST';
    let url = apiUrl;
    
    // If editing existing FAQ
    if (mode === "edit" && formData.id) {
      method = 'PUT';
      url = `${apiUrl}/${formData.id}`;
    }

    const response = await fetch(url, {
      method: method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || `Failed to save FAQ: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (!result.status) {
      throw new Error(result.message || 'Failed to save FAQ');
    }

    return result.data;
  };

  const isViewMode = mode === "view";
  const isCreateMode = mode === "create";

  const disabledInputClass = "bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-white dark:border-gray-600 cursor-not-allowed";

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header - Compact */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
            {isCreateMode ? "Create FAQ" : isViewMode ? "FAQ Details" : "Edit FAQ"} 
            {faq?.question && (
              <span className="ml-2 text-sm text-gray-500 dark:text-gray-400 font-normal">
                {faq.question.substring(0, 25)}...
              </span>
            )}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {/* Question Input - Compact */}
            <div>
              <Label htmlFor="question" className="mb-1.5 text-sm">Question *</Label>
              <Input
                id="question"
                type="text"
                value={formData.question}
                onChange={(e) => handleInputChange('question', e.target.value)}
                disabled={isViewMode}
                placeholder="Enter the question"
                className={isViewMode ? disabledInputClass : "text-sm py-2"}
                required
              />
            </div>

            {/* Category and User Type - Compact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label className="mb-1.5 text-sm">Category *</Label>
                {isViewMode ? (
                  <div className="pt-1">
                    <Badge
                      size="sm"
                      color={getCategoryColor(formData.category) as BadgeColor}
                    >
                      {formData.category}
                    </Badge>
                  </div>
                ) : (
                  <Select
                    options={predefinedCategoryOptions}
                    defaultValue={formData.category}
                    onChange={handleSelectChange('category')}
                    placeholder="Select category"
                    className="text-sm"
                  />
                )}
              </div>

              <div>
                <Label className="mb-1.5 text-sm">User Type *</Label>
                {isViewMode ? (
                  <div className="pt-1">
                    <Badge
                      size="sm"
                      color={formData.for_user_type === "both" ? "success" : "primary"}
                    >
                      {formData.for_user_type.charAt(0).toUpperCase() + formData.for_user_type.slice(1)}
                    </Badge>
                  </div>
                ) : (
                  <Select
                    options={userTypeOptions}
                    defaultValue={formData.for_user_type}
                    onChange={handleSelectChange('for_user_type')}
                    placeholder="Select user type"
                    className="text-sm"
                  />
                )}
              </div>
            </div>

            {/* Answer TextArea - Compact */}
            <div>
              <Label htmlFor="answer" className="mb-1.5 text-sm">Answer *</Label>
              {isViewMode ? (
                <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800 min-h-[100px] text-sm">
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{formData.answer}</p>
                </div>
              ) : (
                <TextArea
                  value={formData.answer}
                  onChange={(value) => handleInputChange('answer', value)}
                  rows={4}
                  placeholder="Enter the answer..."
                  className="min-h-[100px] text-sm"
                />
              )}
            </div>
          </div>

          {/* Footer Actions - Compact */}
          <div className="flex justify-end gap-2 pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              <Eye size={14} />
              {showPreview ? "Hide" : "Preview"}
            </button>
            
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              Cancel
            </button>
            
            {!isViewMode && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <Save size={14} />
                {isSubmitting ? "Saving..." : isCreateMode ? "Create" : "Save"}
              </button>
            )}
          </div>

          {/* Inline Preview - Compact */}
          {showPreview && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Preview:</span>
                <div className="flex gap-1.5">
                  <Badge size="sm" color={getCategoryColor(formData.category) as BadgeColor}>
                    {formData.category}
                  </Badge>
                  <Badge size="sm" color={formData.for_user_type === "both" ? "success" : "primary"}>
                    {formData.for_user_type}
                  </Badge>
                </div>
              </div>
              <div className="p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  {formData.question}
                </h3>
                <p className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {formData.answer}
                </p>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}