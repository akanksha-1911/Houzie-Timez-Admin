import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../../context/AuthContext";
import { adminService } from "../../../services/adminService";
import Button from "../../../components/ui/button/Button";

export default function SignOut() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { logout, getToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    handleLogout();
  }, []);

  const handleLogout = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getToken();
      
      if (token) {
        await adminService.logoutAdmin(token);
      }

      logout();

      navigate("/signin", { replace: true });
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "Logout failed");

      logout();
      setTimeout(() => {
        navigate("/signin", { replace: true });
      }, 2000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualRetry = () => {
    handleLogout();
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl dark:bg-gray-800">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900/20">
            <svg 
              className="h-8 w-8 text-blue-600 dark:text-blue-400" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
              />
            </svg>
          </div>
          
          <h2 className="mt-6 text-2xl font-semibold text-gray-900 dark:text-white">
            {isLoading ? "Signing Out..." : "Signing Out"}
          </h2>
          
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {isLoading 
              ? "Please wait while we securely sign you out..." 
              : "You are being signed out of your account."
            }
          </p>

          {error && (
            <div className="mt-4 p-3 text-sm text-red-700 bg-red-100 border border-red-200 rounded-lg dark:bg-red-900/20 dark:text-red-400 dark:border-red-800">
              <p className="font-medium">Logout Notice</p>
              <p className="mt-1">{error}</p>
              <p className="mt-2 text-xs">You have been signed out locally and will be redirected.</p>
              
              <Button
                size="sm"
                variant="outline"
                className="w-full mt-3"
                onClick={handleManualRetry}
                disabled={isLoading}
              >
                {isLoading ? "Retrying..." : "Retry API Logout"}
              </Button>
            </div>
          )}

          {isLoading && !error && (
            <div className="mt-6">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          )}

          {!isLoading && !error && (
            <div className="mt-6">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                If you are not redirected automatically...
              </p>
              <Button
                size="sm"
                onClick={() => navigate("/signin", { replace: true })}
                className="w-full"
              >
                Go to Sign In
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}