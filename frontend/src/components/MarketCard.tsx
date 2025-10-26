import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ExternalLink, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface Headline {
  title: string;
  source: string;
  url: string;
}

interface MarketCardData {
  ticker: string;
  name: string;
  summary: string;
  headlines: Headline[];
  lastUpdated: Date;
}

interface MarketCardProps {
  data: MarketCardData;
}

export function MarketCard({ data }: MarketCardProps) {
  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000 / 60);
    
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    return `${Math.floor(diff / 1440)}d ago`;
  };

  return (
    <Card className="border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-2xl text-gray-900">{data.ticker}</h3>
            <Badge variant="outline" className="text-xs">
              {data.name}
            </Badge>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Clock className="w-3 h-3" />
            <span>Updated {formatTime(data.lastUpdated)}</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Summary */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-gray-700 leading-relaxed">{data.summary}</p>
        </div>

        {/* Headlines */}
        <div className="space-y-3">
          <h4 className="text-sm text-gray-600 uppercase tracking-wider">
            Top Headlines
          </h4>
          <div className="space-y-3">
            {data.headlines.map((headline, index) => (
              <div
                key={index}
                className="flex items-start justify-between gap-4 p-3 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900 mb-1">{headline.title}</p>
                  <p className="text-sm text-gray-500">{headline.source}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0"
                  asChild
                >
                  <a href={headline.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4" />
                    <span className="ml-1">Read Source</span>
                  </a>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
