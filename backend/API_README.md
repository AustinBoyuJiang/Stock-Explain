# Agent Search API

This is an intelligent search API based on FastAPI that wraps the agent_search functionality from agent_search.py.

## Installation

```bash
pip install -r requirements.txt
```

## Starting the Service

```bash
python api.py
```

Or using uvicorn:

```bash
uvicorn api:app --host 0.0.0.0 --port 8000 --reload
```

## API Endpoints

### 1. Root Path
- **GET** `/`
- Returns API status information

### 2. Search Endpoint
- **POST** `/search`
- Request body:
  ```json
  {
    "prompt": "Search query content",
    "max_steps": 8,
    "stream": false
  }
  ```

#### Standard Response (stream: false)
```json
{
  "success": true,
  "result": "Search result content",
  "error": null
}
```

#### Streaming Response (stream: true)
Returns real-time message stream in Server-Sent Events (SSE) format:

```
data: {"type": "init", "timestamp": "2025-10-25T23:05:12Z", "prompt": "Who is Austin Jiang", "max_steps": 8}

data: {"type": "step_update", "timestamp": "2025-10-25T23:05:13Z", "step": 1, "action": "serp_search", "is_final": false, "payload": {"query": "Who is Austin Jiang"}}

data: {"type": "tool_result", "timestamp": "2025-10-25T23:05:15Z", "step": 1, "action": "serp_search", "preview": {"text": "Search returned 10 results. Example titles: ...", "data": [{"title": "...", "link": "..."}]}}

data: {"type": "final_answer", "timestamp": "2025-10-25T23:05:20Z", "step": 3, "content": "Austin Jiang is..."}

data: {"type": "complete", "timestamp": "2025-10-25T23:05:20Z", "success": true, "final_result": "Austin Jiang is..."}
```

#### Message Types
- `init`: Initialize agent with prompt
- `step_update`: Each step's model-returned action
- `tool_result`: Tool function execution results (SERP or page content)
- `feedback`: Constructed feedback sent back to model
- `final_answer`: Model's final conclusion
- `error`: JSON parsing or API exceptions
- `log`: Any log output
- `complete`: Search completion flag

### 3. Health Check
- **GET** `/health`
- Returns service health status

## Usage Examples

### curl Examples

#### Standard Search
```bash
curl -X POST "http://localhost:8000/search" \
     -H "Content-Type: application/json" \
     -d '{"prompt": "Who is Austin Jiang", "max_steps": 8, "stream": false}'
```

#### Streaming Search
```bash
curl -X POST "http://localhost:8000/search" \
     -H "Content-Type: application/json" \
     -d '{"prompt": "Who is Austin Jiang", "max_steps": 8, "stream": true}'
```

### Python Examples

#### Standard Search
```python
import requests

response = requests.post(
    "http://localhost:8000/search",
    json={
        "prompt": "Who is Austin Jiang",
        "max_steps": 8,
        "stream": false
    }
)

result = response.json()
print(result)
```

#### Streaming Search
```python
import requests
import json

response = requests.post(
    "http://localhost:8000/search",
    json={
        "prompt": "Who is Austin Jiang",
        "max_steps": 8,
        "stream": True
    },
    stream=True
)

for line in response.iter_lines():
    if line:
        line_str = line.decode('utf-8')
        if line_str.startswith('data: '):
            data = json.loads(line_str[6:])
            print(f"[{data['type']}] {data}")
```

### Test Script
Run `python test_stream.py` to test both interface modes.

## Auto-generated Documentation

After starting the service, you can access the auto-generated API documentation at:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Notes

1. Ensure the `.env` file contains the correct `REKA_API_KEY`
2. Search functionality depends on serp_search and browse_url modules
3. Default port is 8000, can be changed by modifying the configuration in `api.py`