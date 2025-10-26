import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StockData {
  success: boolean;
  ticker: string;
  company_name?: string;
  current_price?: number;
  price_change?: number;
  price_change_percent?: number;
  currency?: string;
  price_data?: Array<{
    date: string;
    close: number;
    volume: number;
  }>;
  error?: string;
}

interface StockChartProps {
  ticker: string;
  period: string;
}

export function StockChart({ ticker, period }: StockChartProps) {
  const [stockData, setStockData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStockData = async (selectedPeriod: string) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/stock-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ticker: ticker,
          period: selectedPeriod
        })
      });

      if (response.ok) {
        const data = await response.json();
        setStockData(data);
      } else {
        console.error('Failed to fetch stock data');
        setStockData({
          success: false,
          ticker: ticker,
          error: 'Failed to fetch stock data'
        });
      }
    } catch (error) {
      console.error('Error fetching stock data:', error);
      setStockData({
        success: false,
        ticker: ticker,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticker) {
      fetchStockData(period);
    }
  }, [ticker, period]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: stockData?.currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-4 h-full flex flex-col">
        <div className="h-16 mb-4">
          <h3 className="text-lg font-bold">{ticker}</h3>
          <p className="text-sm text-gray-600">Loading...</p>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-gray-500">Loading {ticker} chart...</div>
        </div>
        <div className="h-4"></div>
      </div>
    );
  }

  if (!stockData || !stockData.success) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-4 h-full flex flex-col">
        <div className="h-16 mb-4">
          <h3 className="text-lg font-bold">{ticker}</h3>
          <p className="text-sm text-gray-600">Chart Error</p>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-red-500">
            {stockData?.error || 'Failed to load chart data'}
          </div>
        </div>
        <div className="h-4"></div>
      </div>
    );
  }

  const isPositive = (stockData.price_change || 0) >= 0;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 h-full flex flex-col">
      {/* Header - Fixed Height */}
      <div className="h-16 mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold">{stockData.ticker}</h3>
          <div className="text-right">
            <div className="text-xl font-bold">
              {formatPrice(stockData.current_price || 0)}
            </div>
            <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              <span>
                {isPositive ? '+' : ''}{stockData.price_change?.toFixed(2)} 
                ({isPositive ? '+' : ''}{stockData.price_change_percent?.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-600">{stockData.company_name}</p>
      </div>

      {/* Chart - Fixed Height */}
      <div style={{ height: '480px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={stockData.price_data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 11 }}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              }}
            />
            <YAxis 
              domain={['dataMin - 5', 'dataMax + 5']}
              tick={{ fontSize: 11 }}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
            />
            <Tooltip 
              formatter={(value: any) => [formatPrice(value), 'Price']}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Line 
              type="monotone" 
              dataKey="close" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: '#3b82f6', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      {/* Footer - Fixed Height */}
      <div className="h-4 mt-2 text-xs text-gray-500 text-center">
        {stockData.price_data?.length} data points • Period: {period}
      </div>
    </div>
  );
}