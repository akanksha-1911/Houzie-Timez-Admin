// import { useState, useEffect } from "react";
// import { Mic, MicOff } from "lucide-react";
// import { useTheme } from "../../../context/ThemeContext";

// interface NumberBoardProps {
//   currentNumber: number | null;
//   calledNumbers: number[];
//   isAutoCall?: boolean;
//   isPolling?: boolean;
//   onCallNumber?: () => void;
// }

// export default function NumberBoard({ 
//   currentNumber, 
//   calledNumbers, 
//   isAutoCall = false,
//    isPolling =false,
//   onCallNumber 
// }: NumberBoardProps) {
//   const { theme } = useTheme();
//   const [timeLeft, setTimeLeft] = useState(10);

//   // Auto-call timer effect (for display only)
//   useEffect(() => {
//     if (isAutoCall && timeLeft > 0) {
//       const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
//       return () => clearTimeout(timer);
//     } else if (isAutoCall && timeLeft === 0) {
//       setTimeLeft(10); // Reset timer
//     }
//   }, [isAutoCall, timeLeft]);

//   const numbers = Array.from({ length: 90 }, (_, i) => i + 1);

//   return (
//     <div className={`rounded-2xl border p-4 ${
//       theme === 'dark' 
//         ? 'bg-gray-800/90 border-gray-700' 
//         : 'bg-white/90 border-gray-200/60'
//     }`}>
//       {/* Current Number Display */}
//       <div className="text-center mb-4">
//         <div className={`text-xs mb-2 font-medium ${
//           theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
//         }`}>Current Number</div>
//         <div className="text-2xl lg:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
//           {currentNumber || "---"}
//         </div>
//         <div className={`text-xs mt-2 font-medium ${
//           theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
//         }`}>
//           {calledNumbers.length} numbers called
//         </div>
//       </div>

//       {/* Auto Call Status Display */}
//       {onCallNumber && (
//         <div className={`flex items-center justify-between mb-3 p-3 rounded-lg border ${
//           theme === 'dark' 
//             ? 'bg-blue-900/20 border-blue-800/50' 
//             : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200/50'
//         }`}>
//           <div className="flex items-center gap-2">
//             <div className={`p-2 rounded-lg ${
//               isAutoCall 
//                 ? 'bg-green-500 text-white' 
//                 : theme === 'dark'
//                 ? 'bg-gray-700 text-gray-300'
//                 : 'bg-gray-200 text-gray-700'
//             }`}>
//               {isAutoCall ? <Mic size={16} /> : <MicOff size={16} />}
//             </div>
//             <span className={`text-xs font-semibold ${
//               theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
//             }`}>
//               {isAutoCall ? `${timeLeft}s` : 'Manual'}
//             </span>
//           </div>
//           <button
//             onClick={onCallNumber}
//             className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition text-xs font-semibold"
//           >
//             Call Next
//           </button>
//         </div>
//       )}

//       {/* Numbers Grid */}
//       <div className={`rounded-lg p-2 border ${
//         theme === 'dark' ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50/50 border-gray-200/50'
//       }`}>
//         <div className="grid grid-cols-10 gap-0.5">
//           {numbers.map(number => (
//             <div
//               key={number}
//               className={`
//                 aspect-square flex items-center justify-center rounded text-[10px] font-bold border transition-all
//                 ${calledNumbers.includes(number)
//                   ? 'bg-[#00B3A1] text-white border-[#00B3A1]'
//                   : theme === 'dark'
//                   ? 'bg-gray-600 border-gray-500 text-gray-300'
//                   : 'bg-white border-gray-300 text-gray-700'
//                 }
//                 ${currentNumber === number 
//                   ? 'ring-2 ring-blue-400 scale-105 animate-pulse' 
//                   : ''
//                 }
//               `}
//             >
//               {number}
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Recent Called Numbers */}
//       <div className="mt-3 text-center">
//         <div className="inline-flex flex-wrap gap-1 justify-center">
//           <span className={`text-xs mr-2 ${
//             theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
//           }`}>Recent:</span>
//           {calledNumbers.slice(-6).map(num => (
//             <span 
//               key={num} 
//               className="bg-[#00B3A1] text-white px-1.5 py-0.5 rounded text-xs font-bold"
//             >
//               {num}
//             </span>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }


import { useState, useEffect } from "react";
import { Mic, MicOff } from "lucide-react";
import { useTheme } from "../../../context/ThemeContext";

interface CallHistoryItem {
  number: number;
  sequence: number;
  called_at: string;
  call_type: string;
  caller_name: string;
}

interface NumberBoardProps {
  currentNumber: number | null;
  calledNumbers: number[];
  callHistory?: CallHistoryItem[]; // Add call history prop
  isAutoCall?: boolean;
  isPolling?: boolean;
  onCallNumber?: () => void;
}

