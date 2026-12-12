#!/usr/bin/env python3
"""
AI AUTONO — Zernio Facebook Auto-Sync Script
--------------------------------------------
Fetches recent posts (articles) and videos/reels from the connected
"Ai Autono" Facebook Page via Zernio API v2, downloads cover images
locally into `uploads/` (so Facebook CDN URLs never expire), and
merges new items into `resources-data.js` without removing existing
articles or videos.

Environment variables:
  ZERNIO_API_KEY     (required) Your Zernio API key (Read-only is enough)
  ZERNIO_ACCOUNT_ID  (optional) Explicit Facebook account ID; auto-detected
                                by matching "Ai Autono" if omitted.

Usage:
  python scripts/sync-zernio.py
  python scripts/sync-zernio.py --dry-run
"""

import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "resources-data.js"
UPLOADS_DIR = ROOT / "uploads"
API_BASE = "https://api.zernio.com/v2"
USER_AGENT = "AI-Autono-Website-Sync/1.0"


def api_request(path: str, api_key: str, method: str = "GET", body=None):
    url = path if path.startswith("http") else f"{API_BASE}{path}"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Accept": "application/json",
        "User-Agent": USER_AGENT,
    }
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read().decode("utf-8")
        return json.loads(raw) if raw.strip() else {}


def load_existing_data():
    text = DATA_FILE.read_text(encoding="utf-8")
    m_art = re.search(r"const\s+RESOURCES_ARTICLES\s*=\s*(\[.*?\]);", text, re.S)
    m_vid = re.search(r"const\s+RESOURCES_VIDEOS\s*=\s*(\[.*?\]);", text, re.S)
    if not m_art or not m_vid:
        raise RuntimeError("Could not parse RESOURCES_ARTICLES / RESOURCES_VIDEOS from resources-data.js")
    return json.loads(m_art.group(1)), json.loads(m_vid.group(1))


def save_data(articles, videos):
    out = (
        "// Auto-synced from AI Autono Facebook Page via Zernio API + migrated resources\n"
        f"const RESOURCES_ARTICLES = {json.dumps(articles, ensure_ascii=False, indent=2)};\n\n"
        f"const RESOURCES_VIDEOS = {json.dumps(videos, ensure_ascii=False, indent=2)};\n"
    )
    DATA_FILE.write_text(out, encoding="utf-8")


def find_facebook_account_id(api_key: str) -> str:
    explicit = os.environ.get("ZERNIO_ACCOUNT_ID", "").strip()
    if explicit:
        return explicit

    resp = api_request("/accounts?platform=facebook&limit=50", api_key)
    accounts = resp.get("accounts") or resp.get("data") or resp.get("items") or []
    if not isinstance(accounts, list):
        accounts = []

    for acc in accounts:
        label = " ".join(
            str(acc.get(k) or "")
            for k in ("displayName", "name", "username", "pageName", "title")
        ).lower()
        if "autono" in label:
            acc_id = acc.get("id") or acc.get("_id") or acc.get("accountId")
            if acc_id:
                print(f"[sync] Auto-detected Facebook account: {label.strip()} ({acc_id})")
                return str(acc_id)

    raise RuntimeError(
        "Could not auto-detect 'Ai Autono' Facebook account in Zernio. "
        "Please set ZERNIO_ACCOUNT_ID explicitly."
    )


