#!/usr/bin/env python3
"""
AI AUTONO — Zernio Facebook Auto-Sync Script
--------------------------------------------
Fetches recent posts (articles) and videos/reels from the connected
"Ai Autono" Facebook Page via Zernio API v2, polls the async sync job
until complete, downloads cover images locally into `uploads/` (so
Facebook CDN URLs never expire), and merges new items into
`resources-data.js` without removing existing articles or videos.

Environment variables:
  ZERNIO_API_KEY     (required) Your Zernio API key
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
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "resources-data.js"
UPLOADS_DIR = ROOT / "uploads"
API_BASE = "https://api.zernio.com/v2"
USER_AGENT = "AI-Autono-Website-Sync/1.1"


def api_request(path: str, api_key: str, method: str = "GET", body=None, extra_headers=None):
    if path.startswith("http"):
        url = path
    elif path.startswith("/v2/"):
        url = f"https://api.zernio.com{path}"
    else:
        url = f"{API_BASE}{path}"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Accept": "application/json",
        "User-Agent": USER_AGENT,
    }
    if extra_headers:
        headers.update(extra_headers)
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read().decode("utf-8")
        parsed = json.loads(raw) if raw.strip() else {}
        return resp.status, dict(resp.headers), parsed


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


def extract_list(resp):
    if isinstance(resp, list):
        return resp
    if isinstance(resp, dict):
        for k in ("externalPosts", "posts", "items", "data", "results", "records"):
            v = resp.get(k)
            if isinstance(v, list):
                return v
    return []


def find_facebook_account_ids(api_key: str):
    explicit = os.environ.get("ZERNIO_ACCOUNT_ID", "").strip()
    if explicit:
        return [explicit]

    _, _, resp = api_request("/accounts?platform=facebook&limit=50", api_key)
    accounts = resp.get("accounts") or extract_list(resp)

    matches = []
    for acc in accounts:
        label = " ".join(
            str(acc.get(k) or "")
            for k in ("displayName", "name", "username", "pageName", "title")
        ).lower()
        if "autono" in label:
            acc_id = acc.get("id") or acc.get("_id") or acc.get("accountId")
            created = str(acc.get("createdAt") or acc.get("connectedAt") or "")
            if acc_id:
                matches.append((created, str(acc_id), label.strip()))

    if not matches:
        raise RuntimeError(
            "Could not auto-detect 'Ai Autono' Facebook account in Zernio. "
            "Please set ZERNIO_ACCOUNT_ID explicitly."
        )

    # Prefer the most recently connected Ai Autono account first
    matches.sort(key=lambda x: (x[0], x[1]), reverse=True)
    for _, acc_id, label in matches:
        print(f"[sync] Found Facebook account: {label} ({acc_id})")
    return [m[1] for m in matches]


def trigger_and_wait_external_sync(account_id: str, api_key: str):
    """Trigger immediate Facebook external-post sync and poll the 202 job until completion."""
    now_tag = datetime.now(timezone.utc).strftime("%Y%m%d%H%M")
    idem_key = hashlib.sha256(f"{account_id}-{now_tag}".encode()).hexdigest()[:24]
    try:
        status, headers, payload = api_request(
            f"/accounts/{urllib.parse.quote(account_id)}/external-posts/syncs",
            api_key,
            method="POST",
            body={},
            extra_headers={"Idempotency-Key": idem_key},
        )
        print(f"[sync] Triggered external sync (HTTP {status})")
    except urllib.error.HTTPError as e:
        if e.code in (401, 403, 405):
            print(f"[sync] Skipping manual sync trigger (HTTP {e.code}, read-only key)")
        else:
            print(f"[sync] Note: manual sync trigger returned HTTP {e.code}; continuing")
        return
    except Exception as e:
        print(f"[sync] Note: manual sync trigger skipped ({e})")
        return

    job_obj = payload.get("job") if isinstance(payload, dict) and isinstance(payload.get("job"), dict) else payload
    job_id = job_obj.get("id") if isinstance(job_obj, dict) else None
    location = headers.get("Location") or headers.get("location")
    poll_path = location or (f"/jobs/{urllib.parse.quote(str(job_id))}" if job_id else None)

    if not poll_path:
        print("[sync] Waiting 8s for background sync...")
        time.sleep(8)
        return

    print(f"[sync] Polling sync job: {poll_path}")
    for attempt in range(20):
        time.sleep(2.5)
        try:
            _, _, jresp = api_request(poll_path, api_key)
            j = jresp.get("job") if isinstance(jresp, dict) and isinstance(jresp.get("job"), dict) else jresp
            jstatus = str(j.get("status") or "").lower()
            if jstatus in ("succeeded", "completed", "done"):
                print(f"[sync] Sync job finished ({jstatus}): {json.dumps(j.get('result') or {}, ensure_ascii=False)[:200]}")
                return
            if jstatus in ("failed", "error", "cancelled"):
                print(f"[sync] Sync job ended with status={jstatus}: {json.dumps(j.get('errors') or j, ensure_ascii=False)[:240]}")
                return
        except Exception as e:
            print(f"[sync] Poll attempt {attempt + 1} note: {e}")
    print("[sync] Poll timeout reached — proceeding to fetch synced posts")


def fetch_zernio_posts(account_id: str, api_key: str):
    posts = []
    seen = set()

    # 1. External posts (native Facebook Page posts & videos/reels, up to 2 pages = 200 items)
    cursor = None
    for page_num in range(2):
        ep_ext = f"/accounts/{urllib.parse.quote(account_id)}/external-posts?limit=100"
        if cursor:
            ep_ext += f"&cursor={urllib.parse.quote(str(cursor))}"
        try:
            _, _, resp = api_request(ep_ext, api_key)
            batch = extract_list(resp)
            top_keys = list(resp.keys()) if isinstance(resp, dict) else [type(resp).__name__]
            print(f"[sync] GET external-posts (page {page_num + 1}) -> {len(batch)} items (keys={top_keys})")
            if page_num == 0 and batch and isinstance(batch[0], dict):
                print(f"[sync] Sample external-post keys: {list(batch[0].keys())}")
            for item in batch:
                pid = str(item.get("id") or item.get("_id") or item.get("platformPostId") or item.get("url") or "")
                if pid and pid in seen:
                    continue
                if pid:
                    seen.add(pid)
                posts.append(item)
            pag = resp.get("pagination") if isinstance(resp, dict) else None
            cursor = (pag or {}).get("nextCursor") if isinstance(pag, dict) else None
            if not cursor or not batch:
                break
        except urllib.error.HTTPError as e:
            print(f"[sync] Warning: GET {ep_ext} returned HTTP {e.code}")
            break
        except Exception as e:
            print(f"[sync] Warning: GET {ep_ext} failed: {e}")
            break

    # 2. Also fetch Zernio-published posts (filtered client-side by account_id)
    try:
        _, _, resp2 = api_request("/posts?limit=50", api_key)
        batch2 = extract_list(resp2)
        matched = 0
        for item in batch2:
            item_acc = str(item.get("accountId") or "")
            platforms = item.get("platforms") or []
            belongs = (item_acc == account_id) or any(
                str(p.get("accountId") or (p.get("account") or {}).get("id") or "") == account_id
                for p in platforms
                if isinstance(p, dict)
            )
            if not belongs:
                continue
            if str(item.get("status") or "").lower() not in ("published", "completed", ""):
                continue
            pid = str(item.get("id") or item.get("_id") or item.get("url") or "")
            if pid and pid in seen:
                continue
            if pid:
                seen.add(pid)
            posts.append(item)
            matched += 1
        print(f"[sync] GET /posts -> {matched} matched published items for account")
    except urllib.error.HTTPError as e:
        print(f"[sync] Note: GET /posts returned HTTP {e.code}")
    except Exception as e:
        print(f"[sync] Note: GET /posts failed: {e}")

    # 3. Also check v2 metrics/posts (some Zernio plans expose synced Facebook posts here)
    try:
        _, _, resp3 = api_request(f"/metrics/posts?accountId={urllib.parse.quote(account_id)}&limit=50", api_key)
        batch3 = extract_list(resp3)
        print(f"[sync] GET /metrics/posts -> {len(batch3)} items (keys={list(resp3.keys()) if isinstance(resp3, dict) else []})")
        for item in batch3:
            pid = str(item.get("id") or item.get("_id") or item.get("platformPostId") or item.get("url") or "")
            if pid and pid in seen:
                continue
            if pid:
                seen.add(pid)
            posts.append(item)
    except urllib.error.HTTPError as e:
        print(f"[sync] Note: GET /metrics/posts returned HTTP {e.code}")
    except Exception as e:
        print(f"[sync] Note: GET /metrics/posts failed: {e}")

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
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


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


def extract_post_url(post) -> str:
    for k in ("url", "platformPostUrl", "permalink", "permalinkUrl", "postUrl"):
        if post.get(k):
            return str(post[k]).strip()
    for p in post.get("platforms") or []:
        if isinstance(p, dict):
            for k in ("platformPostUrl", "url", "permalink"):
                if p.get(k):
                    return str(p[k]).strip()
    return ""


def is_video_post(post, post_url: str) -> bool:
    mtype = str(post.get("mediaType") or post.get("type") or "").lower()
    if mtype in ("video", "reel", "reels"):
        return True
    low_u = post_url.lower()
    if "/reel/" in low_u or "/videos/" in low_u or "fb.watch" in low_u:
        return True
    for item in post.get("mediaItems") or post.get("media") or []:
        if isinstance(item, dict) and str(item.get("type") or "").lower() in ("video", "reel"):
            return True
    return False


def pick_image_url(post) -> str:
    for item in post.get("mediaItems") or post.get("media") or []:
        if not isinstance(item, dict):
            continue
        if item.get("mediaStatus", "available") != "available":
            continue
        if item.get("thumbnailUrl"):
            return str(item["thumbnailUrl"])
        if str(item.get("type") or "").lower() == "image" and item.get("url"):
            return str(item["url"])
    for k in ("thumbnailUrl", "thumbnail", "imageUrl", "image", "coverImage"):
        if post.get(k):
            return str(post[k])
    return ""


def download_image(url: str, dry_run: bool = False) -> str:
    if not url or not url.startswith(("http://", "https://")):
        return ""
    h = hashlib.sha1(url.encode("utf-8")).hexdigest()[:16]
    for ext in (".jpg", ".png", ".webp"):
        existing = UPLOADS_DIR / f"fb_{h}{ext}"
        if existing.exists() and existing.stat().st_size > 1024:
            return f"/uploads/fb_{h}{ext}"
    if dry_run:
        return f"/uploads/fb_{h}.jpg"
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
            dest.write_bytes(data)
            return f"/uploads/fb_{h}{ext}"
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
    account_ids = find_facebook_account_ids(api_key)
    zernio_posts = []
    for account_id in account_ids:
        print(f"[sync] Trying Facebook account: {account_id}")
        trigger_and_wait_external_sync(account_id, api_key)
        batch = fetch_zernio_posts(account_id, api_key)
        if batch:
            zernio_posts.extend(batch)
            # If we got real external posts, no need to fall back to older account
            if len(batch) > 1:
                break

    existing_art_ids = {str(a.get("source_id")) for a in articles if a.get("source_id")}
    existing_art_keys = {(a.get("title", "").strip().lower(), a.get("published_at", "")) for a in articles}
    existing_vid_ids = {str(v.get("source_id")) for v in videos if v.get("source_id")}
    existing_vid_urls = {normalize_url(v.get("embed_url", "")) for v in videos if v.get("embed_url")}
    existing_vid_keys = {(v.get("title", "").strip().lower(), v.get("published_at", "")) for v in videos}

    next_art_id = max([int(a.get("id", 0)) for a in articles] or [0]) + 1
    next_vid_id = max([int(v.get("id", 0)) for v in videos] or [0]) + 1

    added_articles = 0
    added_videos = 0
    backfilled_thumbs = 0

    def find_matching_video(source_id, norm_u, title_low, published_at):
        reel_id = ""
        m = re.search(r"/(?:reel|videos)/(\d+)", norm_u)
        if m:
            reel_id = m.group(1)
        for v in videos:
            v_url = normalize_url(v.get("embed_url", ""))
            if source_id and str(v.get("source_id") or "") == source_id:
                return v
            if norm_u and v_url == norm_u:
                return v
            if reel_id and reel_id in v_url:
                return v
            v_title = (v.get("title") or "").strip().lower()
            if v_title and title_low and (v_title == title_low or (len(v_title) >= 12 and (v_title in title_low or title_low in v_title))):
                return v
        return None

    for post in zernio_posts:
        source_id = str(post.get("id") or post.get("_id") or post.get("platformPostId") or "")
        body = (post.get("content") or post.get("text") or post.get("message") or post.get("caption") or "").strip()
        post_url = extract_post_url(post)
        published_at = extract_date(post)
        title = extract_title(body)

        if is_video_post(post, post_url):
            norm_u = normalize_url(post_url)
            existing_v = find_matching_video(source_id, norm_u, title.lower(), published_at)
            if existing_v is not None:
                if not existing_v.get("thumbnail"):
                    thumb = download_image(pick_image_url(post), dry_run=dry_run)
                    if thumb:
                        existing_v["thumbnail"] = thumb
                        backfilled_thumbs += 1
                continue
            if not post_url:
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
            if len(body) < 30:
                continue
            if (source_id and source_id in existing_art_ids) or (title.lower(), published_at) in existing_art_keys:
                continue
            img_local = download_image(pick_image_url(post), dry_run=dry_run)
            if not img_local:
                print(f"[sync] Skipped text-only/no-image post: {title[:50]}")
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

    print(f"[sync] New articles: {added_articles} (total {len(articles)}) | New videos: {added_videos} (total {len(videos)}) | Backfilled video thumbnails: {backfilled_thumbs}")

    if dry_run:
        print("[sync] Dry run complete — no files written.")
        return

    if added_articles > 0 or added_videos > 0 or backfilled_thumbs > 0:
        save_data(articles, videos)
        print(f"[sync] Updated {DATA_FILE.name}")
    else:
        print("[sync] Already up to date — no changes written.")


if __name__ == "__main__":
    main()