export default function NumberBoard({ 
  currentNumber, 
  calledNumbers, 
  callHistory = [], // Default to empty array
  isAutoCall = false,
  isPolling = false,
  onCallNumber 
}: NumberBoardProps) {
  const { theme } = useTheme();
  const [timeLeft, setTimeLeft] = useState(10);

  // Auto-call timer effect (for display only)
  useEffect(() => {
    if (isAutoCall && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (isAutoCall && timeLeft === 0) {
      setTimeLeft(10); // Reset timer
    }
  }, [isAutoCall, timeLeft]);

  const numbers = Array.from({ length: 90 }, (_, i) => i + 1);

  // Get recent numbers from call history (sorted by sequence descending - latest first)
  const getRecentNumbers = () => {
    // Sort call history by sequence descending (latest first)
    const sortedHistory = [...callHistory].sort((a, b) => b.sequence - a.sequence);
    // Take first 6
    return sortedHistory.slice(0, 6).map(item => item.number);
  };

  // Get the 6 most recent numbers from call history
  const recentNumbers = getRecentNumbers();

  return (
    <div className={`rounded-2xl border p-4 ${
      theme === 'dark' 
        ? 'bg-gray-800/90 border-gray-700' 
        : 'bg-white/90 border-gray-200/60'
    }`}>
      {/* Current Number Display */}
      <div className="text-center mb-4">
        <div className={`text-xs mb-2 font-medium ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
        }`}>Current Number</div>
        <div className="text-2xl lg:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
          {currentNumber || "---"}
        </div>
        <div className={`text-xs mt-2 font-medium ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
        }`}>
          {calledNumbers.length} numbers called
        </div>
      </div>

      {/* Auto Call Status Display */}
      {onCallNumber && (
        <div className={`flex items-center justify-between mb-3 p-3 rounded-lg border ${
          theme === 'dark' 
            ? 'bg-blue-900/20 border-blue-800/50' 
            : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200/50'
        }`}>
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${
              isAutoCall 
                ? 'bg-green-500 text-white' 
                : theme === 'dark'
                ? 'bg-gray-700 text-gray-300'
                : 'bg-gray-200 text-gray-700'
            }`}>
              {isAutoCall ? <Mic size={16} /> : <MicOff size={16} />}
            </div>
            <span className={`text-xs font-semibold ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {isAutoCall ? `${timeLeft}s` : 'Manual'}
            </span>
          </div>
          <button
            onClick={onCallNumber}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition text-xs font-semibold"
          >
            Call Next
          </button>
        </div>
      )}

      {/* Numbers Grid */}
      <div className={`rounded-lg p-2 border ${
        theme === 'dark' ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50/50 border-gray-200/50'
      }`}>
        <div className="grid grid-cols-10 gap-0.5">
          {numbers.map(number => (
            <div
            key={number}
            className={`
              aspect-square flex items-center justify-center rounded text-[10px] font-bold border transition-all
              ${calledNumbers.includes(number)
                ? 'bg-[#00B3A1] text-white border-[#00B3A1]'
                : theme === 'dark'
                ? 'bg-gray-600 border-gray-500 text-gray-300'
                : 'bg-white border-gray-300 text-gray-700'
              }
              ${currentNumber === number 
                ? 'ring-2 ring-yellow-400 scale-105 animate-pulse' 
                : ''
              }
            `}
          >
            {number}
          </div>
          ))}
        </div>
      </div>

      {/* Recent Called Numbers - with sequence order */}
      <div className="mt-3 text-center">
        <div className="inline-flex flex-wrap gap-1 justify-center items-center">
          <span className={`text-xs mr-2 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
          }`}>Recent:</span>
          
          {recentNumbers.length > 0 ? (
            recentNumbers.map((num, index) => (
              <span 
                key={`recent-${num}-${index}`} 
                className="bg-[#00B3A1] text-white px-1.5 py-0.5 rounded text-xs font-bold"
                title={`Called at position ${callHistory.find(h => h.number === num)?.sequence}`}
              >
                {num}
              </span>
            ))
          ) : (
            // Fallback to calledNumbers slice if no call history
            calledNumbers.slice(-6).map(num => (
              <span 
                key={num} 
                className="bg-[#00B3A1] text-white px-1.5 py-0.5 rounded text-xs font-bold"
              >
                {num}
              </span>
            ))
          )}
          
          {isPolling && (
            <div className="ml-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            </div>
          )}
        </div>
        
        {/* Show sequence indicator if available */}
        {callHistory.length > 0 && (
          <div className={`text-[10px] mt-1 ${
            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
          }`}>
            Latest first • Last called: #{callHistory[0]?.sequence}
          </div>
        )}
      </div>
    </div>
  );
}