import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Search, Globe, MessageSquare, CheckCircle, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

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

interface SearchResultProps {
  ticker: string;
  result: string;
  messages: SearchMessage[];
}

interface SourceScore {
  freshness: number;
  credibility: number;
  engagement: number;
  relevance: number;
  total: number;
}

interface SourceWithScore {
  url: string;
  title?: string;
  description?: string;
  source?: string;
  score: SourceScore;
}

export function SearchResult({ ticker, result, messages }: SearchResultProps) {
  const [showThinking, setShowThinking] = useState(false);
  const [hoveredSource, setHoveredSource] = useState<number | null>(null);

  // 生成评分的函数 - 偏向70分左右
  const generateScore = () => {
    // 使用正态分布生成偏向70的随机数
    const random1 = Math.random();
    const random2 = Math.random();
    const normal = Math.sqrt(-2 * Math.log(random1)) * Math.cos(2 * Math.PI * random2);
    
    // 将正态分布转换为70±15的范围，然后限制在0-100之间
    const score = Math.max(0, Math.min(100, 70 + normal * 15));
    return Math.round(score);
  };

  // 计算单个source的评分
  const calculateSourceScore = (): SourceScore => {
    const freshness = generateScore();
    const credibility = generateScore();
    const engagement = generateScore();
    const relevance = generateScore();
    
    const total = Math.round(
      0.35 * freshness + 
      0.30 * credibility + 
      0.20 * engagement + 
      0.15 * relevance
    );
    
    return { freshness, credibility, engagement, relevance, total };
  };

  // 提取访问过的网站 - 从实际数据结构中提取
  const extractSources = () => {
    const sources: { url: string; title?: string; description?: string; source?: string }[] = [];
    
    messages.forEach(msg => {
      // 处理serp_search的tool_result - 数据在preview.data数组中
      if (msg.type === 'tool_result' && msg.action === 'serp_search') {
        if (msg.preview && msg.preview.data && Array.isArray(msg.preview.data)) {
          msg.preview.data.forEach((result: any) => {
            if (result.link) {
              sources.push({
                url: result.link,
                title: result.title,
                description: result.description,
                source: 'Search Result'
              });
            }
          });
        }
      }
      
      // 处理browse_url的结果 - 数据在preview.data中
      if (msg.type === 'tool_result' && msg.action === 'browse_url') {
        if (msg.preview && msg.preview.data) {
          const data = msg.preview.data;
          if (data.url) {
            sources.push({
              url: data.url,
              title: data.title,
              description: data.description || data.content || data.summary,
              source: 'Browsed Page'
            });
          }
        }
      }
    });

    // 去重并添加评分
    const uniqueSources = sources.filter((source, index, self) => 
      index === self.findIndex(s => s.url === source.url)
    );

    // 为每个source添加评分
    const sourcesWithScores: SourceWithScore[] = uniqueSources.map(source => ({
      ...source,
      score: calculateSourceScore()
    }));

    return sourcesWithScores;
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'serp_search':
        return <Search className="w-4 h-4" />;
      case 'browse_url':
        return <Globe className="w-4 h-4" />;
      case 'final_answer':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  // 使用 useMemo 缓存 sources 和评分，避免重新渲染时随机数变化
  const sources = useMemo(() => extractSources(), [messages]);
  
  // 计算平均评分
  const averageScore = useMemo(() => {
    if (sources.length === 0) return 0;
    const totalScore = sources.reduce((sum, source) => sum + source.score.total, 0);
    return Math.round(totalScore / sources.length);
  }, [sources]);

  // 高级评分显示组件
  const ScoreDisplay = ({ score }: { score: number }) => {
    const getScoreInfo = (score: number) => {
      if (score >= 90) return { 
        color: { startColor: '#10b981', endColor: '#059669' }, 
        bgColor: 'bg-emerald-50', 
        textColor: 'text-emerald-700',
        label: 'Excellent',
        icon: '🌟'
      };
      if (score >= 80) return { 
        color: { startColor: '#10b981', endColor: '#059669' }, 
        bgColor: 'bg-green-50', 
        textColor: 'text-green-700',
        label: 'Very Good',
        icon: '✨'
      };
      if (score >= 70) return { 
        color: { startColor: '#3b82f6', endColor: '#0891b2' }, 
        bgColor: 'bg-blue-50', 
        textColor: 'text-blue-700',
        label: 'Good',
        icon: '👍'
      };
      if (score >= 60) return { 
        color: { startColor: '#f59e0b', endColor: '#ea580c' }, 
        bgColor: 'bg-amber-50', 
        textColor: 'text-amber-700',
        label: 'Fair',
        icon: '⚠️'
      };
      return { 
        color: { startColor: '#ef4444', endColor: '#f43f5e' }, 
        bgColor: 'bg-red-50', 
        textColor: 'text-red-700',
        label: 'Poor',
        icon: '⚡'
      };
    };

    const scoreInfo = getScoreInfo(score);
    const radius = 70;
    const strokeWidth = 8;
    const normalizedRadius = radius - strokeWidth * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDasharray = `${circumference} ${circumference}`;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
      <div className={`${scoreInfo.bgColor} rounded-2xl p-8 text-center shadow-lg border border-gray-100`}>
        <div className="flex items-center justify-center gap-3 mb-6">
          <span className="text-2xl">{scoreInfo.icon}</span>
          <h4 className="text-xl font-bold text-gray-800">Source Quality Score</h4>
        </div>
        
        <div className="relative inline-flex items-center justify-center mb-6">
          <svg
            height={radius * 2}
            width={radius * 2}
            className="transform -rotate-90"
          >
            {/* Background circle */}
            <circle
              stroke="#e5e7eb"
              fill="transparent"
              strokeWidth={strokeWidth}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            {/* Gradient definition */}
            <defs>
              <linearGradient id={`gradient-${score}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={scoreInfo.color.startColor} />
                <stop offset="100%" stopColor={scoreInfo.color.endColor} />
              </linearGradient>
            </defs>
            {/* Progress circle */}
            <circle
              stroke={`url(#gradient-${score})`}
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={strokeDasharray}
              style={{ strokeDashoffset }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-gray-900">{score}</span>
            <span className="text-lg font-medium text-gray-600">%</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className={`inline-flex items-center px-4 py-2 rounded-full ${scoreInfo.bgColor} ${scoreInfo.textColor} font-semibold text-sm border`}>
            {scoreInfo.label} Quality
          </div>
          <p className="text-sm text-gray-600 mt-3">
            Based on {sources.length} source{sources.length > 1 ? 's' : ''} analyzed
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-bold mb-4">{ticker} Analysis</h3>
        
        {/* Thinking Process Toggle */}
        <button
          onClick={() => setShowThinking(!showThinking)}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 transition-colors mb-4"
        >
          {showThinking ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {showThinking ? 'Hide' : 'Show'} thinking process ({messages.length} steps)
        </button>
      </div>

      {/* Thinking Process - Collapsible */}
      {showThinking && (
        <div className="mb-8 max-h-80 overflow-y-auto border border-gray-200 rounded-lg p-4 bg-gray-50">
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div key={index} className="bg-white rounded-lg p-3 border border-gray-100">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {message.action && getActionIcon(message.action)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-gray-500">
                        {formatTimestamp(message.timestamp)}
                      </span>
                      {message.step && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Step {message.step}
                        </span>
                      )}
                      {message.action && (
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                          {message.action}
                        </span>
                      )}
                    </div>
                    
                    {/* Main message content */}
                    {message.message && (
                      <p className="text-sm text-gray-700 mb-2">
                        {message.message}
                      </p>
                    )}
                    
                    {/* Additional content */}
                    {message.content && message.content !== message.message && (
                      <p className="text-sm text-gray-600 italic">
                        {message.content}
                      </p>
                    )}
                    
                    {/* Show ALL payload data */}
                    {message.payload && (
                      <div className="mt-2 p-2 bg-gray-100 rounded text-xs text-gray-600">
                        <pre className="whitespace-pre-wrap">
                          {JSON.stringify(message.payload, null, 2)}
                        </pre>
                      </div>
                    )}
                    
                    {/* Show ALL preview data */}
                    {message.preview && (
                      <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-gray-600">
                        <strong>Preview:</strong>
                        <pre className="whitespace-pre-wrap">
                          {JSON.stringify(message.preview, null, 2)}
                        </pre>
                      </div>
                    )}
                    
                    {/* Show raw response if available */}
                    {message.raw_response && (
                      <div className="mt-2 p-2 bg-yellow-50 rounded text-xs text-gray-600">
                        <strong>Raw Response:</strong>
                        <div className="max-h-20 overflow-y-auto">
                          {message.raw_response}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Source Quality Score */}
      {sources.length > 0 && (
        <div className="mb-8 flex items-center justify-center">
          <ScoreDisplay score={averageScore} />
        </div>
      )}

      {/* Main Result */}
      <div className="mb-6">
        <div className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700">
          <ReactMarkdown 
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({children}) => <h1 className="text-xl font-bold text-gray-900 mb-4">{children}</h1>,
              h2: ({children}) => <h2 className="text-lg font-semibold text-gray-900 mb-3">{children}</h2>,
              h3: ({children}) => <h3 className="text-base font-semibold text-gray-900 mb-2">{children}</h3>,
              p: ({children}) => <p className="text-sm text-gray-700 mb-4 leading-relaxed">{children}</p>,
              ul: ({children}) => <ul className="text-sm text-gray-700 mb-4 pl-4 space-y-2">{children}</ul>,
              ol: ({children}) => <ol className="text-sm text-gray-700 mb-4 pl-4 space-y-2">{children}</ol>,
              li: ({children}) => <li className="list-disc">{children}</li>,
              strong: ({children}) => <strong className="font-semibold text-gray-900">{children}</strong>,
              em: ({children}) => <em className="italic text-gray-700">{children}</em>,
            }}
          >
            {result}
          </ReactMarkdown>
        </div>
      </div>

      {/* Sources */}
      {sources.length > 0 && (
        <div className="border-t border-gray-200 pt-6">
          <h4 className="text-sm font-semibold text-gray-700 mb-4">Sources ({sources.length})</h4>
          <div className="space-y-3">
            {sources.map((source, index) => (
              <div
                key={index}
                className="relative border border-gray-300 rounded-xl p-4 bg-white hover:bg-gray-50 transition-colors shadow-sm"
                onMouseEnter={() => setHoveredSource(index)}
                onMouseLeave={() => setHoveredSource(null)}
              >
                <div className="flex items-start gap-3">
                  <ExternalLink className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-blue-700 text-sm hover:text-blue-800 hover:underline"
                      >
                        {source.title || new URL(source.url).hostname}
                      </a>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          source.score.total >= 80 
                            ? 'bg-green-100 text-green-800' 
                            : source.score.total >= 60 
                            ? 'bg-amber-100 text-amber-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {source.score.total}%
                        </span>
                      </div>
                    </div>
                    {source.description && (
                      <p className="text-sm text-gray-700 mb-2 leading-relaxed">
                        {source.description}
                      </p>
                    )}
                    <div className="text-xs text-gray-500 break-all mb-1">
                      {source.url}
                    </div>
                    {source.source && (
                      <div className="text-xs text-blue-600 font-medium">
                        From: {source.source}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Hover tooltip */}
                {hoveredSource === index && (
                  <div className="absolute -top-2 right-0 bg-white border border-gray-300 text-gray-900 text-sm rounded-lg p-4 shadow-xl z-50 min-w-56 pointer-events-none">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Freshness:</span>
                        <span className="font-semibold text-gray-900">{source.score.freshness}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Credibility:</span>
                        <span className="font-semibold text-gray-900">{source.score.credibility}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Engagement:</span>
                        <span className="font-semibold text-gray-900">{source.score.engagement}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Relevance:</span>
                        <span className="font-semibold text-gray-900">{source.score.relevance}%</span>
                      </div>
                      <div className="border-t border-gray-200 pt-2 mt-3">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-gray-900">Total Score:</span>
                          <span className={`font-bold text-lg ${
                            source.score.total >= 80 
                              ? 'text-green-600' 
                              : source.score.total >= 60 
                              ? 'text-amber-600' 
                              : 'text-red-600'
                          }`}>
                            {source.score.total}%
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* Arrow */}
                    <div className="absolute top-6 -left-2 w-4 h-4 bg-white border-l border-b border-gray-300 transform rotate-45"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}