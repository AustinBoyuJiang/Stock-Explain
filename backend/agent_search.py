from reka.client import Reka
from dotenv import load_dotenv
import os, json, time, re, ast
import serp_search
import browse_url

load_dotenv()
client = Reka(api_key=os.getenv("REKA_API_KEY"))

def _now_iso():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def _safe_json_parse(text: str):
    raw = text.strip()

    m = re.search(r"```(?:json)?\s*(.*?)\s*```", raw, flags=re.S)
    if m:
        raw = m.group(1).strip()

    raw = re.sub(r"[\u0000-\u001F\u007F\u2028\u2029\uFEFF]", "", raw).strip()

    objs = []
    buf = ""
    brace = 0
    for ch in raw:
        if ch == "{":
            brace += 1
        if brace:
            buf += ch
        if ch == "}":
            brace -= 1
            if brace == 0 and buf:
                try:
                    objs.append(json.loads(buf))
                except Exception:
                    try:
                        objs.append(ast.literal_eval(buf))
                    except Exception:
                        pass
                buf = ""

    if len(objs) == 1:
        return objs[0]
    elif len(objs) > 1:
        return objs
    else:
        return None


def agent_search(prompt: str, max_steps: int = 8, message_callback=None):
    def send_message(msg_type, **kwargs):
        message = {
            "type": msg_type,
            "timestamp": _now_iso(),
            **kwargs
        }
        if message_callback:
            message_callback(message)
        else:
            print(json.dumps(message, ensure_ascii=False))
    
    system_prompt = (
        "You are a persistent web reasoning agent with two tools:\n"
        "- serp_search(query: str): search the web for relevant results\n"
        "- browse_url(url: str): fetch readable content from a webpage\n\n"
        "=== Behavior Rules ===\n"
        "1. Start by calling serp_search to get an overview.\n"
        "2. Pick 1–3 promising links to browse_url.\n"
        "3. If a page seems empty, dynamic, or irrelevant, skip it and try another link.\n"
        "4. If all links seem unhelpful, slightly rephrase your search query and call serp_search again.\n"
        "5. Stop when you have enough consistent evidence to confidently answer.\n\n"
        "Always respond ONLY with one or multiple raw JSON objects like:\n"
        '{"action":"serp_search","args":{"query":"new query"},"final":false}\n'
        '{"action":"browse_url","args":{"url":"https://example.com"},"final":false}\n'
        '{"action":"final_answer","content":"...summary...","final":true}\n\n'
        "Do NOT write markdown or text — only raw JSON."
    )

    messages = [{"role": "user", "content": f"{system_prompt}\n\nUser question: {prompt}"}]

    send_message("init", prompt=prompt, max_steps=max_steps)

    for step in range(1, max_steps + 1):
        response = client.chat.create(model="reka-flash", messages=messages)
        msg = response.responses[0].message.content.strip()

        actions = _safe_json_parse(msg)
        if not actions:
            send_message("error", 
                        step=step, 
                        error="Invalid JSON response", 
                        raw_response=msg)
            send_message("log", 
                        step=step, 
                        message="Invalid JSON, retrying...")
            messages.append({"role": "assistant", "content": msg})
            messages.append({"role": "user", "content": "Please output valid JSON strictly as instructed."})
            continue

        if isinstance(actions, dict):
            actions = [actions]

        for act in actions:
            action = act.get("action")
            is_final = act.get("final", False)

            send_message("step_update",
                        step=step,
                        action=action,
                        is_final=is_final,
                        payload=act.get("args", {}))

            if action == "final_answer" and is_final:
                send_message("final_answer",
                            step=step,
                            content=act.get("content", ""),
                            payload=act)
                return act.get("content", "")

            if action == "serp_search":
                out = serp_search.serp_search(act["args"]["query"])
            elif action == "browse_url":
                out = browse_url.browse_url(act["args"]["url"])
            else:
                out = {"error": f"Unknown action {action}"}

            if isinstance(out, list):
                preview_titles = ", ".join(i.get("title", "") for i in out[:3])
                preview_text = f"Search returned {len(out)} results. Titles: {preview_titles}."
                send_message("tool_result",
                            step=step,
                            action=action,
                            preview={"text": preview_text, "data": out[:5]})  # 只发送前5个结果
            elif isinstance(out, dict):
                preview_text = out.get("description", "")[:200] + "..." if len(out.get("description", "")) > 200 else out.get("description", "")
                send_message("tool_result",
                            step=step,
                            action=action,
                            preview={
                                "text": preview_text,
                                "data": {
                                    "title": out.get("title", ""),
                                    "url": out.get("url", ""),
                                    "success": out.get("success", False),
                                    "source": out.get("source", "")
                                }
                            })

            if isinstance(out, dict):
                desc = out.get("description", "").lower()
                if not out.get("success") or "loading" in desc or len(desc) < 60:
                    feedback = "The page appears empty, dynamic, or irrelevant — please try another site or modify your query."
                else:
                    feedback = f"Page content looks valid. Title: {out.get('title', '')}"
            elif isinstance(out, list):
                preview_titles = ", ".join(i.get("title", "") for i in out[:3])
                feedback = f"Search returned {len(out)} results. Titles: {preview_titles}."
            else:
                feedback = "Unexpected result format — please proceed carefully."

            send_message("feedback",
                        step=step,
                        action=action,
                        feedback=feedback)

            messages.append({"role": "assistant", "content": json.dumps(act)})
            messages.append({
                "role": "user",
                "content": f"Result:\n{json.dumps(out, ensure_ascii=False)}\nFeedback: {feedback}"
            })

    send_message("error", 
                step=max_steps, 
                error="Max steps reached without final answer")
    return None


if __name__ == "__main__":
    answer = agent_search("Who is Austin Jiang")
    print("\n=== Final Answer ===")
    print(answer)
