import { useState } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { X, Save, Eye } from "lucide-react";
import { toast } from "react-hot-toast";
import { notificationApi, Notification, CreateNotificationPayload } from "../services/notificationApi";

interface NotificationFormProps {
  notification?: Notification | null;
  mode: "view" | "edit" | "create";
  onClose: () => void;
  onSave?: (notification: Notification) => void;
}

export default function NotificationForm({ notification, mode, onClose, onSave }: NotificationFormProps) {
  const defaultNotification: Notification = {
    id: 0,
    title: "",
    message: "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const [formData, setFormData] = useState<Notification>(notification || defaultNotification);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; message?: string }>({});
  const [showPreview, setShowPreview] = useState(false);

  const handleInputChange = (field: keyof Notification, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { title?: string; message?: string } = {};
    
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    } else if (formData.title.length > 100) {
      newErrors.title = "Title must not exceed 100 characters";
    }
    
    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    } else if (formData.message.length < 10) {
      newErrors.message = "Message must be at least 10 characters";
    } else if (formData.message.length > 1000) {
      newErrors.message = "Message must not exceed 1000 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    if (mode === "create") {
      await handleCreateNotification();
    } else if (mode === "edit" && onSave) {
      setIsSubmitting(true);
      try {
        await onSave(formData);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleCreateNotification = async () => {
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('authToken') || '';
      
      const notificationData: CreateNotificationPayload = {
        title: formData.title.trim(),
        message: formData.message.trim(),
      };

      const createdNotification = await notificationApi.createNotification(token, notificationData);
      
      toast.success("Notification created successfully!");
      
      if (onSave) {
        onSave(createdNotification);
      }
      
      onClose();
    } catch (error) {
      console.error("Error creating notification:", error);
      toast.error(error instanceof Error ? error.message : "Failed to create notification");
    } finally {
      setIsSubmitting(false);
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
            {isCreateMode ? "Create New Notification" : isViewMode ? "Notification Details" : "Edit Notification"} 
            {notification?.title && !isCreateMode && ` - ${notification.title}`}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1"
            disabled={isSubmitting}
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6">
            {/* Single column layout for better flow */}
            <ComponentCard title="Notification Details">
              <div className="space-y-6">
                {/* Title Section */}
                <div>
                  <Label htmlFor="title" className="mb-2 block font-medium text-gray-700 dark:text-gray-300">
                    Title *
                  </Label>
                  <Input
                    id="title"
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    disabled={isViewMode || isSubmitting}
                    placeholder="Enter notification title"
                    className={`w-full ${errors.title ? 'border-red-500 focus:ring-red-500' : ''} ${isViewMode ? disabledInputClass : ''}`}
                    required
                    minLength={3}
                    maxLength={100}
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.title}
                    </p>
                  )}
                  {!isViewMode && !errors.title && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Provide a clear and concise title (3-100 characters)
                    </p>
                  )}
                </div>

                {/* Message Section */}
                <div>
                  <Label htmlFor="message" className="mb-2 block font-medium text-gray-700 dark:text-gray-300">
                    Message *
                  </Label>
                  {isViewMode ? (
                    <div className="p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800 min-h-[120px]">
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{formData.message}</p>
                    </div>
                  ) : (
                    <>
                      <TextArea
                        value={formData.message}
                        onChange={(value) => handleInputChange('message', value)}
                        rows={6}
                        placeholder="Enter notification message..."
                        className={`min-h-[120px] w-full ${errors.message ? 'border-red-500 focus:ring-red-500' : ''}`}
                        disabled={isSubmitting}
                        // required
                        minLength={10}
                        maxLength={1000}
                      />
                      {errors.message && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {errors.message}
                        </p>
                      )}
                      {!errors.message && (
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Write the full notification message (10-1000 characters)
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>
            </ComponentCard>

            {/* Preview Section (optional) */}
            {showPreview && (
              <ComponentCard title="Preview">
                <div className="space-y-3">
                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      {formData.title || "(No title)"}
                    </h3>
                    <div className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                      {formData.message || "(No message)"}
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500">
                      Preview of your notification
                    </div>
                  </div>
                </div>
              </ComponentCard>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap justify-end gap-3 pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
            {!isViewMode && (
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
                disabled={isSubmitting}
              >
                <Eye size={16} />
                {showPreview ? "Hide Preview" : "Preview"}
              </button>
            )}
            
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
              disabled={isSubmitting}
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
                {isSubmitting ? "Saving..." : isCreateMode ? "Create Notification" : "Save Changes"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}