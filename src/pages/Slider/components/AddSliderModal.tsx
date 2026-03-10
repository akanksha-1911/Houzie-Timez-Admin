// components/sliders/AddSliderModal.tsx
import { useState } from "react";
import { X, Save, Upload, Eye } from "lucide-react";
import Label from "../../../components/form/Label";
// import Input from "../../../components/form/input/InputField";
// import TextArea from "../../../components/form/input/TextArea";
import Select from "../../../components/form/Select";

interface AddSliderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: FormData) => Promise<void>;
  uploading?: boolean;
}

export default function AddSliderModal({ 
  isOpen, 
  onClose, 
  onSave, 
  uploading = false 
}: AddSliderModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isActive, setIsActive] = useState<string>("true"); // Default to true as string
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  if (!isOpen) return null;

  const statusOptions = [
    { value: "true", label: "Active" },
    { value: "false", label: "Inactive" },
  ];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError("Invalid file type. Please upload JPG, PNG, or WebP image.");
      return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      setError("File size too large. Maximum size is 5MB.");
      return;
    }

    setImageFile(file);
    setError(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // In AddSliderModal.tsx - Update handleSubmit function
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError(null);

  // Validation
  if (!imageFile) {
    setError("Please select an image file");
    return;
  }

  try {
    // Create FormData
    const formData = new FormData();
    
    // Append image file
    formData.append('image', imageFile);
    
    // Append other fields if they have values
    if (title.trim()) formData.append('title', title.trim());
    if (description.trim()) formData.append('description', description.trim());
    
    // **FIX: Send boolean as '1'/'0' instead of 'true'/'false' string**
    // Try different formats - your backend might expect '1'/'0' or actual boolean
    const isActiveBool = isActive === "true";
    
    // Try option 1: Send as '1'/'0' string
    formData.append('is_active', isActiveBool ? '1' : '0');
    
    // OR try option 2: Send as 'true'/'false' string
    // formData.append('is_active', isActiveBool.toString());
    
    console.log('Form data to be sent:');
    for (const pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    await onSave(formData);
    
    // Reset form on success
    resetForm();
  } catch (err: any) {
    setError(err.message || "Failed to add slider");
  }
};

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setImageFile(null);
    setIsActive("true");
    setPreviewUrl(null);
    setShowPreview(false);
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
            Add New Slider
          </h2>
          <button
            onClick={handleClose}
            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition"
            disabled={uploading}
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
            {/* Image Upload */}
            <div>
              <Label htmlFor="image" className="mb-1.5 text-sm">
                Image * (Max 5MB, JPG/PNG/WebP)
              </Label>
              <div className="mt-1">
                <input
                  type="file"
                  id="image"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={uploading}
                />
                <label
                  htmlFor="image"
                  className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition ${
                    uploading 
                      ? 'opacity-50 cursor-not-allowed border-gray-300 bg-gray-100 dark:border-gray-600 dark:bg-gray-800'
                      : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {previewUrl ? (
                    <div className="relative w-full h-full flex items-center justify-center p-2">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="max-h-28 max-w-full object-contain"
                      />
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 mb-2 text-gray-400" />
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Click to upload image
                      </span>
                    </>
                  )}
                </label>
                {imageFile && (
                  <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                    Selected: {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>
            </div>

            {/* Status */}
            <div>
              <Label className="mb-1.5 text-sm">Status *</Label>
              <Select
                options={statusOptions}
                defaultValue={isActive}
                onChange={(value) => setIsActive(value)}
                placeholder="Select status"
                className="text-sm"
                // disabled={uploading}
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Active sliders will be displayed on the website
              </p>
            </div>

            {/* Preview Section */}
            {showPreview && imageFile && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Preview:</span>
                  <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                    isActive === "true"
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {isActive === "true" ? 'Active' : 'Inactive'}
                  </div>
                </div>
                <div className="p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800">
                  {previewUrl && (
                    <div className="relative w-full h-40 rounded overflow-hidden mb-3">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  {title && (
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      {title}
                    </h3>
                  )}
                  {description && (
                    <p className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                      {description}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              disabled={!imageFile || uploading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Eye size={14} />
              {showPreview ? "Hide" : "Preview"}
            </button>
            
            <button
              type="button"
              onClick={handleClose}
              disabled={uploading}
              className="px-3 py-1.5 text-xs border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={!imageFile || uploading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <Save size={14} />
              {uploading ? "Uploading..." : "Create Slider"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}