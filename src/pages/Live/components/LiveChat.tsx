import { useRef, useEffect, useState } from "react";
import { Player, ChatMessage } from "../types/game.types";
import { Volume2, VolumeX, Users, LogOut, Play, File, Music, Image as ImageIcon } from "lucide-react";
import { useTheme } from "../../../context/ThemeContext";

interface LiveChatProps {
  messages: ChatMessage[];
  players: Player[];
  onMutePlayer: (playerId: string) => void;
  onLeaveChat?: () => void;
  isChatJoined?: boolean;
  isLeavingChat?: boolean;
  onRefreshParticipants?: () => void;
  isLoadingParticipants?: boolean;
}

// Media Preview Component
const MediaAttachment = ({ attachment }: { attachment: ChatMessage['attachment'] }) => {
  const { theme } = useTheme();
  
  if (!attachment) return null;

  const getMediaIcon = () => {
    if (attachment.isImage) return <ImageIcon size={16} />;
    if (attachment.isVideo) return <Play size={16} />;
    if (attachment.isAudio) return <Music size={16} />;
    return <File size={16} />;
  };

  if (attachment.isImage) {
    return (
      <div className="mt-2 rounded-lg overflow-hidden border">
        <img 
          src={attachment.url} 
          alt={attachment.name}
          className="w-full h-auto max-h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
          onClick={() => window.open(attachment.url, '_blank')}
          loading="lazy"
          onError={(e) => {
            // Fallback if image fails to load
            const target = e.target as HTMLImageElement;
            target.src = `https://placehold.co/300x200/3b82f6/ffffff?text=Image+Error`;
            target.onerror = null; // Prevent infinite loop
          }}
        />
        <div className={`px-3 py-2 text-xs flex items-center gap-2 ${
          theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
        }`}>
          <ImageIcon size={12} />
          <span className="truncate">{attachment.name}</span>
          <span className="ml-auto">{attachment.formattedSize}</span>
        </div>
      </div>
    );
  }

  if (attachment.isVideo) {
    return (
      <div className="mt-2 rounded-lg overflow-hidden border">
        <div className="relative">
          <video
            src={attachment.url}
            className="w-full h-auto max-h-48 object-cover"
            controls
            preload="metadata"
            poster={attachment.url + "?thumb"} // You might want to generate a thumbnail
            onError={(e) => {
              // Fallback if video fails to load
              const target = e.target as HTMLVideoElement;
              target.style.display = 'none';
              const errorDiv = document.createElement('div');
              errorDiv.className = `p-4 text-center ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`;
              errorDiv.innerHTML = `
                <div class="mb-2">🎬</div>
                <div class="text-sm">Video failed to load</div>
                <a href="${attachment.url}" target="_blank" class="text-blue-500 hover:underline text-xs mt-1 inline-block">
                  Download video
                </a>
              `;
              target.parentNode?.insertBefore(errorDiv, target);
            }}
          >
            <source src={attachment.url} type={attachment.mimeType} />
            Your browser does not support the video tag.
            <a href={attachment.url} target="_blank" rel="noopener noreferrer">
              Download video
            </a>
          </video>
          <div className={`px-3 py-2 text-xs flex items-center gap-2 ${
            theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
          }`}>
            <Play size={12} />
            <span className="truncate">{attachment.name}</span>
            <span className="ml-auto">{attachment.formattedSize}</span>
          </div>
        </div>
      </div>
    );
  }

  if (attachment.isAudio) {
    return (
      <div className={`mt-2 p-3 rounded-lg ${
        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${
            theme === 'dark' ? 'bg-gray-600' : 'bg-gray-200'
          }`}>
            <Music size={16} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium truncate">{attachment.name}</p>
            <p className="text-xs opacity-60">{attachment.formattedSize}</p>
          </div>
          <audio
            src={attachment.url}
            controls
            className="w-32"
            preload="metadata"
            onError={(e) => {
              const target = e.target as HTMLAudioElement;
              target.style.display = 'none';
              const errorDiv = document.createElement('div');
              errorDiv.className = `text-red-500 text-xs`;
              errorDiv.textContent = 'Audio failed to load';
              target.parentNode?.insertBefore(errorDiv, target);
            }}
          >
            <source src={attachment.url} type={attachment.mimeType} />
            Your browser does not support the audio element.
          </audio>
        </div>
      </div>
    );
  }

  // Generic file attachment
  return (
    <a
      href={attachment.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`mt-2 p-3 rounded-lg flex items-center gap-3 transition ${
        theme === 'dark' 
          ? 'bg-gray-700 hover:bg-gray-600 text-gray-100' 
          : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
      }`}
    >
      <div className={`p-2 rounded-full ${
        theme === 'dark' ? 'bg-gray-600' : 'bg-gray-200'
      }`}>
        {getMediaIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{attachment.name}</p>
        <p className="text-xs opacity-60">{attachment.formattedSize} • {attachment.mimeType}</p>
      </div>
    </a>
  );
};

export default function LiveChat({ 
  messages, 
  players, 
  onMutePlayer, 
  onLeaveChat,
  isChatJoined = true,
  isLeavingChat = false,
  onRefreshParticipants,
  isLoadingParticipants = false
}: LiveChatProps) {
  const { theme } = useTheme();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [currentView, setCurrentView] = useState<'messages' | 'participants'>('messages');
  const [expandedImage, setExpandedImage] = useState<string | null>(null);
  const [] = useState<string | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getPlayer = (playerId: string) => {
    return players.find(p => p.id === playerId);
  };

  // Count online players
  const onlinePlayersCount = players.filter(p => p.isOnline).length;

  return (
    <div className="flex flex-col h-full">
      {/* Expanded Image Modal */}
      {expandedImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-4"
          onClick={() => setExpandedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img 
              src={expandedImage} 
              alt="Expanded" 
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
            />
            <button
              className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
              onClick={() => setExpandedImage(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Compact Header */}
      <div className={`px-3 py-2 border-b flex items-center justify-between ${
        theme === 'dark' 
          ? 'border-gray-700 bg-gray-800' 
          : 'border-gray-200 bg-white'
      }`}>
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-green-500 border border-white"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium">
                {currentView === 'participants' ? 'Participants' : 'Chat'}
              </h3>
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                theme === 'dark' 
                  ? 'bg-gray-700 text-gray-300' 
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {currentView === 'participants' ? players.length : onlinePlayersCount}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          {/* View Toggle Button */}
          <button
            onClick={() => {
              if (currentView === 'messages') {
                if (onRefreshParticipants) onRefreshParticipants();
                setCurrentView('participants');
              } else {
                setCurrentView('messages');
              }
            }}
            className={`p-1.5 rounded transition ${
              theme === 'dark' 
                ? 'hover:bg-gray-700 text-gray-300' 
                : 'hover:bg-gray-200 text-gray-600'
            }`}
            title={currentView === 'messages' ? "View participants" : "View messages"}
          >
            {currentView === 'messages' ? (
              <Users size={16} />
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            )}
          </button>
          
          {/* Leave Button */}
          {onLeaveChat && isChatJoined && (
            <button
              onClick={onLeaveChat}
              disabled={isLeavingChat}
              className={`p-1.5 rounded transition flex items-center gap-1 ${
                theme === 'dark' 
                  ? 'hover:bg-red-600/20 text-red-400 disabled:text-red-300' 
                  : 'hover:bg-red-100 text-red-600 disabled:text-red-400'
              }`}
              title="Leave chat"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {currentView === 'messages' ? (
          <div className="p-2 space-y-2">
            {messages.length === 0 ? (
              <div className="text-center py-6">
                <svg className={`w-8 h-8 mx-auto mb-2 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  {isChatJoined ? "No messages yet" : "Join chat to see messages"}
                </p>
              </div>
            ) : (
              messages.map(message => {
                const player = getPlayer(message.playerId);
                const isSystem = message.type === "system";
                const isHost = player?.type === 'admin' || message.playerName.toLowerCase() === 'admin';

                if (isSystem) {
                  return (
                    <div key={message.id} className="text-center">
                      <span className={`text-xs px-2 py-1 rounded-full inline-block ${
                        theme === 'dark' 
                          ? 'bg-gray-700 text-gray-400' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {message.message}
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={message.id}
                    className={`flex ${isHost ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] ${isHost ? 'ml-auto' : 'mr-auto'}`}>
                      <div className={`rounded-lg px-3 py-2 ${
                        isHost
                          ? theme === 'dark'
                            ? 'bg-blue-600 text-white'
                            : 'bg-blue-600 text-white'
                          : theme === 'dark'
                          ? 'bg-gray-700 text-gray-100'
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        {!isHost && (
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-xs font-medium ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                            }`}>
                              {message.playerName}
                            </span>
                            <button
                              onClick={() => onMutePlayer(message.playerId)}
                              className={`p-0.5 rounded ${
                                theme === 'dark' 
                                  ? 'hover:bg-gray-600' 
                                  : 'hover:bg-gray-200'
                              }`}
                              title={player?.isMuted ? "Unmute" : "Mute"}
                            >
                              {player?.isMuted ? (
                                <VolumeX size={10} className="text-red-400" />
                              ) : (
                                <Volume2 size={10} className="opacity-60" />
                              )}
                            </button>
                          </div>
                        )}
                        
                        {/* Message content */}
                        <div>
                          {message.attachment ? (
                            <div>
                              {/* Show different text based on attachment type */}
                              {message.attachment.isImage ? (
                                <p className="text-sm mb-1">📷 Shared an image</p>
                              ) : message.attachment.isVideo ? (
                                <p className="text-sm mb-1">🎬 Shared a video</p>
                              ) : message.attachment.isAudio ? (
                                <p className="text-sm mb-1">🎵 Shared an audio</p>
                              ) : (
                                <p className="text-sm mb-1">📄 Shared a file</p>
                              )}
                              <MediaAttachment attachment={message.attachment} />
                            </div>
                          ) : (
                            <p className="text-sm break-words">{message.message}</p>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-end mt-1">
                          <span className={`text-xs ${
                            isHost ? 'text-blue-200' : 
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            {new Date(message.timestamp).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        ) : (
          <div className="p-2">
            {/* Participants Header */}
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Participants ({players.length})</span>
                {isLoadingParticipants && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                )}
              </div>
              <button
                onClick={onRefreshParticipants}
                disabled={isLoadingParticipants}
                className={`text-xs px-2 py-1 rounded transition ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-700 text-gray-300 disabled:text-gray-500' 
                    : 'hover:bg-gray-200 text-gray-600 disabled:text-gray-400'
                }`}
              >
                Refresh
              </button>
            </div>
            
            {/* Participants List */}
            {players.length === 0 ? (
              <div className="text-center py-6">
                <Users size={32} className={`mx-auto mb-2 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  No participants
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {players.map(player => (
                  <div
                    key={player.id}
                    className={`flex items-center gap-2 p-2 rounded-lg ${
                      theme === 'dark' 
                        ? 'hover:bg-gray-700' 
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <div className="relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                        player.type === 'admin' 
                          ? 'bg-blue-500 text-white' 
                          : player.isOnline
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-400 text-white'
                      }`}>
                        {player.name.charAt(0).toUpperCase()}
                      </div>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border ${
                        theme === 'dark' ? 'border-gray-800' : 'border-white'
                      } ${
                        player.isOnline ? 'bg-green-500' : 'bg-gray-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="text-sm font-medium truncate">{player.name}</p>
                        {player.type === 'admin' && (
                          <span className={`text-xs px-1 py-0.5 rounded ${
                            theme === 'dark' 
                              ? 'bg-blue-900/50 text-blue-300' 
                              : 'bg-blue-100 text-blue-600'
                          }`}>
                            Admin
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <p className={`text-xs ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          {player.isOnline ? 'Online' : 'Offline'}
                        </p>
                        {player.isMuted && (
                          <span className={`text-xs ${
                            theme === 'dark' ? 'text-red-400' : 'text-red-500'
                          }`}>
                            Muted
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => onMutePlayer(player.id)}
                      className={`p-1.5 rounded transition ${
                        theme === 'dark' 
                          ? 'hover:bg-gray-600' 
                          : 'hover:bg-gray-200'
                      }`}
                      title={player.isMuted ? "Unmute" : "Mute"}
                    >
                      {player.isMuted ? (
                        <VolumeX size={14} className="text-red-500" />
                      ) : (
                        <Volume2 size={14} className="opacity-60" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Participants Summary */}
            <div className={`mt-3 p-2 rounded-lg text-xs ${
              theme === 'dark' 
                ? 'bg-gray-700/50 text-gray-300' 
                : 'bg-gray-100 text-gray-600'
            }`}>
              <div className="flex items-center justify-between">
                <span>{players.filter(p => p.isOnline).length} online</span>
                <span>{players.length} total</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Status */}
      <div className={`border-t px-3 py-2 ${
        theme === 'dark' 
          ? 'border-gray-700 bg-gray-800/50 text-gray-400' 
          : 'border-gray-200 bg-gray-50 text-gray-500'
      }`}>
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            {onlinePlayersCount} online
          </span>
          <span>Admin view</span>
        </div>
      </div>
    </div>
  );
}