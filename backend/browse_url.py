#!/usr/bin/env python3
import pprint
import requests
from bs4 import BeautifulSoup
import time
import warnings
import atexit
from selenium.webdriver import Remote, ChromeOptions as Options
from selenium.webdriver.chromium.remote_connection import ChromiumRemoteConnection as Connection
from reka.client import Reka
from dotenv import load_dotenv
import os

load_dotenv()
warnings.filterwarnings("ignore")

# -------------------- Bright Data Proxy Config --------------------
proxy_host = 'brd.superproxy.io'
proxy_port = 33335
BRIGHTDATA_PROXY_USER = os.getenv("BRIGHTDATA_PROXY_USER")
BRIGHTDATA_PROXY_PWD = os.getenv("BRIGHTDATA_PROXY_PWD")
proxy_url = f"http://{BRIGHTDATA_PROXY_USER}:{BRIGHTDATA_PROXY_PWD}@{proxy_host}:{proxy_port}"
proxies = {'http': proxy_url, 'https': proxy_url}

# -------------------- Bright Data API (Web Unlocker) Config ----
BRIGHTDATA_API_KEY = os.getenv("BRIGHTDATA_API_KEY")
BRIGHTDATA_API_URL = "https://api.brightdata.com/request"

# -------------------- Bright Data Browser (Selenium) Config ----
BRIGHTDATA_BROWSER_USER = os.getenv("BRIGHTDATA_BROWSER_USER")
BRIGHTDATA_BROWSER_PWD = os.getenv("BRIGHTDATA_BROWSER_PWD")

# -------------------- Reka Client --------------------
REKA_API_KEY = os.getenv("REKA_API_KEY")
client = Reka(api_key=REKA_API_KEY)


# ============================================================
# === Utilities ==============================================
# ============================================================

def extract_text(html: str) -> str:
    soup = BeautifulSoup(html, "html.parser")
    text = ' '.join([
        p.get_text(separator=" ", strip=True)
        for p in soup.find_all(['p', 'div', 'span', 'h1', 'h2'])
    ])
    return text.strip()


def summarize_with_reka(content: str) -> str:
    """使用 Reka 模型总结网页内容"""
    if not content or len(content.strip()) < 20:
        return "[No readable text found]"
    try:
        response = client.chat.create(
            messages=[
                {"role": "user",
                 "content": "Summarize the following webpage text in 3–5 concise English bullet points:\n\n"
                            + content[:5000]},
                {"role": "assistant", "content": "Sure, here’s a summary."}
            ],
            model="reka-core-20240501",
        )
        return response.responses[0].message.content.strip()
    except Exception as e:
        return f"[Reka Error] {e}"


# ============================================================
# === Proxy Layer ============================================
# ============================================================

def browse_with_proxy(url: str):
    try:
        print(f"[Proxy] Fetching {url}")
        resp = requests.get(url, proxies=proxies, timeout=10, verify=False)
        resp.raise_for_status()

        soup = BeautifulSoup(resp.text, "html.parser")
        title = soup.title.string.strip() if soup.title and soup.title.string else ""
        text = extract_text(resp.text)

        if resp.status_code in (403, 429) or len(text) < 50:
            raise RuntimeError(f"Proxy blocked or content too short (status={resp.status_code}, len={len(text)})")

        summary = summarize_with_reka(text)

        return {
            "success": True,
            "source": "proxy",
            "status_code": resp.status_code,
            "url": url,
            "title": title,
            "description": summary,
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }

    except Exception as e:
        raise RuntimeError(f"Proxy fetch failed: {e}")


# ============================================================
# === Web Unlocker Layer =====================================
# ============================================================

