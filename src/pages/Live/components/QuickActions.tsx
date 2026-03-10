import { Menu, Bell, Users, Trophy, AlertCircle, BarChart3 } from "lucide-react";
import { useTheme } from "../../../context/ThemeContext";
import { Game } from "../types/game.types";

interface QuickActionsProps {
  game: Game;
  onMenuToggle: () => void;
  isAdminView?: boolean;
}

export default function QuickActions({ game, onMenuToggle, isAdminView = false }: QuickActionsProps) {
  const { theme } = useTheme();

  const pendingClaimsCount = 3; // This would come from props/state

  return (
    <div className={`bg-white/80 backdrop-blur-md border-t border-gray-200/60 px-4 lg:px-6 py-3 ${
      theme === 'dark' ? 'bg-gray-800/80 border-gray-700' : 'bg-white/80 border-gray-200/60'
    }`}>
      <div className="flex items-center justify-between">
        {/* Mobile Menu Button */}
        <button
          onClick={onMenuToggle}
          className={`lg:hidden p-2 rounded-lg transition ${
            theme === 'dark' 
              ? 'hover:bg-gray-700 text-gray-300' 
              : 'hover:bg-gray-100 text-gray-700'
          }`}
        >
          <Menu size={20} />
        </button>

        {/* Desktop Stats */}
        <div className="hidden lg:flex items-center gap-4 text-sm">
          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
            theme === 'dark' ? 'bg-gray-700/50 text-gray-300' : 'bg-gray-100 text-gray-600'
          }`}>
            <Users size={16} />
            <span className="font-medium">{game.activePlayers} players online</span>
          </div>
          
          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
            theme === 'dark' ? 'bg-gray-700/50 text-gray-300' : 'bg-gray-100 text-gray-600'
          }`}>
            <BarChart3 size={16} />
            <span className="font-medium">{game.calledNumbers.length} numbers called</span>
          </div>

          {/* Admin Info Badge */}
          {isAdminView && (
            <div className={`px-3 py-2 rounded-lg text-sm font-medium ${
              theme === 'dark' 
                ? 'bg-blue-900/50 text-blue-300 border border-blue-800/50' 
                : 'bg-blue-50 text-blue-600 border border-blue-200'
            }`}>
              Admin View
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 lg:gap-3">
          {/* Pending Claims Badge */}
          {!isAdminView && (
            <button className={`flex items-center gap-2 px-3 py-2 rounded-lg transition ${
              theme === 'dark'
                ? 'bg-yellow-900/30 text-yellow-300 hover:bg-yellow-900/50'
                : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
            }`}>
              <AlertCircle size={16} />
              <span className="hidden lg:inline">Pending Claims</span>
              <span className={`px-1.5 py-0.5 text-xs rounded-full font-bold ${
                theme === 'dark' ? 'bg-yellow-600 text-white' : 'bg-yellow-500 text-white'
              }`}>
                {pendingClaimsCount}
              </span>
            </button>
          )}

          {/* Announce Winner Button */}
          <button className={`flex items-center gap-2 px-4 lg:px-3 py-2 lg:py-3 rounded-xl transition shadow-md font-semibold text-sm lg:text-base ${
            theme === 'dark'
              ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
              : 'bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white'
          }`}>
            <Trophy size={16} />
            <span className="hidden lg:inline">Announce Winner</span>
            <span className="lg:hidden">Winner</span>
          </button>

          {/* System Alerts Button */}
          <button className={`p-2.5 rounded-lg transition ${
            theme === 'dark'
              ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}>
            <Bell size={18} />
          </button>
        </div>
      </div>

      {/* Mobile Stats */}
      <div className={`lg:hidden flex items-center justify-between mt-2 pt-2 border-t text-xs ${
        theme === 'dark' ? 'border-gray-700 text-gray-400' : 'border-gray-200/60 text-gray-600'
      }`}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Users size={12} />
            <span>{game.activePlayers} online</span>
          </div>
          <div className="flex items-center gap-1">
            <BarChart3 size={12} />
            <span>{game.calledNumbers.length} called</span>
          </div>
        </div>
        
        {isAdminView && (
          <span className={`px-2 py-1 rounded text-xs font-medium ${
            theme === 'dark' 
              ? 'bg-blue-900/50 text-blue-300' 
              : 'bg-blue-50 text-blue-600'
          }`}>
            Admin
          </span>
        )}
      </div>
    </div>
  );
}