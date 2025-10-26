import { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';

export function LiveCrawlingIndicator() {
  const [isActive, setIsActive] = useState(true);
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => {
        if (prev.length >= 3) return '';
        return prev + '.';
      });
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
      <div className="relative">
        <Radio className="w-4 h-4 text-green-600" />
        {isActive && (
          <>
            <span className="absolute inset-0 w-4 h-4 animate-ping">
              <Radio className="w-4 h-4 text-green-400" />
            </span>
          </>
        )}
      </div>
      <span className="text-xs text-green-700">
        Live crawling{dots}
      </span>
    </div>
  );
}
