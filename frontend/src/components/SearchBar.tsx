import { useState, useRef, useEffect } from 'react';
import { Search, TrendingUp, TrendingDown } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';

interface SearchItem {
  ticker: string;
  name: string;
  type: 'stock' | 'etf' | 'index' | 'bond';
  price?: string;
  change?: number;
}

// Mock market data
const marketData: SearchItem[] = [
  // Technology Stocks
  { ticker: 'AAPL', name: 'Apple Inc.', type: 'stock', price: '$178.72', change: 0.8 },
  { ticker: 'MSFT', name: 'Microsoft Corporation', type: 'stock', price: '$378.91', change: 1.5 },
  { ticker: 'GOOGL', name: 'Alphabet Inc. Class A', type: 'stock', price: '$142.65', change: 0.3 },
  { ticker: 'GOOG', name: 'Alphabet Inc. Class C', type: 'stock', price: '$143.12', change: 0.3 },
  { ticker: 'AMZN', name: 'Amazon.com Inc.', type: 'stock', price: '$178.25', change: -0.5 },
  { ticker: 'META', name: 'Meta Platforms Inc.', type: 'stock', price: '$485.50', change: 1.9 },
  { ticker: 'NVDA', name: 'NVIDIA Corporation', type: 'stock', price: '$875.28', change: 2.4 },
  { ticker: 'TSLA', name: 'Tesla, Inc.', type: 'stock', price: '$242.84', change: -1.2 },
  { ticker: 'AMD', name: 'Advanced Micro Devices Inc.', type: 'stock', price: '$167.45', change: 1.8 },
  { ticker: 'INTC', name: 'Intel Corporation', type: 'stock', price: '$42.15', change: -0.7 },
  { ticker: 'NFLX', name: 'Netflix Inc.', type: 'stock', price: '$558.23', change: 2.1 },
  { ticker: 'ADBE', name: 'Adobe Inc.', type: 'stock', price: '$512.67', change: 0.9 },
  { ticker: 'CRM', name: 'Salesforce Inc.', type: 'stock', price: '$278.45', change: 1.2 },
  { ticker: 'ORCL', name: 'Oracle Corporation', type: 'stock', price: '$118.90', change: 0.6 },
  { ticker: 'CSCO', name: 'Cisco Systems Inc.', type: 'stock', price: '$51.23', change: -0.3 },
  { ticker: 'AVGO', name: 'Broadcom Inc.', type: 'stock', price: '$1,234.56', change: 1.4 },
  { ticker: 'QCOM', name: 'Qualcomm Inc.', type: 'stock', price: '$156.78', change: 0.7 },
  { ticker: 'TXN', name: 'Texas Instruments Inc.', type: 'stock', price: '$178.90', change: 0.5 },
  { ticker: 'AMAT', name: 'Applied Materials Inc.', type: 'stock', price: '$189.34', change: 1.1 },
  { ticker: 'ASML', name: 'ASML Holding N.V.', type: 'stock', price: '$845.67', change: 1.6 },
  { ticker: 'SHOP', name: 'Shopify Inc.', type: 'stock', price: '$78.45', change: 2.3 },
  { ticker: 'SQ', name: 'Block Inc.', type: 'stock', price: '$67.89', change: -1.5 },
  { ticker: 'SNOW', name: 'Snowflake Inc.', type: 'stock', price: '$156.78', change: 0.9 },
  { ticker: 'PLTR', name: 'Palantir Technologies Inc.', type: 'stock', price: '$23.45', change: 3.2 },
  { ticker: 'NOW', name: 'ServiceNow Inc.', type: 'stock', price: '$678.90', change: 1.3 },
  
  // Financial Stocks
  { ticker: 'JPM', name: 'JPMorgan Chase & Co.', type: 'stock', price: '$167.89', change: 0.4 },
  { ticker: 'BAC', name: 'Bank of America Corporation', type: 'stock', price: '$34.56', change: 0.2 },
  { ticker: 'WFC', name: 'Wells Fargo & Company', type: 'stock', price: '$56.78', change: -0.1 },
  { ticker: 'GS', name: 'Goldman Sachs Group Inc.', type: 'stock', price: '$389.45', change: 0.8 },
  { ticker: 'MS', name: 'Morgan Stanley', type: 'stock', price: '$94.23', change: 0.5 },
  { ticker: 'C', name: 'Citigroup Inc.', type: 'stock', price: '$54.67', change: 0.3 },
  { ticker: 'BLK', name: 'BlackRock Inc.', type: 'stock', price: '$789.12', change: 0.9 },
  { ticker: 'SCHW', name: 'Charles Schwab Corporation', type: 'stock', price: '$67.89', change: 0.6 },
  { ticker: 'AXP', name: 'American Express Company', type: 'stock', price: '$187.45', change: 0.7 },
  { ticker: 'V', name: 'Visa Inc.', type: 'stock', price: '$267.89', change: 1.0 },
  { ticker: 'MA', name: 'Mastercard Inc.', type: 'stock', price: '$434.56', change: 0.8 },
  { ticker: 'PYPL', name: 'PayPal Holdings Inc.', type: 'stock', price: '$62.34', change: -0.9 },
  
  // Healthcare & Pharma Stocks
  { ticker: 'JNJ', name: 'Johnson & Johnson', type: 'stock', price: '$156.78', change: 0.4 },
  { ticker: 'UNH', name: 'UnitedHealth Group Inc.', type: 'stock', price: '$512.34', change: 0.6 },
  { ticker: 'PFE', name: 'Pfizer Inc.', type: 'stock', price: '$28.45', change: -0.5 },
  { ticker: 'ABBV', name: 'AbbVie Inc.', type: 'stock', price: '$167.89', change: 0.7 },
  { ticker: 'TMO', name: 'Thermo Fisher Scientific Inc.', type: 'stock', price: '$534.67', change: 0.9 },
  { ticker: 'ABT', name: 'Abbott Laboratories', type: 'stock', price: '$112.34', change: 0.3 },
  { ticker: 'LLY', name: 'Eli Lilly and Company', type: 'stock', price: '$678.90', change: 2.1 },
  { ticker: 'MRK', name: 'Merck & Co. Inc.', type: 'stock', price: '$123.45', change: 0.5 },
  { ticker: 'AMGN', name: 'Amgen Inc.', type: 'stock', price: '$278.90', change: 0.6 },
  { ticker: 'GILD', name: 'Gilead Sciences Inc.', type: 'stock', price: '$78.45', change: -0.2 },
  { ticker: 'CVS', name: 'CVS Health Corporation', type: 'stock', price: '$67.89', change: 0.4 },
  
  // Consumer & Retail Stocks
  { ticker: 'WMT', name: 'Walmart Inc.', type: 'stock', price: '$167.89', change: 0.5 },
  { ticker: 'HD', name: 'Home Depot Inc.', type: 'stock', price: '$345.67', change: 0.8 },
  { ticker: 'NKE', name: 'Nike Inc.', type: 'stock', price: '$98.76', change: -0.6 },
  { ticker: 'MCD', name: 'McDonald\'s Corporation', type: 'stock', price: '$289.45', change: 0.3 },
  { ticker: 'SBUX', name: 'Starbucks Corporation', type: 'stock', price: '$95.67', change: 0.7 },
  { ticker: 'DIS', name: 'Walt Disney Company', type: 'stock', price: '$112.34', change: 1.2 },
  { ticker: 'COST', name: 'Costco Wholesale Corporation', type: 'stock', price: '$678.90', change: 0.6 },
  { ticker: 'TGT', name: 'Target Corporation', type: 'stock', price: '$145.67', change: -0.4 },
  { ticker: 'LOW', name: 'Lowe\'s Companies Inc.', type: 'stock', price: '$234.56', change: 0.5 },
  { ticker: 'TJX', name: 'TJX Companies Inc.', type: 'stock', price: '$98.45', change: 0.8 },
  
  // Energy Stocks
  { ticker: 'XOM', name: 'Exxon Mobil Corporation', type: 'stock', price: '$112.45', change: 1.3 },
  { ticker: 'CVX', name: 'Chevron Corporation', type: 'stock', price: '$156.78', change: 1.1 },
  { ticker: 'COP', name: 'ConocoPhillips', type: 'stock', price: '$123.45', change: 1.5 },
  { ticker: 'SLB', name: 'Schlumberger Limited', type: 'stock', price: '$54.67', change: 0.9 },
  { ticker: 'EOG', name: 'EOG Resources Inc.', type: 'stock', price: '$134.56', change: 1.2 },
  
  // Industrial & Manufacturing Stocks
  { ticker: 'BA', name: 'Boeing Company', type: 'stock', price: '$198.45', change: -0.8 },
  { ticker: 'CAT', name: 'Caterpillar Inc.', type: 'stock', price: '$289.67', change: 0.7 },
  { ticker: 'GE', name: 'General Electric Company', type: 'stock', price: '$145.67', change: 1.0 },
  { ticker: 'HON', name: 'Honeywell International Inc.', type: 'stock', price: '$198.90', change: 0.5 },
  { ticker: 'UPS', name: 'United Parcel Service Inc.', type: 'stock', price: '$156.78', change: 0.3 },
  { ticker: 'LMT', name: 'Lockheed Martin Corporation', type: 'stock', price: '$456.78', change: 0.4 },
  { ticker: 'MMM', name: '3M Company', type: 'stock', price: '$98.45', change: -0.6 },
  
  // Telecom & Media Stocks
  { ticker: 'T', name: 'AT&T Inc.', type: 'stock', price: '$18.45', change: 0.2 },
  { ticker: 'VZ', name: 'Verizon Communications Inc.', type: 'stock', price: '$39.67', change: 0.1 },
  { ticker: 'CMCSA', name: 'Comcast Corporation', type: 'stock', price: '$42.34', change: 0.4 },
  { ticker: 'TMUS', name: 'T-Mobile US Inc.', type: 'stock', price: '$156.78', change: 0.9 },
  
  // Other Notable Stocks
  { ticker: 'BRK.B', name: 'Berkshire Hathaway Inc. Class B', type: 'stock', price: '$378.90', change: 0.5 },
  { ticker: 'KO', name: 'Coca-Cola Company', type: 'stock', price: '$62.34', change: 0.3 },
  { ticker: 'PEP', name: 'PepsiCo Inc.', type: 'stock', price: '$178.45', change: 0.4 },
  { ticker: 'IBM', name: 'International Business Machines Corp.', type: 'stock', price: '$167.89', change: 0.6 },
  { ticker: 'UBER', name: 'Uber Technologies Inc.', type: 'stock', price: '$67.89', change: 1.8 },
  { ticker: 'LYFT', name: 'Lyft Inc.', type: 'stock', price: '$12.34', change: -2.1 },
  { ticker: 'ABNB', name: 'Airbnb Inc.', type: 'stock', price: '$145.67', change: 1.5 },
  { ticker: 'COIN', name: 'Coinbase Global Inc.', type: 'stock', price: '$189.45', change: 4.2 },
  { ticker: 'SPOT', name: 'Spotify Technology S.A.', type: 'stock', price: '$234.56', change: 1.7 },
  { ticker: 'ZM', name: 'Zoom Video Communications Inc.', type: 'stock', price: '$67.89', change: -0.9 },
  { ticker: 'DOCU', name: 'DocuSign Inc.', type: 'stock', price: '$56.78', change: 0.8 },
  { ticker: 'ROKU', name: 'Roku Inc.', type: 'stock', price: '$78.90', change: 2.4 },
  { ticker: 'SQ', name: 'Block Inc. (Square)', type: 'stock', price: '$67.89', change: -1.5 },
  
  // ETFs
  { ticker: 'SPY', name: 'S&P 500 ETF Trust', type: 'etf', price: '$512.45', change: 0.6 },
  { ticker: 'QQQ', name: 'Invesco QQQ Trust', type: 'etf', price: '$445.67', change: 1.1 },
  { ticker: 'VTI', name: 'Vanguard Total Stock Market ETF', type: 'etf', price: '$256.34', change: 0.4 },
  { ticker: 'IWM', name: 'iShares Russell 2000 ETF', type: 'etf', price: '$198.76', change: -0.3 },
  { ticker: 'DIA', name: 'SPDR Dow Jones Industrial Average ETF', type: 'etf', price: '$378.92', change: 0.2 },
  { ticker: 'VOO', name: 'Vanguard S&P 500 ETF', type: 'etf', price: '$456.78', change: 0.6 },
  { ticker: 'VEA', name: 'Vanguard FTSE Developed Markets ETF', type: 'etf', price: '$48.90', change: 0.3 },
  { ticker: 'VWO', name: 'Vanguard FTSE Emerging Markets ETF', type: 'etf', price: '$42.34', change: 0.5 },
  { ticker: 'GLD', name: 'SPDR Gold Shares', type: 'etf', price: '$189.45', change: 0.8 },
  { ticker: 'SLV', name: 'iShares Silver Trust', type: 'etf', price: '$23.45', change: 1.2 },
  { ticker: 'XLK', name: 'Technology Select Sector SPDR Fund', type: 'etf', price: '$189.67', change: 1.3 },
  { ticker: 'XLF', name: 'Financial Select Sector SPDR Fund', type: 'etf', price: '$38.90', change: 0.5 },
  { ticker: 'XLE', name: 'Energy Select Sector SPDR Fund', type: 'etf', price: '$89.45', change: 1.4 },
  { ticker: 'XLV', name: 'Health Care Select Sector SPDR Fund', type: 'etf', price: '$134.56', change: 0.6 },
  { ticker: 'ARKK', name: 'ARK Innovation ETF', type: 'etf', price: '$45.67', change: 2.1 },
  { ticker: 'ARKG', name: 'ARK Genomic Revolution ETF', type: 'etf', price: '$34.56', change: 1.8 },
  
  // Indices
  { ticker: '^GSPC', name: 'S&P 500 Index', type: 'index', price: '5,127.79', change: 0.6 },
  { ticker: '^DJI', name: 'Dow Jones Industrial Average', type: 'index', price: '38,085.80', change: 0.3 },
  { ticker: '^IXIC', name: 'NASDAQ Composite', type: 'index', price: '16,207.51', change: 1.2 },
  { ticker: '^RUT', name: 'Russell 2000 Index', type: 'index', price: '1,987.45', change: -0.4 },
  { ticker: '^VIX', name: 'CBOE Volatility Index', type: 'index', price: '14.32', change: -3.2 },
  { ticker: '^FTSE', name: 'FTSE 100 Index', type: 'index', price: '7,678.45', change: 0.4 },
  { ticker: '^N225', name: 'Nikkei 225', type: 'index', price: '38,234.56', change: 0.8 },
  { ticker: '^HSI', name: 'Hang Seng Index', type: 'index', price: '17,456.78', change: 1.1 },
  
  // Bonds
  { ticker: 'TLT', name: 'iShares 20+ Year Treasury Bond ETF', type: 'bond', price: '$91.23', change: -0.2 },
  { ticker: 'AGG', name: 'iShares Core U.S. Aggregate Bond ETF', type: 'bond', price: '$100.45', change: 0.1 },
  { ticker: 'BND', name: 'Vanguard Total Bond Market ETF', type: 'bond', price: '$74.67', change: 0.0 },
  { ticker: 'LQD', name: 'iShares iBoxx Investment Grade Corporate Bond ETF', type: 'bond', price: '$110.34', change: 0.2 },
  { ticker: 'HYG', name: 'iShares iBoxx High Yield Corporate Bond ETF', type: 'bond', price: '$78.90', change: 0.3 },
  { ticker: 'TIP', name: 'iShares TIPS Bond ETF', type: 'bond', price: '$112.45', change: 0.1 },
  { ticker: 'SHY', name: 'iShares 1-3 Year Treasury Bond ETF', type: 'bond', price: '$82.34', change: 0.0 },
  { ticker: 'IEF', name: 'iShares 7-10 Year Treasury Bond ETF', type: 'bond', price: '$98.67', change: -0.1 },
];

