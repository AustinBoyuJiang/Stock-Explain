import React, { useState, useEffect } from 'react';
import { Sparkles, Search, Globe, MessageSquare, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Badge } from './ui/badge';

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

interface SearchProgressProps {
  ticker: string;
  messages: SearchMessage[];
}

export function SearchProgress({ ticker, messages }: SearchProgressProps) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const stepMessages = messages.filter(msg => msg.type === 'step_update');
    if (stepMessages.length > 0) {
      setCurrentStep(stepMessages[stepMessages.length - 1].step || 0);
    }
  }, [messages]);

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

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'serp_search':
        return 'Searching the web';
      case 'browse_url':
        return 'Analyzing webpage';
      case 'final_answer':
        return 'Generating analysis';
      default:
        return action;
    }
  };

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'init':
        return 'bg-blue-100 text-blue-700';
      case 'step_update':
        return 'bg-purple-100 text-purple-700';
      case 'tool_result':
        return 'bg-green-100 text-green-700';
      case 'feedback':
        return 'bg-yellow-100 text-yellow-700';
      case 'final_answer':
        return 'bg-emerald-100 text-emerald-700';
      case 'error':
        return 'bg-red-100 text-red-700';
      case 'log':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      {/* Header */}
      <div className="text-center space-y-4 mb-6">
        <div className="flex items-center justify-center">
          <div className="animate-pulse">
            <Sparkles className="w-12 h-12 text-blue-600" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl text-gray-900 mb-2">
            Analyzing {ticker} Stock
          </h2>
          <p className="text-gray-600">
            AI agent is researching market trends, news, sentiment, and technical analysis...
          </p>
        </div>
      </div>

      {/* Progress Overview */}
      <Card className="border border-gray-200 mb-6">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg text-gray-900">Search Progress</h3>
            <Badge variant="outline" className="text-sm">
              Step {currentStep}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="flex items-center gap-3 text-gray-500">
                <Clock className="w-4 h-4" />
                <span>Initializing search...</span>
              </div>
            )}
            
            {messages.slice(-5).map((message, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0 mt-0.5">
                  {message.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-red-500" />
                  ) : message.action ? (
                    getActionIcon(message.action)
                  ) : (
                    <MessageSquare className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getMessageTypeColor(message.type)}`}
                    >
                      {message.type}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                  
                  {message.action && (
                    <p className="text-sm text-gray-700 mb-1">
                      {getActionLabel(message.action)}
                      {message.payload?.query && (
                        <span className="text-gray-500"> - "{message.payload.query}"</span>
                      )}
                      {message.payload?.url && (
                        <span className="text-gray-500"> - {new URL(message.payload.url).hostname}</span>
                      )}
                    </p>
                  )}
                  
                  {message.preview?.text && (
                    <p className="text-xs text-gray-600 bg-white p-2 rounded border">
                      {message.preview.text}
                    </p>
                  )}
                  
                  {message.feedback && (
                    <p className="text-xs text-gray-600 italic">
                      {message.feedback}
                    </p>
                  )}
                  
                  {message.error && (
                    <p className="text-xs text-red-600">
                      Error: {message.error}
                    </p>
                  )}
                  
                  {message.message && (
                    <p className="text-xs text-gray-600">
                      {message.message}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Activity Indicator */}
      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
        <span>Processing real-time data...</span>
      </div>
    </div>
  );
}