// src/pages/Live/components/RewardsPanel.tsx
import React, { useState } from 'react';
import { useTheme } from '../../../context/ThemeContext';
import { Award, Ticket, Info, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

interface PatternReward {
  pattern_id: number;
  reward_name: string;
  description: string;
  amount: number;
  reward_count: number;
  min_tickets_required: number;
}

interface GameRewardsProps {
  patternRewards: PatternReward[];
  ticketCost: string;
  maxWinners: number;
  maxTickets: number;
  maxPlayers: number;
  ticketType: string;
  gameName: string;
  gameCode: string;
  gameDate: string;
  gameStartTime: string;
  isLoading?: boolean;
}

// Sample ticket data for demonstration
interface SampleTicket {
  id: string;
  numbers: number[];
  pattern: string;
}

const RewardsPanel: React.FC<GameRewardsProps> = ({
  patternRewards,
  ticketCost,
  maxWinners,
  maxTickets,
  maxPlayers,
  ticketType,
  gameName,
  gameCode,
  gameDate,
  gameStartTime,
  isLoading = false
}) => {
  const { theme } = useTheme();
  const [expandedReward, setExpandedReward] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  
  // Generate sample ticket based on pattern
  const generateSampleTicket = (patternId: number): SampleTicket => {
    // Generate random numbers for the sample ticket
    const numbers = Array.from({ length: 15 }, () => Math.floor(Math.random() * 90) + 1);
    
    let pattern = '';
    switch(patternId) {
      case 1:
        pattern = 'full_house';
        break;
      case 2:
        pattern = 'early_five';
        break;
      case 3:
        pattern = 'top_line';
        break;
      case 4:
        pattern = 'middle_line';
        break;
      case 5:
        pattern = 'bottom_line';
        break;
      default:
        pattern = 'custom';
    }
    
    return {
      id: `TICKET-${Math.floor(Math.random() * 10000)}`,
      numbers,
      pattern
    };
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format time
  const formatTime = (timeString: string) => {
    return timeString.substring(0, 5); // HH:MM format
  };

  // Copy game code to clipboard
  const copyGameCode = () => {
    navigator.clipboard.writeText(gameCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Get pattern color
  const getPatternColor = (patternId: number) => {
    const colors = {
      1: 'from-purple-500 to-purple-600',
      2: 'from-blue-500 to-blue-600',
      3: 'from-green-500 to-green-600',
      4: 'from-yellow-500 to-yellow-600',
      5: 'from-red-500 to-red-600',
    };
    return colors[patternId as keyof typeof colors] || 'from-gray-500 to-gray-600';
  };

  // Get pattern icon
  const getPatternIcon = (patternId: number) => {
    switch(patternId) {
      case 1: return '🏠'; // Full House
      case 2: return '5️⃣'; // Early Five
      case 3: return '⬆️'; // Top Line
      case 4: return '⏺️'; // Middle Line
      case 5: return '⬇️'; // Bottom Line
      default: return '🎯';
    }
  };

  if (isLoading) {
    return (
      <div className={`p-4 rounded-2xl border ${
        theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
      } animate-pulse`}>
        <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Game Info Card */}
      <div className={`rounded-xl border ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700' 
          : 'bg-gradient-to-br from-white to-gray-50 border-gray-200'
      } p-4 shadow-sm`}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {gameName}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs font-mono px-2 py-0.5 rounded ${
                theme === 'dark' 
                  ? 'bg-gray-700 text-gray-300' 
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {gameCode}
              </span>
              <button
                onClick={copyGameCode}
                className={`p-1 rounded transition ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-700 text-gray-400' 
                    : 'hover:bg-gray-200 text-gray-500'
                }`}
                title="Copy game code"
              >
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
              </button>
            </div>
          </div>
          <div className={`px-2 py-1 rounded text-xs font-medium ${
            ticketType === 'paid' 
              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
              : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
          }`}>
            {ticketType === 'paid' ? '💰 Paid' : '🎫 Free'}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className={`p-2 rounded-lg ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
          }`}>
            <div className="text-xs text-gray-500 dark:text-gray-400">Ticket Price</div>
            <div className="font-semibold text-lg">₹{ticketCost}</div>
          </div>
          <div className={`p-2 rounded-lg ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
          }`}>
            <div className="text-xs text-gray-500 dark:text-gray-400">Max Winners</div>
            <div className="font-semibold text-lg">{maxWinners}</div>
          </div>
          <div className={`p-2 rounded-lg ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
          }`}>
            <div className="text-xs text-gray-500 dark:text-gray-400">Max Tickets</div>
            <div className="font-semibold">{maxTickets}</div>
          </div>
          <div className={`p-2 rounded-lg ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
          }`}>
            <div className="text-xs text-gray-500 dark:text-gray-400">Max Players</div>
            <div className="font-semibold">{maxPlayers}</div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Info size={14} />
          <span>Game Date: {formatDate(gameDate)} at {formatTime(gameStartTime)}</span>
        </div>
      </div>

      {/* Rewards Section */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Award className="text-yellow-500" size={20} />
          <h3 className="font-semibold">Available Rewards</h3>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
          }`}>
            {patternRewards.length} patterns
          </span>
        </div>

        <div className="space-y-3">
          {patternRewards.map((reward, index) => (
            <div
              key={reward.pattern_id}
              className={`rounded-xl border overflow-hidden transition-all ${
                theme === 'dark' 
                  ? 'border-gray-700 bg-gray-800/50 hover:bg-gray-800' 
                  : 'border-gray-200 bg-white hover:shadow-md'
              }`}
            >
              {/* Reward Header */}
              <div
                className="p-3 cursor-pointer"
                onClick={() => setExpandedReward(expandedReward === index ? null : index)}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getPatternColor(reward.pattern_id)} flex items-center justify-center text-white text-lg`}>
                    {getPatternIcon(reward.pattern_id)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{reward.reward_name}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-green-600 dark:text-green-400">
                          ₹{reward.amount}
                        </span>
                        {expandedReward === index ? (
                          <ChevronUp size={18} className="text-gray-400" />
                        ) : (
                          <ChevronDown size={18} className="text-gray-400" />
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {reward.description}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-xs">
                      <span className={`px-1.5 py-0.5 rounded ${
                        theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                      }`}>
                        🏆 {reward.reward_count} winner{reward.reward_count > 1 ? 's' : ''}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded ${
                        theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                      }`}>
                        🎫 Min {reward.min_tickets_required} ticket{reward.min_tickets_required > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expanded Content - Sample Ticket */}
              {expandedReward === index && (
                <div className={`border-t p-3 ${
                  theme === 'dark' ? 'border-gray-700 bg-gray-900/50' : 'border-gray-100 bg-gray-50'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Ticket size={14} className="text-blue-500" />
                    <span className="text-xs font-medium">Sample Winning Ticket</span>
                  </div>
                  
                  {/* Sample Ticket Grid */}
                  <div className="grid grid-cols-5 gap-1 mb-2">
                    {generateSampleTicket(reward.pattern_id).numbers.slice(0, 10).map((num, i) => (
                      <div
                        key={i}
                        className={`aspect-square flex items-center justify-center text-xs font-medium rounded ${
                          theme === 'dark'
                            ? 'bg-gray-800 text-gray-300 border border-gray-700'
                            : 'bg-white text-gray-700 border border-gray-200'
                        }`}
                      >
                        {num}
                      </div>
                    ))}
                  </div>

                  {/* Pattern Highlight */}
                  <div className={`mt-2 p-2 rounded text-xs ${
                    theme === 'dark'
                      ? 'bg-blue-900/20 text-blue-300'
                      : 'bg-blue-50 text-blue-700'
                  }`}>
                    <span className="font-medium">Winning condition: </span>
                    {reward.pattern_id === 1 && "All 15 numbers on the ticket must be called"}
                    {reward.pattern_id === 2 && "First 5 numbers on the ticket must be called"}
                    {reward.pattern_id === 3 && "All numbers in the top row must be called"}
                    {reward.pattern_id === 4 && "All numbers in the middle row must be called"}
                    {reward.pattern_id === 5 && "All numbers in the bottom row must be called"}
                  </div>

                  {/* Claim Button (for demo) */}
                  <button
                    className={`mt-3 w-full py-2 rounded-lg text-sm font-medium transition ${
                      theme === 'dark'
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    View Sample Ticket
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Stats Footer */}
      <div className={`mt-4 p-3 rounded-lg text-xs ${
        theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-50 text-gray-500'
      }`}>
        <div className="flex items-center justify-between">
          <span>Total Prize Pool:</span>
          <span className="font-semibold text-green-600 dark:text-green-400">
            ₹{patternRewards.reduce((sum, r) => sum + r.amount * r.reward_count, 0)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RewardsPanel;