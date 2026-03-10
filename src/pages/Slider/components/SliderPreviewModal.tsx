// components/sliders/SliderPreviewModal.tsx
import { X, ExternalLink, CheckCircle, XCircle } from 'lucide-react';
import { Slider } from '../services/sliderApi';
import Badge from '../../../components/ui/badge/Badge';

interface SliderPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  slider: Slider | null;
}

export default function SliderPreviewModal({ isOpen, onClose, slider }: SliderPreviewModalProps) {
  if (!isOpen || !slider) return null;

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header - Compact */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
            Slider Preview
            {slider.image && (
              <span className="ml-2 text-sm text-gray-500 dark:text-gray-400 font-normal">
                ID: #{slider.id}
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

        {/* Content */}
        <div className="p-4">
          <div className="space-y-4">
            {/* Image Preview */}
            <div>
              <div className="relative w-full h-64 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <img
                  src={slider.image_url}
                  alt={`Slider ${slider.id}`}
                  className="w-full h-full object-contain p-2"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = `https://via.placeholder.com/800x400?text=Slider+${slider.id}`;
                    target.className = "w-full h-full object-cover";
                  }}
                />
              </div>
              
              <div className="flex items-center justify-between mt-2">
                <a
                  href={slider.image_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <ExternalLink size={12} />
                  Open original image
                </a>
                
                <Badge
                  size="sm"
                  color={slider.is_active ? "success" : "primary"}
                  className="inline-flex items-center gap-1"
                >
                  {slider.is_active ? (
                    <>
                      <CheckCircle size={12} />
                      Active
                    </>
                  ) : (
                    <>
                      <XCircle size={12} />
                      Inactive
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </div>

          {/* Footer Actions - Compact */}
          <div className="flex justify-end gap-2 pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}