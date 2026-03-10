import {
  ArrowDownIcon,
  ArrowUpIcon,
  BoxIconLine,
  GroupIcon,
} from "../../../icons";
import Badge from "../../../components/ui/badge/Badge";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { dashboardApi, DashboardCounts } from "../services/dashboardApi";

export default function DashboardMetrics() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState<DashboardCounts | null>(null);
  const [, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardCounts = async () => {
      try {
        setLoading(true);
        // Replace with your actual token retrieval logic
        const token = localStorage.getItem('authToken') || '';
        const countsData = await dashboardApi.getDashboardCounts(token);
        setCounts(countsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch dashboard counts');
        console.error('Error fetching dashboard counts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardCounts();
  }, []);

  const handleActiveGamesClick = () => {
    navigate("/Game");
  };

  const handleHostClick = () => {
    navigate("/host");
  };

  const handleUserClick = () => {
    navigate("/Players");
  };

  const handleReferralsClick = () => {
    navigate("/referral/overview");
  };

  const handleSubcriptionsClick = () => {
    navigate("/host-subscription");
  };

  // if (loading) {
  //   return (
  //     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 md:gap-3">
  //       {[...Array(5)].map((_, index) => (
  //         <div key={index} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
  //           <div className="animate-pulse">
  //             <div className="flex items-center justify-center w-10 h-10 bg-gray-200 rounded-xl dark:bg-gray-700"></div>
  //             <div className="mt-3 space-y-2">
  //               <div className="h-3 bg-gray-200 rounded dark:bg-gray-700"></div>
  //               <div className="h-4 bg-gray-200 rounded dark:bg-gray-700"></div>
  //             </div>
  //           </div>
  //         </div>
  //       ))}
  //     </div>
  //   );
  // }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
        <div className="text-center text-red-600 dark:text-red-400">
          <p className="text-sm">Failed to load dashboard metrics</p>
          <p className="text-xs mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 md:gap-3">
      {/* Active Games Card */}
      <div 
        className=" border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] cursor-pointer hover:shadow-md transition-shadow"
        onClick={handleActiveGamesClick}
      >
        <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-xl dark:bg-gray-800">
          <GroupIcon className="text-gray-800 size-5 dark:text-white/90" />
        </div>

        <div className="flex items-end justify-between mt-3">
          <div>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Active Games
            </span>
            <h4 className="mt-1 font-bold text-gray-800 text-base dark:text-white/90">
              {counts?.total_games || 0}
            </h4>
          </div>
          <Badge color="success">
            <ArrowUpIcon className="size-3" />
            11.01%
          </Badge>
        </div>
      </div>

      {/* Hosts Card */}
      <div 
        className="border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] cursor-pointer hover:shadow-md transition-shadow"
        onClick={handleHostClick}
      >
        <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-xl dark:bg-gray-800">
          <BoxIconLine className="text-gray-800 size-5 dark:text-white/90" />
        </div>
        <div className="flex items-end justify-between mt-3">
          <div>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Hosts
            </span>
            <h4 className="mt-1 font-bold text-gray-800 text-base dark:text-white/90">
              {counts?.total_hosts || 0}
            </h4>
          </div>
          <Badge color="error">
            <ArrowDownIcon className="size-3" />
            9.05%
          </Badge>
        </div>
      </div>

      {/* Users Card */}
      <div 
        className="border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] cursor-pointer hover:shadow-md transition-shadow"
        onClick={handleUserClick}
      >
        <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-xl dark:bg-gray-800">
          <BoxIconLine className="text-gray-800 size-5 dark:text-white/90" />
        </div>
        <div className="flex items-end justify-between mt-3">
          <div>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Users
            </span>
            <h4 className="mt-1 font-bold text-gray-800 text-base dark:text-white/90">
              {counts?.total_users || 0}
            </h4>
          </div>
          <Badge color="error">
            <ArrowDownIcon className="size-3" />
            9.05%
          </Badge>
        </div>
      </div>

      {/* Referrals Card */}
      <div 
        className="border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] cursor-pointer hover:shadow-md transition-shadow"
        onClick={handleReferralsClick}
      >
        <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-xl dark:bg-gray-800">
          <BoxIconLine className="text-gray-800 size-5 dark:text-white/90" />
        </div>
        <div className="flex items-end justify-between mt-3">
          <div>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Referrals
            </span>
            <h4 className="mt-1 font-bold text-gray-800 text-base dark:text-white/90">
              {counts?.total_referrals || 2312}
            </h4>
          </div>
          <Badge color="error">
            <ArrowDownIcon className="size-3" />
            9.05%
          </Badge>
        </div>
      </div>

      {/* Subscriptions Card */}
      <div 
        className="border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] cursor-pointer hover:shadow-md transition-shadow"
        onClick={handleSubcriptionsClick}
      >
        <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-xl dark:bg-gray-800">
          <BoxIconLine className="text-gray-800 size-5 dark:text-white/90" />
        </div>
        <div className="flex items-end justify-between mt-3">
          <div>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Subscriptions
            </span>
            <h4 className="mt-1 font-bold text-gray-800 text-base dark:text-white/90">
              {counts?.total_subscriptions || 2351}
            </h4>
          </div>
          <Badge color="error">
            <ArrowDownIcon className="size-3" />
            12.05%
          </Badge>
        </div>
      </div>
    </div>
  );
}