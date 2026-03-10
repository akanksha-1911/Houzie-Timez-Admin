import { Trophy, Award } from "lucide-react";
import { GameWinner, WinnersSummary, PatternDistribution } from "../services/gameApi";
import { useState } from "react";
import { useTheme } from "../../../context/ThemeContext";

interface WinnersPanelProps {
  winners: GameWinner[];
  summary?: WinnersSummary;
  patternDistribution?: PatternDistribution[];
  isLoading?: boolean;
  onPatternFilter?: (patternId: number | null) => void;
}

export default function WinnersPanel({ 
  winners, 
  patternDistribution,
  isLoading = false,
  onPatternFilter 
}: WinnersPanelProps) {
  const { theme } = useTheme();
  const [selectedPattern, setSelectedPattern] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'today'>('all');

  const filteredWinners = selectedPattern 
    ? winners.filter(winner => winner.game_pattern_id === selectedPattern)
    : winners;

  const displayWinners = activeFilter === 'today' 
    ? winners.filter(w => {
        const today = new Date().toDateString();
        const winnerDate = new Date(w.approved_at).toDateString();
        return winnerDate === today;
      })
    : filteredWinners;

  const handlePatternClick = (patternId: number | null) => {
    setSelectedPattern(patternId);
    if (onPatternFilter) {
      onPatternFilter(patternId);
    }
  };

  if (isLoading) {
    return (
      <div className={`rounded-2xl border p-4 lg:p-6 shadow-lg ${
        theme === 'dark' 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-100 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (winners.length === 0) {
    return (
      <div className={`rounded-2xl border p-4 lg:p-6 shadow-lg ${
        theme === 'dark' 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <h3 className={`font-bold mb-4 flex items-center gap-3 text-lg ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          <div className="p-2 bg-amber-100 rounded-lg">
            <Trophy size={18} className="text-amber-600" />
          </div>
          Winners
        </h3>
        <div className={`text-center py-8 ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
        }`}>
          <Award size={40} className={`mx-auto mb-3 ${
            theme === 'dark' ? 'text-gray-600' : 'text-gray-300'
          }`} />
          <p className="text-sm font-medium">No winners announced yet</p>
          <p className="text-xs mt-1">Winners will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border p-4 lg:p-6 ${
      theme === 'dark' 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-200'
    }`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 rounded-lg">
            <Trophy size={20} className="text-amber-600" />
          </div>
          <div>
            <h3 className={`font-bold text-lg ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Game Winners</h3>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>{displayWinners.length} winners found</p>
          </div>
        </div>

        {/* Time Filter */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
              activeFilter === 'all'
                ? 'bg-blue-600 text-white border-blue-600'
                : theme === 'dark'
                ? 'bg-gray-700 text-gray-300 border-gray-600 hover:border-blue-500'
                : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
            }`}
          >
            All Time
          </button>
          <button
            onClick={() => setActiveFilter('today')}
            className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
              activeFilter === 'today'
                ? 'bg-blue-600 text-white border-blue-600'
                : theme === 'dark'
                ? 'bg-gray-700 text-gray-300 border-gray-600 hover:border-blue-500'
                : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
            }`}
          >
            Today
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      {/* {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Users size={14} className="text-blue-600" />
              <span className="text-xs font-medium text-blue-700">Total Winners</span>
            </div>
            <p className="text-xl font-bold text-gray-900">{summary.total_winners}</p>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign size={14} className="text-green-600" />
              <span className="text-xs font-medium text-green-700">Total Winnings</span>
            </div>
            <p className="text-xl font-bold text-gray-900">${summary.total_winnings}</p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp size={14} className="text-purple-600" />
              <span className="text-xs font-medium text-purple-700">Avg Winning</span>
            </div>
            <p className="text-xl font-bold text-gray-900">${summary.average_winning.toFixed(2)}</p>
          </div>
          
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Trophy size={14} className="text-amber-600" />
              <span className="text-xs font-medium text-amber-700">Unique Winners</span>
            </div>
            <p className="text-xl font-bold text-gray-900">{summary.unique_winners}</p>
          </div>
        </div>
      )} */}

      {/* Pattern Distribution */}
      {patternDistribution && patternDistribution.length > 0 && (
        <div className="mb-4">
          <p className={`text-xs font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>Filter by Pattern:</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handlePatternClick(null)}
              className={`px-2 py-1 text-xs rounded-full border transition-colors ${
                selectedPattern === null
                  ? 'bg-blue-600 text-white border-blue-600'
                  : theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 border-gray-600 hover:border-blue-500'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
              }`}
            >
              All
            </button>
            {patternDistribution.map(pattern => (
              <button
                key={pattern.pattern_id}
                onClick={() => handlePatternClick(pattern.pattern_id)}
                className={`px-2 py-1 text-xs rounded-full border transition-colors ${
                  selectedPattern === pattern.pattern_id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : theme === 'dark'
                    ? 'bg-gray-700 text-gray-300 border-gray-600 hover:border-blue-500'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                }`}
              >
                {pattern.pattern_name.replace('_', ' ')} ({pattern.winner_count})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Winners List */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {displayWinners.map(winner => (
          <div
            key={winner.id}
            className={`group p-4 rounded-xl border shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                : 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {winner.user_name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h4 className={`font-bold text-sm ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {winner.user_name}
                      <span className={`ml-2 text-xs ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                      }`}>@{winner.username}</span>
                    </h4>
                    <p className={`text-xs ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>{winner.user_email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <span className={`text-xs px-2 py-1 rounded font-medium capitalize ${
                    theme === 'dark'
                      ? 'bg-blue-900 text-blue-300'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {winner.pattern_name.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-3 py-2 rounded-xl text-sm font-black shadow-sm">
                  ${winner.winning_amount}
                </div>
                <div className={`text-xs mt-1 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {winner.days_ago}
                </div>
              </div>
            </div>
            
            <div className={`flex items-center justify-between text-xs pt-3 border-t ${
              theme === 'dark' ? 'border-gray-600' : 'border-amber-100/50'
            }`}>
              <div className="flex items-center gap-4">
                <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                  {winner.reward_name}
                </span>
                {winner.host_response && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    winner.host_response === 'claim verified' 
                      ? 'bg-green-100 text-green-800' 
                      : theme === 'dark'
                      ? 'bg-gray-600 text-gray-300'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {winner.host_response}
                  </span>
                )}
              </div>
              <div className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>
                {new Date(winner.approved_at).toLocaleDateString()} • {new Date(winner.approved_at).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state for filtered results */}
      {displayWinners.length === 0 && winners.length > 0 && (
        <div className={`text-center py-8 ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
        }`}>
          <Award size={48} className={`mx-auto mb-3 ${
            theme === 'dark' ? 'text-gray-600' : 'text-gray-300'
          }`} />
          <p className="text-sm font-medium">No winners found for selected filter</p>
          <p className="text-xs mt-1">Try selecting a different pattern</p>
        </div>
      )}
    </div>
  );
}