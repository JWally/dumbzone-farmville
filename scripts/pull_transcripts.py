#!/usr/bin/env python3
"""Pull a sampling of YouTube auto-captions from The Dumb Zone (@thedumbzone)
and save clean transcripts + run a lore/phrase mining pass."""

import concurrent.futures
import html
import json
import os
import re
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent.parent / "transcripts"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VIDEOS = [
    ("F7RcRO2v_cY", "Dan and Jake Ticket Goodbye (2023 Origin)"),
    ("I7-Zn1lZVjE", "The Dumb Zone presents Treats Sketch Special"),
    ("vsLZONtCNWY", "DZ 12-18-26 Live from Zoli's Pizza"),
    ("Oty2UcfzdJg", "DZ 12-17-26 Jake Back After ACL Surgery & Brandon Aubrey"),
    ("ZrtSXvu8B3g", "DZ 12-14-26 Jake Opens for Akaash & Week 14 NFL"),
    ("0H_Vah9gqZU", "DZ 12-10-26 Cowboys Media & Failed Ticket Bit & Deez Picks"),
    ("q56cadxaT-s", "DZ 12-7-26 The Dumb Zone Takes on Seattle"),
    ("DVG8z-03j4s", "DZ 12-3-26 Treats Was a Treat & Brandon Aubrey"),
    ("mmTw8y6R4-A", "DZ 12-1-26 PREVIEW Luka & November MBR"),
    ("5KjfjkTQtSc", "DZ 11-30-26 Eagles Comeback Spoils Cowboys Thanksgiving"),
    ("rhclbeVchtU", "DZ 11-25-26 Rodgers vs McCarthy & Deez Picks Week 12"),
    ("IUV_xuHyC4M", "DZ 11-20-26 Jared Sandler & Julie Dobbs Live from Zoli's"),
    ("Aa5FWXBnCes", "DZ 11-17-26 Beef Tuesday from Bankhead Brewpub"),
    ("627TcQNxfbA", "DZ 8-5-26 Dumb Zone Day at the Ballpark"),
    ("mC4d_55SfjA", "DZ 7-27-26 Sports Gambling with Mike Sirois"),
    ("umffjpqB9GE", "Business Wednesday - John Thornton Jr."),
    ("IxQSwQCFf1A", "Jake Vows to Never Stop Tweeting Chuck Cooperstein (DZ 6-16-26)"),
    ("0IpBMrEqtng", "Inside The Dallas Mavericks Fan Focus Group (DZ 2-27-26)"),
    ("VelB6RCsj7w", "DeeZ Picks Week 15 - Earring Watch"),
    ("rBjNFNrI6Z4", "The Brandon Aubrey Show (DZ 12-3-26)"),
]


def fetch_captions(vid: str, label: str):
    url = "https://www.youtube.com/youtubei/v1/player?prettyPrint=false"
    payload = json.dumps({
        "context": {
            "client": {
                "clientName": "ANDROID",
                "clientVersion": "20.10.38",
                "hl": "en",
                "gl": "US",
            }
        },
        "videoId": vid,
    }).encode()
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "User-Agent": "com.google.android.youtube/20.10.38 (Linux; U; Android 14)",
        },
    )
    with urllib.request.urlopen(req, timeout=20) as r:
        data = json.loads(r.read().decode())

    vd = data.get("videoDetails", {})
    title = vd.get("title", label)
    length_sec = int(vd.get("lengthSeconds", "0") or 0)
    tracks = (
        data.get("captions", {})
        .get("playerCaptionsTracklistRenderer", {})
        .get("captionTracks", [])
    )
    if not tracks:
        return {"vid": vid, "title": title, "ok": False, "error": "no caption tracks"}

    # prefer English
    track = next((t for t in tracks if t.get("languageCode", "").startswith("en")), tracks[0])
    with urllib.request.urlopen(track["baseUrl"], timeout=25) as r:
        xml_str = r.read().decode("utf-8", errors="ignore")

    root = ET.fromstring(xml_str)
    segments = []
    for p in root.findall(".//p"):
        t_ms = int(p.attrib.get("t", "0"))
        text = "".join(p.itertext())
        text = html.unescape(text).replace("\n", " ").strip()
        text = re.sub(r"\s+", " ", text)
        if text:
            segments.append({"t": round(t_ms / 1000, 1), "text": text})

    full_text = " ".join(s["text"] for s in segments)
    out = {
        "vid": vid,
        "label": label,
        "title": title,
        "length_sec": length_sec,
        "word_count": len(full_text.split()),
        "segments": segments,
    }
    (OUT_DIR / f"{vid}.json").write_text(json.dumps(out, indent=1))
    (OUT_DIR / f"{vid}.txt").write_text(f"# {title}\n# https://youtube.com/watch?v={vid}\n\n{full_text}\n")
    return {
        "vid": vid,
        "title": title,
        "ok": True,
        "length_min": round(length_sec / 60, 1),
        "words": out["word_count"],
    }


def main():
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        futs = {ex.submit(fetch_captions, vid, lbl): (vid, lbl) for vid, lbl in VIDEOS}
        for fut in concurrent.futures.as_completed(futs):
            vid, lbl = futs[fut]
            try:
                res = fut.result()
            except Exception as e:
                res = {"vid": vid, "title": lbl, "ok": False, "error": str(e)}
            results.append(res)
            status = f"OK ({res['words']:,} words, {res['length_min']}m)" if res.get("ok") else f"FAIL ({res.get('error')})"
            print(f"  [{vid}] {res['title'][:58]:58s} -> {status}")

    ok = [r for r in results if r.get("ok")]
    total_words = sum(r["words"] for r in ok)
    total_hrs = sum(r["length_min"] for r in ok) / 60
    print(f"\nDownloaded {len(ok)}/{len(VIDEOS)} transcripts | {total_words:,} total words | {total_hrs:.1f} hours of audio")
    (OUT_DIR / "_index.json").write_text(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
