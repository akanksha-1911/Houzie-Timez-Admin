import { useState, useEffect, SyntheticEvent } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Badge, { BadgeColor } from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import { X, Download, Check, X as RejectIcon, User, Mail, Phone, MapPin, Calendar, FileText } from "lucide-react";
import type { KYCRequest, KYCUpdateRequest } from "../services/kycApi";
import { kycApi } from "../services/kycApi";

interface KYCDetailModalProps {
  kyc: KYCRequest;
  mode: "view" | "action";
  onClose: () => void;
  onStatusUpdate: (hostId: number, updateData: KYCUpdateRequest) => Promise<any>;
}

export default function KYCDetailModal({ kyc, mode, onClose, onStatusUpdate }: KYCDetailModalProps) {
  const [notes] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [action, setAction] = useState<"approved" | "rejected" | null>(null);
  const [profileImageUrl, setProfileImageUrl] = useState<string>("");
  const [kycDocumentUrl, setKycDocumentUrl] = useState<string>("");
  const [imageLoading, setImageLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadProfileImage = async (): Promise<void> => {
      try {
        const url = await kycApi.getProfileImageUrl(kyc.profile_image);
        setProfileImageUrl(url);
      } catch (error) {
        console.error("Failed to load profile image:", error);
        setProfileImageUrl('https://via.placeholder.com/64');
      }
    };

    const loadKycDocument = async (): Promise<void> => {
      try {
        const url = await kycApi.getKYCImageUrl(kyc.kyc_document);
        setKycDocumentUrl(url);
      } catch (error) {
        console.error("Failed to load KYC document:", error);
      }
    };

    loadProfileImage();
    loadKycDocument();
  }, [kyc.profile_image, kyc.kyc_document]);

  const handleStatusUpdate = async (status: "approved" | "rejected"): Promise<void> => {
    if (mode !== "action") return;

    setIsLoading(true);
    setAction(status);

    try {
      await onStatusUpdate(kyc.id, {
        kyc_status: status,
        notes: notes.trim() || undefined
      });
      onClose();
    } catch (error) {
      console.error("Failed to update KYC status:", error);
      alert("Failed to update KYC status. Please try again.");
    } finally {
      setIsLoading(false);
      setAction(null);
    }
  };

  const handleDownloadDocument = (): void => {
    if (kycDocumentUrl) {
      window.open(kycDocumentUrl, '_blank');
    } else {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://tambolatime.co.in/public/api';
      const storageBaseUrl = baseUrl.replace('/api', '');
      const documentUrl = `${storageBaseUrl}/storage/${kyc.kyc_document}`;
      window.open(documentUrl, '_blank');
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string): BadgeColor => {
    switch (status) {
      case "pending":
        return "warning";
      case "approved":
        return "success";
      case "rejected":
        return "error";
      default:
        return "primary";
    }
  };

  const getStatusLabel = (status: string): string => {
    switch (status) {
      case "pending":
        return "Pending";
      case "approved":
        return "Approved";
      case "rejected":
        return "Rejected";
      default:
        return status;
    }
  };

  const getDirectImageUrl = (imagePath: string, _p0: string): string => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://tambolatime.co.in/public/api';
    const storageBaseUrl = baseUrl.replace('/api', '');
    return `${storageBaseUrl}/storage/${imagePath}`;
  };

  const handleImageLoad = (): void => {
    setImageLoading(false);
  };

  const handleImageError = (e: SyntheticEvent<HTMLImageElement>): void => {
    setImageLoading(false);
    // Set fallback image for profile image only
    if ((e.target as HTMLImageElement).src.includes('profile')) {
      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/64';
    }
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
            {mode === "view" ? "KYC Details" : "Review KYC"}
            <span className="text-lg font-normal text-gray-600 dark:text-gray-400 ml-2">
              - {kyc?.name ?? ""}
            </span>
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 gap-6">
            {/* Host Information */}
            <ComponentCard title="Host Information">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <img
                    src={profileImageUrl || getDirectImageUrl(kyc?.profile_image ?? "", 'profile')}
                    alt={kyc?.name ?? ""}
                    className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700"
                    onError={handleImageError}
                  />
                </div>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-gray-400" />
                      <div>
                        <Label className="text-xs">Full Name</Label>
                        <p className="text-gray-900 dark:text-white font-medium">{kyc?.name ?? ""}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <User size={16} className="text-gray-400" />
                      <div>
                        <Label className="text-xs">Username</Label>
                        <p className="text-gray-900 dark:text-white font-medium">@{kyc?.username ?? ""}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Mail size={16} className="text-gray-400" />
                      <div>
                        <Label className="text-xs">Email</Label>
                        <p className="text-gray-900 dark:text-white font-medium">{kyc?.email ?? ""}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Phone size={16} className="text-gray-400" />
                      <div>
                        <Label className="text-xs">Mobile</Label>
                        <p className="text-gray-900 dark:text-white font-medium">{kyc?.mobile ?? ""}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" />
                      <div>
                        <Label className="text-xs">Date of Birth</Label>
                        <p className="text-gray-900 dark:text-white font-medium">{kyc?.dob ? formatDate(kyc.dob) : ""}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" />
                      <div>
                        <Label className="text-xs">Address</Label>
                        <p className="text-gray-900 dark:text-white font-medium">{kyc?.address ?? ""}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ComponentCard>

            {/* KYC Status & Timeline */}
            <ComponentCard title="KYC Status">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label>Current Status</Label>
                  <div className="mt-2">
                    <Badge
                      size="md"
                      color={getStatusColor(kyc?.kyc_status ?? "")}
                    >
                      {getStatusLabel(kyc?.kyc_status ?? "")}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label>Timeline</Label>
                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Member Since:</span>
                      <span className="text-gray-900 dark:text-white font-medium">{kyc?.created_at ? formatDate(kyc.created_at) : ""}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Last Updated:</span>
                      <span className="text-gray-900 dark:text-white font-medium">{kyc?.updated_at ? formatDate(kyc.updated_at) : ""}</span>
                    </div>
                  </div>
                </div>
              </div>
            </ComponentCard>

            {/* KYC Document Preview */}
            <ComponentCard title="KYC Document">
              <div className="flex justify-end px-6 pt-2">
                <button
                  onClick={handleDownloadDocument}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                  type="button"
                >
                  <Download size={14} />
                  <span>Download</span>
                </button>
              </div>
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 mx-6 my-2">
                <div className="bg-white dark:bg-gray-900 rounded border border-gray-300 dark:border-gray-600 p-4 min-h-[400px] flex items-center justify-center">
                  {imageLoading && (
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Loading document...</p>
                    </div>
                  )}

                  <img
                    src={kycDocumentUrl || getDirectImageUrl(kyc?.kyc_document ?? "", "kyc")}
                    alt="KYC Document"
                    className={`max-w-full max-h-[350px] object-contain mx-auto ${imageLoading ? "hidden" : "block"}`}
                    onLoad={handleImageLoad}
                    onError={handleImageError}
                  />

                  {!imageLoading && !kycDocumentUrl && (
                    <div className="text-center text-gray-500 dark:text-gray-400">
                      <FileText size={48} className="mx-auto mb-2" />
                      <p>Unable to load document</p>
                    </div>
                  )}
                </div>
              </div>
            </ComponentCard>
          </div>

          {/* Action Buttons at Bottom */}
          {mode === "action" && (
            <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleStatusUpdate("approved")}
                  disabled={isLoading}
                  className="flex items-center space-x-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  type="button"
                >
                  <Check size={14} />
                  <span>
                    {isLoading && action === "approved" ? "Approving..." : "Approve"}
                  </span>
                </button>
                
                <button
                  onClick={() => handleStatusUpdate("rejected")}
                  disabled={isLoading}
                  className="flex items-center space-x-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  type="button"
                >
                  <RejectIcon size={14} />
                  <span>
                    {isLoading && action === "rejected" ? "Rejecting..." : "Reject"}
                  </span>
                </button>
                
                <button
                  onClick={onClose}
                  disabled={isLoading}
                  className="flex items-center space-x-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors text-sm"
                  type="button"
                >
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          )}

          {/* Close Button for View Mode */}
          {mode === "view" && (
            <div className="flex justify-end gap-2 pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition-colors"
                type="button"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
