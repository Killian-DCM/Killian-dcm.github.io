#!/usr/bin/env python3
"""Veille IA automatique : récupère les derniers articles sur l'intelligence
artificielle dans plusieurs flux RSS d'actualité tech et écrit data/veille.json.
Lancé par GitHub Actions (.github/workflows/veille.yml). Bibliothèque standard uniquement."""
import html, json, re, sys, urllib.request
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
import xml.etree.ElementTree as ET

FEEDS = [
    ("IT-Connect", "https://www.it-connect.fr/feed/"),
    ("Le Monde Informatique", "https://www.lemondeinformatique.fr/flux-rss/thematique/toutes-les-actualites/rss.xml"),
    ("LeMagIT", "https://www.lemagit.fr/rss/ContentSyndication.xml"),
    ("Korben", "https://korben.info/feed"),
    ("Siècle Digital", "https://siecledigital.fr/feed/"),
]
MAX_ITEMS = 24          # nombre d'articles gardés
EXCERPT = 170           # longueur maximale du résumé (caractères)

# "IA" en majuscules seulement, pour ne pas attraper des mots comme "via"
AI_STRICT = re.compile(r"\bIA\b|\bLLMs?\b|\bGPT[-‑ ]?\d")
AI_WORDS = re.compile(
    r"intelligence artificielle|chatgpt|openai|anthropic|\bclaude\b|gemini|copilot|mistral ai|\bmistral\b|"
    r"deepfake|machine learning|apprentissage automatique|agentique|perplexity|\bllama\b|deepseek|"
    r"\bai\b|artificial intelligence", re.I)

def text(el, *names):
    for n in names:
        f = el.find(n)
        if f is not None and (f.text or "").strip():
            return f.text.strip()
        for child in el:
            if child.tag.split("}")[-1] == n and (child.text or "").strip():
                return child.text.strip()
    return ""

def clean(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    s = html.unescape(s)
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"(L’article|L'article|The post) .* est apparu en premier sur .*$", "", s).strip()
    return s

def excerpt(s):
    if len(s) <= EXCERPT:
        return s
    cut = s[:EXCERPT].rsplit(" ", 1)[0].rstrip(",;:.-–")
    return cut + "…"

def parse_date(s):
    if not s:
        return None
    try:
        d = parsedate_to_datetime(s)
    except Exception:
        try:
            d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc)

def fetch(source, url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (portfolio veille IA; +https://killian-dcm.github.io)"})
    with urllib.request.urlopen(req, timeout=25) as r:
        raw = r.read()
    root = ET.fromstring(raw)
    out = []
    items = root.findall(".//item") or [e for e in root.iter() if e.tag.split("}")[-1] == "entry"]
    for it in items:
        title = clean(text(it, "title"))
        link = text(it, "link")
        if not link:
            for child in it:
                if child.tag.split("}")[-1] == "link" and child.get("href"):
                    link = child.get("href"); break
        desc = clean(text(it, "description", "summary", "body", "content"))
        date = parse_date(text(it, "pubDate", "published", "updated", "date"))
        if not title or not link.startswith("http"):
            continue
        hay = f"{title} {desc}"
        if not (AI_STRICT.search(hay) or AI_WORDS.search(hay)):
            continue
        out.append({"title": title, "link": link, "source": source,
                    "date": date.isoformat() if date else None,
                    "excerpt": excerpt(desc)})
    return out

def main():
    items, errors = [], []
    for source, url in FEEDS:
        try:
            got = fetch(source, url)
            print(f"{source}: {len(got)} article(s) IA")
            items += got
        except Exception as e:
            errors.append(source)
            print(f"{source}: erreur ({e})", file=sys.stderr)
    path = Path("data/veille.json")
    old = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {"items": []}
    # on garde les anciens articles si un flux est momentanément en panne
    seen, merged = set(), []
    for it in items + old.get("items", []):
        key = it["link"].split("?")[0]
        if key in seen:
            continue
        seen.add(key); merged.append(it)
    merged.sort(key=lambda i: i["date"] or "", reverse=True)
    merged = merged[:MAX_ITEMS]
    if [i["link"] for i in merged] == [i["link"] for i in old.get("items", [])] and old.get("updated"):
        print("Aucun nouvel article.")
        return
    data = {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "sources": [s for s, _ in FEEDS], "items": merged}
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(merged)} articles enregistrés.")

if __name__ == "__main__":
    main()
