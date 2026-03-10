import { Game } from "../types/game.types";
import { Users, Clock, DollarSign, Share2 } from "lucide-react";
import { useTheme } from "../../../context/ThemeContext";

interface GameHeaderProps {
  game: Game;
  onMenuToggle: () => void;
}

export default function GameHeader({ game }: GameHeaderProps) {
  const { theme } = useTheme();

  const formatDuration = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hrs}h ${mins}m`;
  };

  const shareGame = () => {
    const shareText = `Join my Tambola game: ${game.title}\nGame Code: ${game.gameCode}`;
    navigator.clipboard.writeText(shareText);
    alert("Game details copied to clipboard!");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "live": return "bg-emerald-500";
      case "paused": return "bg-amber-500";
      case "completed": return "bg-gray-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <div className={`backdrop-blur-md border-b px-4 lg:px-6 py-4 ${
      theme === 'dark' 
        ? 'bg-gray-800/80 border-gray-700' 
        : 'bg-white/80 border-gray-200/60'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl lg:text-lg font-bold">{game.title}</h1>
          </div>
          
          <div className={`flex items-center gap-2 ${getStatusColor(game.status)} text-white px-3 py-1.5 rounded-full text-sm font-medium`}>
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            {game.status.toUpperCase()}
          </div>
        </div>

        {/* Mobile Stats */}
        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={shareGame}
            className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm"
          >
            <Share2 size={14} />
          </button>
        </div>
      </div>

      {/* Mobile Stats Row */}
      <div className={`lg:hidden flex items-center justify-between mt-3 pt-3 border-t ${
        theme === 'dark' ? 'border-gray-700' : 'border-gray-200/60'
      }`}>
        <div className="flex items-center gap-4 text-xs">
          <div className={`flex items-center gap-1 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            <Users size={14} />
            <span>{game.activePlayers}/{game.totalPlayers}</span>
          </div>
          <div className={`flex items-center gap-1 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            <Clock size={14} />
            <span>{formatDuration(game.duration)}</span>
          </div>
          <div className={`flex items-center gap-1 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            <DollarSign size={14} />
            <span>${game.poolAmount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}