import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from './ui/card';

interface TrendingStock {
  ticker: string;
  name: string;
  price: string;
  change: number;
  volume: string;
}

const trendingData: TrendingStock[] = [
  { ticker: 'NVDA', name: 'NVIDIA Corporation', price: '$875.28', change: 2.4, volume: '45.2M' },
  { ticker: 'TSLA', name: 'Tesla, Inc.', price: '$242.84', change: -1.2, volume: '123.5M' },
  { ticker: 'AAPL', name: 'Apple Inc.', price: '$178.72', change: 0.8, volume: '52.3M' },
  { ticker: 'META', name: 'Meta Platforms Inc.', price: '$485.50', change: 1.9, volume: '18.7M' },
  { ticker: 'MSFT', name: 'Microsoft Corporation', price: '$378.91', change: 1.5, volume: '24.1M' },
  { ticker: 'AMZN', name: 'Amazon.com Inc.', price: '$178.25', change: -0.5, volume: '41.3M' },
  { ticker: 'GOOGL', name: 'Alphabet Inc.', price: '$142.65', change: 0.3, volume: '28.9M' },
  { ticker: 'AMD', name: 'Advanced Micro Devices Inc.', price: '$167.45', change: 1.8, volume: '67.4M' },
  { ticker: 'COIN', name: 'Coinbase Global Inc.', price: '$189.45', change: 4.2, volume: '12.3M' },
  { ticker: 'PLTR', name: 'Palantir Technologies Inc.', price: '$23.45', change: 3.2, volume: '89.5M' },
];

interface TrendingStocksProps {
  onSelectStock?: (ticker: string) => void;
}

export function TrendingStocks({ onSelectStock }: TrendingStocksProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-5 h-5 text-gray-700" />
        <h3 className="text-xl text-gray-900">Trending Stocks</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {trendingData.map((stock) => (
          <Card
            key={stock.ticker}
            className="p-4 hover:shadow-md transition-shadow cursor-pointer border border-gray-200"
            onClick={() => onSelectStock?.(stock.ticker)}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-gray-900">{stock.ticker}</span>
                  <div className={`flex items-center gap-1 ${stock.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stock.change >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span className="text-sm">
                      {stock.change >= 0 ? '+' : ''}{stock.change}%
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 truncate">{stock.name}</p>
              </div>
              <div className="text-right ml-4">
                <div className="text-gray-900">{stock.price}</div>
                <div className="text-xs text-gray-500">Vol: {stock.volume}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
