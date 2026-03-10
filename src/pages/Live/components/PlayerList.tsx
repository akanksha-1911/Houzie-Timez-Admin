import { Player } from "../types/game.types";
import { Volume2, VolumeX, User, Wifi, WifiOff } from "lucide-react";
import { useTheme } from "../../../context/ThemeContext";

interface PlayerListProps {
  players: Player[];
  onMutePlayer: (playerId: string) => void;
}

export default function PlayerList({ players, onMutePlayer }: PlayerListProps) {
  const { theme } = useTheme();
  const onlinePlayers = players.filter(p => p.isOnline);

  return (
    <div className={`rounded-2xl border p-4 lg:p-6 ${
      theme === 'dark' 
        ? 'bg-gray-800/90 border-gray-700' 
        : 'bg-white/90 border-gray-200/60'
    }`}>
      <h3 className={`font-bold mb-4 flex items-center gap-3 text-lg ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        <div className={`p-2 rounded-lg ${
          theme === 'dark' ? 'bg-blue-900/50' : 'bg-blue-100'
        }`}>
          <User size={18} className="text-blue-600" />
        </div>
        Players ({onlinePlayers.length}/{players.length})
      </h3>

      <div className="space-y-2 max-h-80 overflow-y-auto">
        {players.map(player => (
          <div
            key={player.id}
            className={`flex items-center justify-between p-3 border rounded-xl transition-all group ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 hover:bg-gray-600/80'
                : 'bg-white border-gray-200/60 hover:bg-gray-50/80'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className={`w-3 h-3 rounded-full border-2 ${
                  player.isOnline 
                    ? 'bg-emerald-500 border-emerald-500' 
                    : 'bg-gray-400 border-gray-400'
                } ${theme === 'dark' ? 'border-gray-800' : 'border-white'}`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className={`font-semibold text-sm truncate ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {player.name}
                </div>
                <div className={`text-xs flex items-center gap-1 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  <span>{player.tickets} ticket{player.tickets !== 1 ? 's' : ''}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {player.isOnline ? (
                <Wifi size={14} className="text-emerald-500" />
              ) : (
                <WifiOff size={14} className="text-gray-400" />
              )}
              
              <button
                onClick={() => onMutePlayer(player.id)}
                className={`p-2 rounded-lg transition-all ${
                  player.isMuted 
                    ? 'bg-red-100 text-red-600 hover:bg-red-200 ' 
                    : theme === 'dark'
                    ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 '
                }`}
                title={player.isMuted ? "Unmute player" : "Mute player"}
              >
                {player.isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}