import requests
import json
import html
from bs4 import BeautifulSoup
from dotenv import load_dotenv
import os
import pprint


def serp_search(query: str):
    load_dotenv()
    BRIGHTDATA_API_KEY = os.getenv("BRIGHTDATA_API_KEY")

    api_url = "https://api.brightdata.com/request"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {BRIGHTDATA_API_KEY}",
    }

    payload = {
        "zone": "serp",
        "url": f"https://www.google.com/search?q={query.replace(' ', '+')}",
        "format": "raw"
    }

    resp = requests.post(api_url, headers=headers, data=json.dumps(payload))
    decoded_html = html.unescape(resp.text)
    soup = BeautifulSoup(decoded_html, "html.parser")

    blocks = soup.select("div.g") or soup.select("div.tF2Cxc")
    results = []

    for block in blocks:
        title_tag = block.select_one("div.yuRUbf a h3")
        link_tag = block.select_one("div.yuRUbf a")
        desc_tag = (
            block.select_one(".VwiC3b") or
            block.select_one(".IsZvec") or
            block.select_one(".aCOpRe") or
            block.select_one(".kb0PBd") or
            block.select_one("span[style='-webkit-line-clamp:2']")
        )

        if title_tag and link_tag:
            title = title_tag.get_text(strip=True)
            link = link_tag["href"]
            desc = desc_tag.get_text(" ", strip=True) if desc_tag else "(No description)"
            results.append({
                "title": title,
                "link": link,
                "description": desc
            })

    return results


if __name__ == "__main__":
    query = "which school did trump go to"
    result = serp_search(query)
    pprint.pprint(result)
