import { Clock, Filter } from "lucide-react";
import { useTheme } from "../../../context/ThemeContext";
import { useState } from "react";
import { GameClaim, ClaimsSummary } from "../services/gameApi";

interface ClaimsManagementProps {
  claims: GameClaim[];
  summary?: ClaimsSummary;
  isLoading?: boolean;
}

export default function ClaimsManagement({ 
  claims, 
  isLoading = false
}: ClaimsManagementProps) {
  const { theme } = useTheme();
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // Filter claims based on status
  const filteredClaims = statusFilter === 'all' 
    ? claims 
    : claims.filter(claim => claim.claim_status === statusFilter);

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      "pending": "bg-yellow-100 text-yellow-800 border border-yellow-200",
      "approved": "bg-green-100 text-green-800 border border-green-200",
      "rejected": "bg-red-100 text-red-800 border border-red-200"
    };
    return colors[status] || "bg-gray-100 text-gray-800 border border-gray-200";
  };

  const getPatternColor = (pattern: string = '') => {
    const colors: { [key: string]: string } = {
      "early_five": "bg-purple-100 text-purple-800 border border-purple-200",
      "full_house": "bg-emerald-100 text-emerald-800 border border-emerald-200",
      "first_line": "bg-blue-100 text-blue-800 border border-blue-200",
      "second_line": "bg-amber-100 text-amber-800 border border-amber-200",
      "third_line": "bg-orange-100 text-orange-800 border border-orange-200",
      "four_corners": "bg-pink-100 text-pink-800 border border-pink-200",
      "top_line": "bg-indigo-100 text-indigo-800 border border-indigo-200"
    };
    return colors[pattern] || "bg-gray-100 text-gray-800 border border-gray-200";
  };

  if (isLoading) {
    return (
      <div className="h-full overflow-y-auto">
        <div className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-100 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (claims.length === 0) {
    return (
      <div className="h-full overflow-y-auto">
        <div className={`flex flex-col items-center justify-center h-full p-8 ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
        }`}>
          <Clock size={40} className={`mb-3 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`} />
          <p className="text-base font-semibold mb-2">No Claims Found</p>
          <p className={`text-xs text-center ${
            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
          }`}>Claims will appear here when players make them</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">

      {/* Filters */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter by Status</span>
          </div>
          <div className="flex gap-2">
            {[
              { id: 'all' as const, label: 'All', count: claims.length },
              { id: 'pending' as const, label: 'Pending', count: claims.filter(c => c.claim_status === 'pending').length },
              { id: 'approved' as const, label: 'Approved', count: claims.filter(c => c.claim_status === 'approved').length },
              { id: 'rejected' as const, label: 'Rejected', count: claims.filter(c => c.claim_status === 'rejected').length }
            ].map(filter => (
              <button
                key={filter.id}
                onClick={() => setStatusFilter(filter.id)}
                className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                  statusFilter === filter.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                }`}
              >
                {filter.label}
                {filter.count > 0 && (
                  <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                    statusFilter === filter.id
                      ? 'bg-white text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {filter.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Claims List - Compact View */}
      <div className="p-2 space-y-2">
        {filteredClaims.map(claim => {
          const patternDisplay = claim.pattern_name 
            ? claim.pattern_name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
            : 'Unknown Pattern';
          
          return (
            <div 
              key={claim.id} 
              className={`border rounded-lg p-3 transition ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              {/* Compact Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <h4 className={`font-semibold text-sm truncate ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {claim.user_name || 'Unknown User'}
                  </h4>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(claim.claim_status)}`}>
                    {claim.status_badge?.label || claim.claim_status || 'Unknown'}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${getPatternColor(claim.pattern_name)}`}>
                    {patternDisplay}
                  </span>
                </div>
                <p className={`font-bold text-sm whitespace-nowrap ${
                  theme === 'dark' ? 'text-green-400' : 'text-green-600'
                }`}>
                  ${claim.winning_amount || '0.00'}
                </p>
              </div>

              {/* Compact Details */}
              <div className="flex items-center justify-between mt-2 text-xs">
                <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  <span>#{claim.ticket_number}</span>
                  <span className="mx-1">•</span>
                  <span>{new Date(claim.claimed_at).toLocaleDateString()} {new Date(claim.claimed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  {claim.approved_at && (
                    <>
                      <span className="mx-1">•</span>
                      <span className="text-green-600">Approved</span>
                    </>
                  )}
                  {claim.rejected_at && (
                    <>
                      <span className="mx-1">•</span>
                      <span className="text-red-600">Rejected</span>
                    </>
                  )}
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded ${getPatternColor(claim.pattern_name)}`}>
                  {claim.reward_name || 'No Reward'}
                </span>
              </div>

              {/* Host Response (if any) - Compact */}
              {claim.host_response && (
                <div className={`mt-2 text-xs p-2 rounded ${
                  theme === 'dark' ? 'bg-gray-600 text-gray-300' : 'bg-gray-100 text-gray-600'
                }`}>
                  <span className="font-medium">Response:</span> {claim.host_response}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty state for filtered results */}
      {filteredClaims.length === 0 && claims.length > 0 && (
        <div className="text-center py-8">
          <Clock size={48} className="mx-auto mb-3 text-gray-300" />
          <p className="text-sm font-medium text-gray-600">No claims found for selected filter</p>
          <p className="text-xs text-gray-400 mt-1">Try selecting a different status</p>
        </div>
      )}
    </div>
  );
}