interface SearchBarProps {
  onSearch: (ticker: string) => void;
  isSearching: boolean;
}

export function SearchBar({ onSearch, isSearching }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [filteredData, setFilteredData] = useState<SearchItem[]>(marketData);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim() === '') {
      setFilteredData(marketData);
    } else {
      const filtered = marketData.filter(
        (item) =>
          item.ticker.toLowerCase().includes(query.toLowerCase()) ||
          item.name.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredData(filtered);
    }
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (ticker: string) => {
    setQuery(ticker);
    setIsOpen(false);
    onSearch(ticker);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'stock':
        return 'bg-blue-100 text-blue-700';
      case 'etf':
        return 'bg-green-100 text-green-700';
      case 'index':
        return 'bg-purple-100 text-purple-700';
      case 'bond':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div ref={searchRef} className="relative w-full">
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Search stocks, ETFs, indices, bonds... (e.g., NVDA, TSLA, SPY)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsOpen(true)}
            className="pl-12 pr-4 py-6 text-base border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isSearching}
          />
        </div>
        <Button
          onClick={() => query && handleSelect(query.toUpperCase())}
          disabled={isSearching || !query}
          className="px-6 py-6 rounded-full"
        >
          Search
        </Button>
      </div>

      {/* Dropdown */}
      {isOpen && !isSearching && (
        <div className="absolute top-full mt-2 w-full bg-white border border-gray-200 rounded-2xl shadow-xl z-50 overflow-hidden">
          <ScrollArea className="h-96">
            <div className="p-2">
              {filteredData.length > 0 ? (
                filteredData.map((item) => (
                  <button
                    key={item.ticker}
                    onClick={() => handleSelect(item.ticker)}
                    className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className={`px-2 py-1 rounded text-xs uppercase ${getTypeColor(item.type)}`}>
                        {item.type}
                      </span>
                      <div className="flex flex-col items-start min-w-0">
                        <span className="text-gray-900">{item.ticker}</span>
                        <span className="text-sm text-gray-500 truncate">{item.name}</span>
                      </div>
                    </div>
                    {item.price && (
                      <div className="flex items-center gap-3 ml-4">
                        <span className="text-gray-900">{item.price}</span>
                        {item.change !== undefined && (
                          <div className={`flex items-center gap-1 ${item.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {item.change >= 0 ? (
                              <TrendingUp className="w-4 h-4" />
                            ) : (
                              <TrendingDown className="w-4 h-4" />
                            )}
                            <span className="text-sm">
                              {item.change >= 0 ? '+' : ''}{item.change}%
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </button>
                ))
              ) : (
                <div className="p-6 text-center text-gray-500">
                  No results found for "{query}"
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
