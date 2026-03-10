import { useState } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import { Users, Gift, AlertTriangle, TrendingUp, DollarSign, Clock } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  trend: "up" | "down" | "neutral";
}

function StatsCard({ title, value, change, icon, trend }: StatsCardProps) {
  const trendColor = trend === "up" ? "text-green-600" : trend === "down" ? "text-red-600" : "text-gray-600";
  
  return (
    <ComponentCard title={title} className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          <p className={`text-sm ${trendColor} mt-1`}>{change}</p>
        </div>
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          {icon}
        </div>
      </div>
    </ComponentCard>
  );
}

export default function ReferralOverview() {
  const [timeRange, setTimeRange] = useState("30d");

  const statsData = {
    totalReferralUsers: "1,247",
    totalPointsDistributed: "45,820",
    pendingRedemptions: "12",
    fraudAlerts: "3",
    totalReferrals: "892",
    pointsRedeemed: "28,450"
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Referral Overview</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor and manage your referral program performance</p>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title="Total Referral Users"
          value={statsData.totalReferralUsers}
          change="+12% from last month"
          trend="up"
          icon={<Users className="w-6 h-6 text-blue-600" />}
        />
        
        <StatsCard
          title="Total Points Distributed"
          value={statsData.totalPointsDistributed}
          change="+8% from last month"
          trend="up"
          icon={<Gift className="w-6 h-6 text-green-600" />}
        />
        
        <StatsCard
          title="Pending Redemptions"
          value={statsData.pendingRedemptions}
          change="3 awaiting approval"
          trend="neutral"
          icon={<Clock className="w-6 h-6 text-orange-600" />}
        />
        
        <StatsCard
          title="Fraud Alerts"
          value={statsData.fraudAlerts}
          change="2 high priority"
          trend="down"
          icon={<AlertTriangle className="w-6 h-6 text-red-600" />}
        />
        
        <StatsCard
          title="Total Referrals"
          value={statsData.totalReferrals}
          change="+15% from last month"
          trend="up"
          icon={<TrendingUp className="w-6 h-6 text-purple-600" />}
        />
        
        <StatsCard
          title="Points Redeemed"
          value={statsData.pointsRedeemed}
          change="62% redemption rate"
          trend="up"
          icon={<DollarSign className="w-6 h-6 text-indigo-600" />}
        />
      </div>
      {/* Quick Actions */}
      <ComponentCard title="Quick Actions">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="flex flex-col items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition">
            <Gift className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium">Create Reward</span>
            <span className="text-xs text-gray-500 mt-1">Add new redemption option</span>
          </button>  
          <button className="flex flex-col items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition">
            <Users className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium">View Reports</span>
            <span className="text-xs text-gray-500 mt-1">Analytics & insights</span>
          </button>
          
          <button className="flex flex-col items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition">
            <AlertTriangle className="w-8 h-8 text-red-600 mb-2" />
            <span className="text-sm font-medium">Fraud Review</span>
            <span className="text-xs text-gray-500 mt-1">Check suspicious activity</span>
          </button>
          
          <button className="flex flex-col items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition">
            <Clock className="w-8 h-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium">Pending Approvals</span>
            <span className="text-xs text-gray-500 mt-1">Review redemptions</span>
          </button>
        </div>
      </ComponentCard>
    </div>
  );
}