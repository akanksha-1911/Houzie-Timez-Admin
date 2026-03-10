// components/BulkSamplesConfirmation.tsx
import { Plus, RefreshCw } from "lucide-react";

interface BulkSamplesConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isCreating: boolean;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
}

export default function BulkSamplesConfirmation({
  isOpen,
  onClose,
  onConfirm,
  isCreating,
  title = "Create Bulk Sample Patterns",
  description = "This will create <strong>27 sample patterns</strong> with different logic types and configurations. This action cannot be undone and will add multiple patterns to your database.",
  confirmText = "Create Samples",
  cancelText = "Cancel"
}: BulkSamplesConfirmationProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="bg-white dark:bg-gray-800 p-6 w-full max-w-md mx-4 border border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/20 mb-4">
            <Plus className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {title}
          </h3>
          <p 
            className="text-gray-600 dark:text-gray-400 mb-6 text-sm"
            dangerouslySetInnerHTML={{ __html: description }}
          />
          
          {/* <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md p-3 mb-4 text-left">
            <h4 className="font-medium text-blue-800 dark:text-blue-300 text-sm mb-2">
              What will be created:
            </h4>
            <ul className="text-blue-700 dark:text-blue-400 text-xs space-y-1">
              <li>• 5 Row Complete patterns</li>
              <li>• 5 Position Based patterns</li>
              <li>• 5 All Numbers patterns</li>
              <li>• 4 Count Based patterns</li>
              <li>• 4 Number Based patterns</li>
              <li>• 4 Number Range patterns</li>
            </ul>
          </div> */}
          
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isCreating}
              className="px-4 py-2 text-sm border border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700 transition disabled:opacity-50"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isCreating}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-green-500 text-white hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isCreating ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  {confirmText}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}