def browse_with_unlocker(url: str, timeout: int = 30):
    if not BRIGHTDATA_API_KEY:
        raise RuntimeError("BRIGHTDATA_API_KEY not set in environment")

    headers = {
        "Authorization": f"Bearer {BRIGHTDATA_API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {"zone": "web_unlocker", "url": url, "format": "raw"}

    try:
        resp = requests.post(BRIGHTDATA_API_URL, json=payload, headers=headers, timeout=timeout)
    except Exception as e:
        raise RuntimeError(f"Unlocker request failed: {e}")

    if resp.status_code >= 400:
        raise RuntimeError(f"Unlocker HTTP {resp.status_code}: {resp.text[:200]}")

    body_text = resp.text or ""
    try:
        js = resp.json()
        if isinstance(js, dict) and js.get("error"):
            raise RuntimeError(f"Unlocker error: {js}")
        body_text = js.get("result") if isinstance(js, dict) and js.get("result") else resp.text
    except ValueError:
        body_text = resp.text

    try:
        soup = BeautifulSoup(body_text, "html.parser")
        title = soup.title.string.strip() if soup.title and soup.title.string else ""
        text = extract_text(body_text)
        if not text or len(text) < 50:
            raise RuntimeError("Unlocker returned too-short content")
        summary = summarize_with_reka(text)
    except Exception as e:
        raise RuntimeError(f"Unlocker parse/summarize failed: {e}")

    return {
        "success": True,
        "source": "web_unlocker",
        "url": url,
        "title": title,
        "description": summary,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "status_code": resp.status_code
    }


# ============================================================
# === Selenium (Persistent) Layer =============================
# ============================================================

_driver = None

def init_selenium_driver():
    global _driver
    if _driver is not None:
        return _driver

    auth = f"{BRIGHTDATA_BROWSER_USER}:{BRIGHTDATA_BROWSER_PWD}"
    server_addr = f"https://{auth}@brd.superproxy.io:9515"
    connection = Connection(server_addr, 'goog', 'chrome')

    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-gpu")
    options.add_argument("--disable-dev-shm-usage")

    print("[Init] Connecting to Bright Data Scraping Browser...")
    _driver = Remote(connection, options=options)
    print("[Init] Connected successfully.")
    return _driver


@atexit.register
def cleanup_selenium_driver():
    global _driver
    if _driver is not None:
        print("[Cleanup] Closing Selenium driver...")
        try:
            _driver.quit()
        except Exception:
            pass
        _driver = None


driver = init_selenium_driver()

def browse_with_selenium(url: str):
    try:
        driver = init_selenium_driver()
        print(f"[Selenium] Navigating to {url} ...")
        driver.get(url)
        html = driver.page_source
        title = driver.title
        text = extract_text(html)
        summary = summarize_with_reka(text)
        return {
            "success": True,
            "source": "selenium",
            "url": url,
            "title": title,
            "description": summary,
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }
    except Exception as e:
        print(f"[Selenium Error] {e}")
        return {
            "success": False,
            "source": "selenium",
            "url": url,
            "title": "",
            "description": f"[Selenium Error] {e}",
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }


# ============================================================
# === Main multi-strategy browser ============================
# ============================================================

def browse_url(url: str):
    """
    Three strategies:
    1) Bright Data Proxy
    2) Bright Data Web Unlocker
    3) Bright Data Scraping Browser (persistent)
    """
    try:
        return browse_with_proxy(url)
    except Exception as e:
        print(f"[Proxy Warning] {e} → trying web_unlocker...")

        try:
            return browse_with_unlocker(url)
        except Exception as e2:
            print(f"[Unlocker Warning] {e2} → switching to Selenium...")
            return browse_with_selenium(url)


# ============================================================
# === Entry Point ============================================
# ============================================================

if __name__ == "__main__":
    # Example targets:
    # target_url = "https://www.reddit.com/r/chanceme/comments/1ogagx5/chance_me_senior_looking_to_get_into_a_cs_or/"
    # target_url = "https://en.wikipedia.org/wiki/Donald_Trump"
    target_url = "https://www.linkedin.com/in/austin-boyu-jiang/"
    result = browse_url(target_url)
    pprint.pprint(result)
