import time
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET
import re
from flask import Flask, jsonify, render_template

app = Flask(__name__)

# In-memory cache for feed data
# Cache structure: {"timestamp": float, "data": list}
feed_cache = {"timestamp": 0, "data": []}
CACHE_DURATION_SECS = 300 # Cache for 5 minutes
FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"
ATOM_NS = {'atom': 'http://www.w3.org/2005/Atom'}

def clean_html(raw_html):
    """Helper to remove HTML tags for plain text summary (useful for Twitter)."""
    # Remove HTML tags
    cleanr = re.compile('<.*?>')
    cleantext = re.sub(cleanr, '', raw_html)
    # Replace multiple spaces/newlines with a single space
    cleantext = re.sub(r'\s+', ' ', cleantext)
    return cleantext.strip()

def parse_xml_feed(xml_data):
    """Parses Atom feed XML data and extracts individual update items."""
    root = ET.fromstring(xml_data)
    parsed_items = []
    
    entries = root.findall('atom:entry', ATOM_NS)
    for index, entry in enumerate(entries):
        date_str = entry.find('atom:title', ATOM_NS).text
        content_el = entry.find('atom:content', ATOM_NS)
        content_html = content_el.text if content_el is not None else ""
        
        # Parse sections inside the content using regex
        # Look for <h3>[Category]</h3> followed by content up to the next <h3> or end of string
        pattern = re.compile(r'<h3>(.*?)</h3>(.*?)(?=<h3>|$)', re.DOTALL)
        matches = pattern.findall(content_html)
        
        if not matches:
            # Fallback if the release note structure is different
            content_text = clean_html(content_html)
            parsed_items.append({
                "id": f"item-{index}-0",
                "date": date_str,
                "category": "Update",
                "content_html": content_html,
                "content_text": content_text
            })
        else:
            for sub_index, (category, body) in enumerate(matches):
                category = category.strip()
                body_html = body.strip()
                content_text = clean_html(body_html)
                
                parsed_items.append({
                    "id": f"item-{index}-{sub_index}",
                    "date": date_str,
                    "category": category,
                    "content_html": body_html,
                    "content_text": content_text
                })
                
    return parsed_items

def get_release_notes(force_refresh=False):
    """Fetches and parses the release notes feed, utilizing in-memory cache."""
    now = time.time()
    
    if not force_refresh and feed_cache["data"] and (now - feed_cache["timestamp"]) < CACHE_DURATION_SECS:
        return feed_cache["data"], "cache"
        
    try:
        req = urllib.request.Request(
            FEED_URL, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
        )
        with urllib.request.urlopen(req, timeout=8) as response:
            xml_data = response.read()
            
        releases = parse_xml_feed(xml_data)
        
        # Update cache
        feed_cache["data"] = releases
        feed_cache["timestamp"] = now
        return releases, "live"
        
    except urllib.error.URLError as e:
        print(f"URL Error fetching feed: {e}")
        # If fetch fails but we have cached data, return the cache as fallback
        if feed_cache["data"]:
            return feed_cache["data"], "cache_fallback"
        raise e
    except Exception as e:
        print(f"Error parsing feed: {e}")
        if feed_cache["data"]:
            return feed_cache["data"], "cache_fallback"
        raise e

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def api_releases():
    try:
        releases, source = get_release_notes(force_refresh=False)
        return jsonify({
            "status": "success",
            "source": source,
            "count": len(releases),
            "data": releases
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

@app.route('/api/releases/refresh', methods=['POST'])
def api_releases_refresh():
    try:
        releases, source = get_release_notes(force_refresh=True)
        return jsonify({
            "status": "success",
            "source": source,
            "count": len(releases),
            "data": releases
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
