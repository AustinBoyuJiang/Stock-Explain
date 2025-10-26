#!/usr/bin/env python3
"""
测试流式 API 的示例脚本
"""
import requests
import json

def test_normal_search():
    """测试普通搜索接口"""
    print("=== 测试普通搜索接口 ===")
    
    response = requests.post(
        "http://localhost:8000/search",
        json={
            "prompt": "Who is Austin Jiang",
            "max_steps": 3,
            "stream": False
        }
    )
    
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")

def test_stream_search():
    """测试流式搜索接口"""
    print("\n=== 测试流式搜索接口 ===")
    
    response = requests.post(
        "http://localhost:8000/search",
        json={
            "prompt": "Who is Austin Jiang",
            "max_steps": 3,
            "stream": True
        },
        stream=True
    )
    
    print(f"状态码: {response.status_code}")
    print("流式响应:")
    
    for line in response.iter_lines():
        if line:
            line_str = line.decode('utf-8')
            if line_str.startswith('data: '):
                try:
                    data = json.loads(line_str[6:])  # 去掉 'data: ' 前缀
                    print(f"[{data['type']}] {json.dumps(data, ensure_ascii=False, indent=2)}")
                except json.JSONDecodeError:
                    print(f"无法解析的数据: {line_str}")

if __name__ == "__main__":
    print("请确保 API 服务器正在运行 (python api.py)")
    print("测试开始...\n")
    
    try:
        # 测试普通接口
        test_normal_search()
        
        # 测试流式接口
        test_stream_search()
        
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到 API 服务器，请确保服务器正在运行")
    except Exception as e:
        print(f"❌ 测试过程中发生错误: {e}")