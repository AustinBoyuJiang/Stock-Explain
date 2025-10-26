interface SentimentGaugeProps {
  value: number; // 0-100
}

export function SentimentGauge({ value }: SentimentGaugeProps) {
  const getColor = (val: number) => {
    if (val >= 70) return 'text-green-600';
    if (val >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getGradient = (val: number) => {
    if (val >= 70) return 'from-green-500 to-green-600';
    if (val >= 40) return 'from-yellow-500 to-yellow-600';
    return 'from-red-500 to-red-600';
  };

  const getLabel = (val: number) => {
    if (val >= 70) return 'Bullish';
    if (val >= 40) return 'Neutral';
    return 'Bearish';
  };

  const rotation = (value / 100) * 180 - 90;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-12 overflow-hidden">
        {/* Background arc */}
        <svg className="w-full h-full" viewBox="0 0 100 50">
          <path
            d="M 10 45 A 40 40 0 0 1 90 45"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Gradient arc */}
          <defs>
            <linearGradient id={`gradient-${value}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
          </defs>
          <path
            d="M 10 45 A 40 40 0 0 1 90 45"
            fill="none"
            stroke={`url(#gradient-${value})`}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(value / 100) * 126} 126`}
          />
        </svg>
        
        {/* Needle */}
        <div
          className="absolute bottom-0 left-1/2 w-0.5 h-10 bg-gray-800 origin-bottom transition-transform duration-700"
          style={{ transform: `translateX(-50%) rotate(${rotation}deg)` }}
        >
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-800 rounded-full" />
        </div>
      </div>
      
      <div className="text-center">
        <div className={`text-xl ${getColor(value)}`}>{value}</div>
        <div className={`text-xs ${getColor(value)}`}>{getLabel(value)}</div>
      </div>
    </div>
  );
}
