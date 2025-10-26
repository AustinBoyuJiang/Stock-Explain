from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import json
import asyncio
from concurrent.futures import ThreadPoolExecutor
import agent_search
import stock_data

app = FastAPI(title="Agent Search API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SearchRequest(BaseModel):
    prompt: str
    max_steps: Optional[int] = 8
    stream: Optional[bool] = False

class SearchResponse(BaseModel):
    success: bool
    result: Optional[str] = None
    error: Optional[str] = None

class StreamMessage(BaseModel):
    type: str
    timestamp: str
    step: Optional[int] = None
    action: Optional[str] = None
    is_final: Optional[bool] = None
    payload: Optional[Dict[str, Any]] = None
    preview: Optional[Dict[str, Any]] = None
    content: Optional[str] = None
    error: Optional[str] = None
    message: Optional[str] = None
    feedback: Optional[str] = None
    prompt: Optional[str] = None
    max_steps: Optional[int] = None
    raw_response: Optional[str] = None

class StockDataRequest(BaseModel):
    ticker: str
    period: Optional[str] = "1y"  # 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, ytd, max

class StockDataRangeRequest(BaseModel):
    ticker: str
    start_date: str  # YYYY-MM-DD
    end_date: str    # YYYY-MM-DD

@app.get("/")
async def root():
    return {"message": "Agent Search API is running"}

@app.post("/search")
async def search(request: SearchRequest):
    """
    执行智能搜索查询
    
    - **prompt**: 搜索查询内容
    - **max_steps**: 最大搜索步数 (默认: 8)
    - **stream**: 是否启用流式响应 (默认: false)
    """
    if request.stream:
        return StreamingResponse(
            stream_search(request.prompt, request.max_steps),
            media_type="text/plain"
        )
    else:
        try:
            result = agent_search.agent_search(request.prompt, request.max_steps)
            
            if result is None:
                return SearchResponse(
                    success=False,
                    error="搜索未能在指定步数内完成"
                )
            
            return SearchResponse(
                success=True,
                result=result
            )
            
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"搜索过程中发生错误: {str(e)}"
            )

async def stream_search(prompt: str, max_steps: int):
    """流式搜索响应生成器"""
    messages = []
    
    def message_callback(message):
        messages.append(message)
    
    # 在线程池中运行搜索
    loop = asyncio.get_event_loop()
    with ThreadPoolExecutor() as executor:
        # 启动搜索任务
        search_task = loop.run_in_executor(
            executor, 
            agent_search.agent_search, 
            prompt, 
            max_steps, 
            message_callback
        )
        
        # 持续发送消息
        last_sent = 0
        while not search_task.done():
            # 发送新消息
            while last_sent < len(messages):
                message = messages[last_sent]
                yield f"data: {json.dumps(message, ensure_ascii=False)}\n\n"
                last_sent += 1
            
            await asyncio.sleep(0.1)  # 短暂等待
        
        # 发送剩余消息
        while last_sent < len(messages):
            message = messages[last_sent]
            yield f"data: {json.dumps(message, ensure_ascii=False)}\n\n"
            last_sent += 1
        
        # 等待搜索完成并获取结果
        try:
            result = await search_task
            # 发送完成消息
            if result:
                final_message = {
                    "type": "complete",
                    "timestamp": agent_search._now_iso(),
                    "success": True,
                    "final_result": result
                }
            else:
                final_message = {
                    "type": "complete",
                    "timestamp": agent_search._now_iso(),
                    "success": False,
                    "error": "搜索未能完成"
                }
            yield f"data: {json.dumps(final_message, ensure_ascii=False)}\n\n"
        except Exception as e:
            error_message = {
                "type": "complete",
                "timestamp": agent_search._now_iso(),
                "success": False,
                "error": str(e)
            }
            yield f"data: {json.dumps(error_message, ensure_ascii=False)}\n\n"

@app.post("/stock-data")
async def get_stock_data(request: StockDataRequest):
    """
    获取股票历史数据
    
    - **ticker**: 股票代码 (如 AAPL, NVDA, TSLA)
    - **period**: 时间范围 (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, ytd, max)
    """
    try:
        result = stock_data.get_stock_data(request.ticker, request.period)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch stock data: {str(e)}"
        )

@app.post("/stock-data-range")
async def get_stock_data_range(request: StockDataRangeRequest):
    """
    获取指定日期范围的股票数据
    
    - **ticker**: 股票代码
    - **start_date**: 开始日期 (YYYY-MM-DD)
    - **end_date**: 结束日期 (YYYY-MM-DD)
    """
    try:
        result = stock_data.get_stock_data_range(
            request.ticker, 
            request.start_date, 
            request.end_date
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch stock data: {str(e)}"
        )

@app.get("/time-periods")
async def get_time_periods():
    """获取可用的时间范围选项"""
    return stock_data.TIME_PERIODS

@app.get("/health")
async def health_check():
    """健康检查接口"""
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