def trigger_external_sync(account_id: str, api_key: str):
    """Best-effort trigger for immediate external sync (skipped gracefully on Read-only keys)."""
    try:
        key = hashlib.sha256(f"{account_id}-{datetime.utcnow().strftime('%Y%m%d%H')}".encode()).hexdigest()[:24]
        req = urllib.request.Request(
            f"{API_BASE}/accounts/{urllib.parse.quote(account_id)}/external-posts/syncs",
            data=b"{}",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "Idempotency-Key": key,
                "User-Agent": USER_AGENT,
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            print(f"[sync] Triggered external sync (HTTP {resp.status})")
    except urllib.error.HTTPError as e:
        if e.code in (401, 403, 405):
            print(f"[sync] Skipping manual sync trigger (HTTP {e.code}, read-only key — using Zernio background sync)")
        else:
            print(f"[sync] Note: manual sync trigger returned HTTP {e.code}; continuing with cached posts")
    except Exception as e:
        print(f"[sync] Note: manual sync trigger skipped ({e})")


def fetch_zernio_posts(account_id: str, api_key: str):
    posts = []
    seen = set()

    endpoints = [
        f"/accounts/{urllib.parse.quote(account_id)}/external-posts?limit=50",
        f"/posts?accountId={urllib.parse.quote(account_id)}&status=published&limit=50",
    ]
    for ep in endpoints:
        try:
            resp = api_request(ep, api_key)
        except urllib.error.HTTPError as e:
            print(f"[sync] Warning: GET {ep} returned HTTP {e.code}")
            continue
        except Exception as e:
            print(f"[sync] Warning: GET {ep} failed: {e}")
            continue

        batch = (
            resp.get("posts")
            or resp.get("externalPosts")
            or resp.get("data")
            or resp.get("items")
            or []
        )
        if not isinstance(batch, list):
            continue
        for item in batch:
            pid = str(item.get("id") or item.get("_id") or item.get("platformPostId") or item.get("url") or "")
            if pid and pid in seen:
                continue
            if pid:
                seen.add(pid)
            posts.append(item)

    print(f"[sync] Retrieved {len(posts)} total posts from Zernio")
    return posts


def extract_date(post) -> str:
    raw = (
        post.get("publishedAt")
        or post.get("published_at")
        or post.get("createdAt")
        or post.get("scheduledFor")
        or ""
    )
    if isinstance(raw, str) and len(raw) >= 10:
        return raw[:10]
    return datetime.utcnow().strftime("%Y-%m-%d")


def extract_title(text: str) -> str:
    for line in (text or "").splitlines():
        clean = re.sub(r"\s+", " ", line).strip()
        if len(clean) >= 6:
            return clean[:120] + ("…" if len(clean) > 120 else "")
    clean = re.sub(r"\s+", " ", (text or "")).strip()
    return (clean[:100] + "…") if len(clean) > 100 else (clean or "AI Autono Update")


def infer_category(text: str, is_video: bool) -> str:
    low = (text or "").lower()
    if any(k in low for k in ("automation", "workflow", "erp", "hrm", "crm", "auto")):
        return "Automation"
    if any(k in low for k in ("ai ", "ai-", "chatgpt", "agent", "bot", "llm")):
        return "AI"
    if any(k in low for k in ("owner", "ceo", "sme", "system", "scale", "growth", "sop", "လုပ်ငန်း")):
        return "Growth"
    return "Updates" if is_video else "Growth"


def is_video_post(post) -> bool:
    mtype = str(post.get("mediaType") or post.get("type") or "").lower()
    if mtype in ("video", "reel", "reels"):
        return True
    url = str(post.get("url") or post.get("platformPostUrl") or post.get("permalink") or "").lower()
    if "/reel/" in url or "/videos/" in url or "fb.watch" in url:
        return True
    for item in post.get("mediaItems") or post.get("media") or []:
        if str(item.get("type") or "").lower() in ("video", "reel"):
            return True
    return False


def pick_image_url(post) -> str:
    for item in post.get("mediaItems") or post.get("media") or []:
        if str(item.get("type") or "").lower() == "image" and item.get("url"):
            if item.get("mediaStatus", "available") == "available":
                return str(item["url"])
    for k in ("thumbnailUrl", "thumbnail", "imageUrl", "image"):
        if post.get(k):
            return str(post[k])
    return ""


def download_image(url: str, dry_run: bool = False) -> str:
    if not url or not url.startswith(("http://", "https://")):
        return ""
    h = hashlib.sha1(url.encode("utf-8")).hexdigest()[:16]
    rel = f"/uploads/fb_{h}.jpg"
    dest = UPLOADS_DIR / f"fb_{h}.jpg"
    if dest.exists() and dest.stat().st_size > 1024:
        return rel
    if dry_run:
        return rel
    try:
        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            ct = (resp.headers.get("Content-Type") or "").lower()
            data = resp.read()
            if len(data) < 1024 or ("image" not in ct and not ct.startswith("application/octet-stream")):
                return ""
            ext = ".png" if "png" in ct else (".webp" if "webp" in ct else ".jpg")
            dest = UPLOADS_DIR / f"fb_{h}{ext}"
            rel = f"/uploads/fb_{h}{ext}"
            dest.write_bytes(data)
            return rel
    except Exception as e:
        print(f"[sync] Could not download image {url[:60]}...: {e}")
        return ""


def normalize_url(u: str) -> str:
    return (u or "").strip().rstrip("/").lower()


def main():
    dry_run = "--dry-run" in sys.argv
    api_key = os.environ.get("ZERNIO_API_KEY", "").strip()
    if not api_key:
        print("Error: ZERNIO_API_KEY environment variable is required.", file=sys.stderr)
        sys.exit(1)

    articles, videos = load_existing_data()
    account_id = find_facebook_account_id(api_key)
    trigger_external_sync(account_id, api_key)
    zernio_posts = fetch_zernio_posts(account_id, api_key)

    existing_art_ids = {str(a.get("source_id")) for a in articles if a.get("source_id")}
    existing_art_keys = {(a.get("title", "").strip().lower(), a.get("published_at", "")) for a in articles}
    existing_vid_ids = {str(v.get("source_id")) for v in videos if v.get("source_id")}
    existing_vid_urls = {normalize_url(v.get("embed_url", "")) for v in videos if v.get("embed_url")}
    existing_vid_keys = {(v.get("title", "").strip().lower(), v.get("published_at", "")) for v in videos}

    next_art_id = max([int(a.get("id", 0)) for a in articles] or [0]) + 1
    next_vid_id = max([int(v.get("id", 0)) for v in videos] or [0]) + 1

    added_articles = 0
    added_videos = 0

    for post in zernio_posts:
        source_id = str(post.get("id") or post.get("_id") or post.get("platformPostId") or "")
        body = (post.get("content") or post.get("text") or post.get("message") or "").strip()
        post_url = str(post.get("url") or post.get("platformPostUrl") or post.get("permalink") or "").strip()
        published_at = extract_date(post)
        title = extract_title(body)

        if is_video_post(post):
            if not post_url:
                continue
            norm_u = normalize_url(post_url)
            if (source_id and source_id in existing_vid_ids) or norm_u in existing_vid_urls or (title.lower(), published_at) in existing_vid_keys:
                continue
            thumb = download_image(pick_image_url(post), dry_run=dry_run)
            videos.insert(0, {
                "id": next_vid_id,
                "category": infer_category(body, is_video=True),
                "title": title,
                "embed_url": post_url,
                "thumbnail": thumb,
                "duration": "",
                "published_at": published_at,
                "source_id": source_id,
            })
            next_vid_id += 1
            added_videos += 1
            if source_id:
                existing_vid_ids.add(source_id)
            existing_vid_urls.add(norm_u)
            existing_vid_keys.add((title.lower(), published_at))
        else:
            if len(body) < 40:
                continue
            if (source_id and source_id in existing_art_ids) or (title.lower(), published_at) in existing_art_keys:
                continue
            img_local = download_image(pick_image_url(post), dry_run=dry_run)
            if not img_local:
                # Only publish synced articles that have a saved local cover image
                continue
            articles.insert(0, {
                "id": next_art_id,
                "category": infer_category(body, is_video=False),
                "title": title,
                "excerpt": "",
                "body": body,
                "image": img_local,
                "published_at": published_at,
                "read_time": "",
                "source_id": source_id,
            })
            next_art_id += 1
            added_articles += 1
            if source_id:
                existing_art_ids.add(source_id)
            existing_art_keys.add((title.lower(), published_at))

    # Keep newest-first ordering
    articles.sort(key=lambda x: (x.get("published_at", ""), int(x.get("id", 0))), reverse=True)
    videos.sort(key=lambda x: (x.get("published_at", ""), int(x.get("id", 0))), reverse=True)

    print(f"[sync] New articles: {added_articles} (total {len(articles)}) | New videos: {added_videos} (total {len(videos)})")

    if dry_run:
        print("[sync] Dry run complete — no files written.")
        return

    if added_articles > 0 or added_videos > 0:
        save_data(articles, videos)
        print(f"[sync] Updated {DATA_FILE.name}")
    else:
        print("[sync] Already up to date — no changes written.")


if __name__ == "__main__":
    main()
