import React, { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { TrendingStocks } from './components/TrendingStocks';
import { LiveCrawlingIndicator } from './components/LiveCrawlingIndicator';
import { SearchProgress } from './components/SearchProgress';
import { SearchResult } from './components/SearchResult';
import { StockChart } from './components/StockChart';
import { Sparkles } from 'lucide-react';

interface SearchMessage {
  type: string;
  timestamp: string;
  step?: number;
  action?: string;
  is_final?: boolean;
  payload?: any;
  preview?: any;
  content?: string;
  error?: string;
  message?: string;
  feedback?: string;
  prompt?: string;
  max_steps?: number;
  raw_response?: string;
  success?: boolean;
  final_result?: string;
}

export default function App() {
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMessages, setSearchMessages] = useState<SearchMessage[]>([]);
  const [searchResult, setSearchResult] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("1y");

  const handleSearch = async (ticker: string) => {
    console.log(`Starting search for ticker: ${ticker}`);
    setIsSearching(true);
    setSelectedTicker(ticker.toUpperCase());
    setSearchMessages([]);
    setSearchResult(null);

    // 用局部变量跟踪所有消息
    let allMessages: SearchMessage[] = [];

    try {
      const response = await fetch('http://localhost:8000/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `Give a comprehensive view of ${ticker.toUpperCase()}. Specifically focus on its recent news and commands to explain its trend. X and reddit are good sources. Give a paragraph.`,
          max_steps: 10,
          stream: true
        })
      });

      console.log(`Response status: ${response.status}`);

      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              allMessages.push(data);
              setSearchMessages([...allMessages]);

              if (data.type === 'complete') {
                if (data.success && data.final_result) {
                  setSearchResult(data.final_result);
                } else {
                  // 使用局部变量而不是状态
                  const lastFinalAnswer = allMessages.find((msg: any) => msg.type === 'final_answer');
                  if (lastFinalAnswer && lastFinalAnswer.content) {
                    setSearchResult(lastFinalAnswer.content);
                  } else {
                    setSearchResult(`Analysis for ${ticker.toUpperCase()}: Limited data available.`);
                  }
                }
                setIsSearching(false);
              } else if (data.type === 'final_answer' && data.content) {
                setSearchResult(data.content);
              }
            } catch (e) {
              console.error('Failed to parse message:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResult(`Search failed for ${ticker.toUpperCase()}: ${error instanceof Error ? error.message : 'Unknown error'}.`);
      setIsSearching(false);
    }
  };



  return (
    <div className="min-h-screen bg-white" style={{ marginLeft: '160px', marginRight: '160px' }}>
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="py-3 flex items-center justify-between">
          <button
            onClick={() => {
              setSelectedTicker(null);
              setSearchResult(null);
              setSearchMessages([]);
              setIsSearching(false);
            }}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h1 className="text-lg text-gray-900">Real Time Copilot</h1>
          </button>
          <LiveCrawlingIndicator />
        </div>
      </header>

      {/* Main Content */}
      <main className="py-6">
        {/* Hero Section */}
        {!selectedTicker && (
          <div className="text-center mb-8 space-y-2">
            <h2 className="text-2xl text-gray-900">Real-Time Market Intelligence</h2>
            <p className="text-base text-gray-600">AI-powered insights on stocks, ETFs, bonds, and market indices</p>
          </div>
        )}

        {/* Search Bar with Time Range Selector - Always visible */}
        <div className="mb-8">
          <div className="max-w-5xl mx-auto">
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <SearchBar onSearch={handleSearch} isSearching={isSearching} />
              </div>
              <div className="flex flex-col min-w-0">
                <label className="text-sm text-gray-600 mb-2 font-medium whitespace-nowrap">Time Range</label>
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm min-w-[120px]"
                  disabled={isSearching}
                >
                  <option value="1d">1 Day</option>
                  <option value="5d">5 Days</option>
                  <option value="1mo">1 Month</option>
                  <option value="3mo">3 Months</option>
                  <option value="6mo">6 Months</option>
                  <option value="1y">1 Year</option>
                  <option value="2y">2 Years</option>
                  <option value="5y">5 Years</option>
                  <option value="ytd">YTD</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Stock Analysis Layout - Left/Right with FIXED positioning */}
        {selectedTicker && (
          <div style={{ height: '650px', position: 'relative' }}>
            {/* Left Side - Stock Chart - ABSOLUTELY positioned */}
            <div style={{
              position: 'absolute',
              left: '0',
              top: '0',
              width: '50%',
              height: '100%',
              paddingRight: '12px'
            }}>
              <StockChart
                ticker={selectedTicker}
                period={selectedPeriod}
              />
            </div>

            {/* Right Side - AI Analysis - ABSOLUTELY positioned with scroll */}
            <div style={{
              position: 'absolute',
              right: '0',
              top: '0',
              width: '50%',
              height: '100%',
              paddingLeft: '12px',
              overflowY: 'auto'
            }}>
              {isSearching ? (
                <SearchProgress
                  ticker={selectedTicker}
                  messages={searchMessages}
                />
              ) : searchResult ? (
                <SearchResult
                  ticker={selectedTicker}
                  result={searchResult}
                  messages={searchMessages}
                />
              ) : (
                <div className="bg-white border border-gray-200 rounded-lg p-6 text-center space-y-4 h-full flex flex-col justify-center">
                  <div className="text-gray-600">
                    <p className="text-lg mb-2">Search completed for "{selectedTicker}"</p>
                    <p className="text-sm">The AI agent couldn't gather sufficient data for analysis.</p>
                  </div>
                  <button
                    onClick={() => handleSearch(selectedTicker)}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Trending Stocks - Show on Homepage */}
        {!selectedTicker && (
          <TrendingStocks onSelectStock={handleSearch} />
        )}
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2">
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Powered by <span className="text-gray-700">Bright Data</span> and{' '}
            <span className="text-gray-700">Reka AI</span>
          </p>
        </div>
      </footer>
    </div>
  );
}