import yfinance as yf
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import pandas as pd

def get_stock_data(ticker: str, period: str = "1y") -> Dict[str, Any]:
    """
    获取股票数据，返回 JSON 格式供前端使用
    
    参数:
    - ticker: 股票代号 (例如 'AAPL', 'GOOG', 'TSLA')
    - period: 时间范围 ('1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y', '10y', 'ytd', 'max')
    
    返回:
    - Dict 包含股票数据和基本信息
    """
    try:
        # 创建股票对象
        stock = yf.Ticker(ticker)
        
        # 获取历史数据
        hist = stock.history(period=period)
        
        if hist.empty:
            return {
                "success": False,
                "error": f"No data found for ticker {ticker}",
                "ticker": ticker
            }
        
        # 获取股票基本信息
        info = stock.info
        
        # 转换历史数据为前端可用格式
        price_data = []
        for date, row in hist.iterrows():
            price_data.append({
                "date": date.strftime("%Y-%m-%d"),
                "timestamp": int(date.timestamp() * 1000),  # JavaScript timestamp
                "open": round(float(row['Open']), 2),
                "high": round(float(row['High']), 2),
                "low": round(float(row['Low']), 2),
                "close": round(float(row['Close']), 2),
                "volume": int(row['Volume'])
            })
        
        # 计算一些基本统计
        current_price = price_data[-1]['close'] if price_data else 0
        previous_price = price_data[-2]['close'] if len(price_data) > 1 else current_price
        price_change = current_price - previous_price
        price_change_percent = (price_change / previous_price * 100) if previous_price != 0 else 0
        
        # 计算价格范围
        prices = [item['close'] for item in price_data]
        min_price = min(prices) if prices else 0
        max_price = max(prices) if prices else 0
        
        return {
            "success": True,
            "ticker": ticker.upper(),
            "company_name": info.get('longName', ticker.upper()),
            "current_price": current_price,
            "price_change": round(price_change, 2),
            "price_change_percent": round(price_change_percent, 2),
            "currency": info.get('currency', 'USD'),
            "market_cap": info.get('marketCap'),
            "volume": price_data[-1]['volume'] if price_data else 0,
            "min_price": min_price,
            "max_price": max_price,
            "period": period,
            "data_points": len(price_data),
            "price_data": price_data,
            "last_updated": datetime.now().isoformat()
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "ticker": ticker
        }

def get_stock_data_range(ticker: str, start_date: str, end_date: str) -> Dict[str, Any]:
    """
    获取指定日期范围的股票数据
    
    参数:
    - ticker: 股票代号
    - start_date: 开始日期 'YYYY-MM-DD'
    - end_date: 结束日期 'YYYY-MM-DD'
    """
    try:
        stock = yf.Ticker(ticker)
        hist = stock.history(start=start_date, end=end_date)
        
        if hist.empty:
            return {
                "success": False,
                "error": f"No data found for ticker {ticker} in date range {start_date} to {end_date}",
                "ticker": ticker
            }
        
        # 转换数据格式
        price_data = []
        for date, row in hist.iterrows():
            price_data.append({
                "date": date.strftime("%Y-%m-%d"),
                "timestamp": int(date.timestamp() * 1000),
                "open": round(float(row['Open']), 2),
                "high": round(float(row['High']), 2),
                "low": round(float(row['Low']), 2),
                "close": round(float(row['Close']), 2),
                "volume": int(row['Volume'])
            })
        
        return {
            "success": True,
            "ticker": ticker.upper(),
            "start_date": start_date,
            "end_date": end_date,
            "data_points": len(price_data),
            "price_data": price_data,
            "last_updated": datetime.now().isoformat()
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "ticker": ticker
        }

# 预定义的时间范围选项
TIME_PERIODS = {
    "1d": "1 Day",
    "5d": "5 Days", 
    "1mo": "1 Month",
    "3mo": "3 Months",
    "6mo": "6 Months",
    "1y": "1 Year",
    "2y": "2 Years",
    "5y": "5 Years",
    "ytd": "Year to Date",
    "max": "All Time"
}

if __name__ == "__main__":
    # 测试函数
    result = get_stock_data("AAPL", "1y")
    print(f"Success: {result['success']}")
    if result['success']:
        print(f"Company: {result['company_name']}")
        print(f"Current Price: ${result['current_price']}")
        print(f"Change: {result['price_change']} ({result['price_change_percent']:.2f}%)")
        print(f"Data Points: {result['data_points']}")
    else:
        print(f"Error: {result['error']}")
