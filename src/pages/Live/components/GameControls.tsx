import { Info } from "lucide-react";
import { useTheme } from "../../../context/ThemeContext";
import { Game } from "../types/game.types";

interface GameControlsProps {
  game: Game;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  isAdminView?: boolean;
}

export default function GameControls({ game, isAdminView = false }: GameControlsProps) {
  const { theme } = useTheme();

  // Calculate remaining numbers
  const remainingNumbers = 90 - game.calledNumbers.length;
  const callProgress = (game.calledNumbers.length / 90) * 100;

  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${
      theme === 'dark' ? 'bg-gray-800/90 border-gray-700' : 'bg-white/90 border-gray-200/60'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-sm font-bold ${
          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
        }`}>
          Game Controls
        </h3>
        {isAdminView && (
          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
            theme === 'dark' 
              ? 'bg-blue-900/30 text-blue-300 border border-blue-800/50' 
              : 'bg-blue-50 text-blue-600 border border-blue-200'
          }`}>
            <Info size={12} />
            <span>View Only</span>
          </div>
        )}
      </div>

        {/* Game Status Badge */}
      <div className="mb-4">
        <div className={`p-3 rounded-lg text-center ${
          game.status === "live" 
            ? theme === 'dark'
              ? 'bg-green-900/30 text-green-400 border border-green-800/50'
              : 'bg-green-50 text-green-600 border border-green-200'
            : game.status === "paused"
            ? theme === 'dark'
              ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-800/50'
              : 'bg-yellow-50 text-yellow-600 border border-yellow-200'
            : theme === 'dark'
              ? 'bg-red-900/30 text-red-400 border border-red-800/50'
              : 'bg-red-50 text-red-600 border border-red-200'
        }`}>
          <span className="text-sm font-semibold">
            Game Status: {game.status.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Game Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1">
          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
            Numbers Progress
          </span>
          <span className={`font-semibold ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            {game.calledNumbers.length}/90 ({remainingNumbers} left)
          </span>
        </div>
        <div className={`h-2 rounded-full overflow-hidden ${
          theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
        }`}>
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${callProgress}%` }}
          />
        </div>
      </div>

      {/* Last Called Info */}
      {game.calledNumbers.length > 0 && (
        <div className={`mt-4 pt-3 border-t text-xs ${
          theme === 'dark' ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-600'
        }`}>
          <div className="flex justify-between">
            <span>Last Called:</span>
            <span className={`font-bold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              {game.currentNumber || game.calledNumbers[game.calledNumbers.length - 1]}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Total Called:</span>
            <span className={`font-bold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              {game.calledNumbers.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}