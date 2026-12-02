#!/usr/bin/env python3
"""Синхронизация каталогов партнёров: EFIR, Проспект, Varton, PromLED API."""

from __future__ import annotations

import json
import os
import re
import sys
import time
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor, as_completed
from html import unescape
from pathlib import Path
from typing import Any
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src" / "data" / "catalog" / "products.json"
UA = "Mozilla/5.0 (compatible; ProSvetCatalog/1.0; +https://pro21svet.ru)"
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}

PLACEHOLDER = "/images/catalog-placeholder.svg"


def fetch(url: str, timeout: int = 40) -> str:
    req = Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/json,application/xml,*/*"})
    with urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "ignore")


def slugify(s: str) -> str:
    s = s.lower().strip()
    s = re.sub(r"[^a-z0-9а-яё_-]+", "-", s, flags=re.I)
    s = re.sub(r"-{2,}", "-", s).strip("-")
    return s[:80] or "item"


def strip_tags(html: str) -> str:
    t = re.sub(r"<script[\s\S]*?</script>", " ", html, flags=re.I)
    t = re.sub(r"<style[\s\S]*?</style>", " ", t, flags=re.I)
    t = re.sub(r"<[^>]+>", " ", t)
    t = unescape(t)
    return re.sub(r"\s+", " ", t).strip()


def first_num(text: str, pattern: str) -> float:
    m = re.search(pattern, text, re.I)
    if not m:
        return 0
    return float(m.group(1).replace(" ", "").replace(",", "."))


def map_category(parts: str) -> str:
    s = parts.lower()
    rules = [
        ("promyshlen", "promyshlennye"),
        ("sklad", "promyshlennye"),
        ("ofis", "ofisnye"),
        ("admin", "ofisnye"),
        ("obrazov", "obrazovanie"),
        ("shkol", "obrazovanie"),
        ("detsk", "obrazovanie"),
        ("med", "meditsina"),
        ("klinik", "meditsina"),
        ("ulich", "ulichnye"),
        ("dorozh", "ulichnye"),
        ("avtodor", "ulichnye"),
        ("park", "parkovye"),
        ("landshaft", "parkovye"),
        ("prozhektor", "prozhektory"),
        ("sport", "prozhektory"),
        ("torgov", "torgovye"),
        ("kommerch", "torgovye"),
        ("magazin", "torgovye"),
        ("lineyn", "ofisnye"),
        ("daunlayt", "ofisnye"),
        ("interer", "ofisnye"),
        ("arkhitekt", "ulichnye"),
        ("fito", "promyshlennye"),
        ("zhkkh", "ulichnye"),
        ("opory", "ulichnye"),
        ("aktsent", "torgovye"),
        ("projector", "prozhektory"),
        ("proektor", "prozhektory"),
        ("avariyn", "ofisnye"),
        ("neon", "torgovye"),
        ("smart", "ofisnye"),
        ("lyumin", "ofisnye"),
    ]
    for needle, cat in rules:
        if needle in s:
            return cat
    return "promyshlennye"


def abs_url(base: str, src: str) -> str:
    if not src:
        return PLACEHOLDER
    src = unescape(src.split("?")[0])
    if src.startswith("//"):
        return "https:" + src
    return urljoin(base, src)


def parse_json_ld(html: str) -> dict[str, Any]:
    for m in re.finditer(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', html, re.I | re.S):
        raw = m.group(1).strip()
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            continue
        nodes = data if isinstance(data, list) else [data]
        for n in nodes:
            if isinstance(n, dict) and n.get("@type") in ("Product", "IndividualProduct"):
                return n
            if isinstance(n, dict) and "@graph" in n:
                for g in n["@graph"]:
                    if isinstance(g, dict) and g.get("@type") in ("Product", "IndividualProduct"):
                        return g
    return {}


def specs_from_table(html: str) -> list[dict[str, str]]:
    specs: list[dict[str, str]] = []
    seen: set[str] = set()
    for m in re.finditer(
        r"<tr[^>]*>\s*<t[dh][^>]*>(.*?)</t[dh]>\s*<t[dh][^>]*>(.*?)</t[dh]>",
        html,
        re.I | re.S,
    ):
        label = strip_tags(m.group(1))
        value = strip_tags(m.group(2))
        if not label or not value or len(label) > 80:
            continue
        if label.lower() in seen:
            continue
        seen.add(label.lower())
        specs.append({"label": label, "value": value[:240]})
        if len(specs) >= 40:
            break
    return specs


def images_from_html(html: str, base: str) -> list[str]:
    out: list[str] = []
    og = re.search(r'property=["\']og:image["\'][^>]*content=["\']([^"\']+)["\']', html, re.I)
    if not og:
        og = re.search(r'content=["\']([^"\']+)["\'][^>]*property=["\']og:image["\']', html, re.I)
    if og:
        out.append(abs_url(base, og.group(1)))
    pats = [
        r'data-src="([^"]+\.(?:jpe?g|png|webp)[^"]*)"',
        r'data-lazy="([^"]+\.(?:jpe?g|png|webp)[^"]*)"',
        r'src="(/upload/[^"]+\.(?:jpe?g|png|webp))"',
        r'src="(https?://[^"]+/upload/[^"]+\.(?:jpe?g|png|webp))"',
    ]
    for p in pats:
        for src in re.findall(p, html, re.I):
            low = src.lower()
            if any(x in low for x in ("logo", "icon", "sprite", "1x1", "pixel", "banner", "favicon", "70_70")):
                continue
            if "#" in src:
                continue
            u = abs_url(base, src)
            if "/upload/" not in u and "iblock" not in u:
                continue
            if u not in out and u.startswith("http"):
                out.append(u)
            if len(out) >= 8:
                return out
    return out


def specs_from_params(html: str) -> list[dict[str, str]]:
    specs: list[dict[str, str]] = []
    seen: set[str] = set()
    for m in re.finditer(
        r'class="labels">\s*([^<]+?)\s*</div>\s*<div class="value">\s*([^<]+?)\s*</div>',
        html,
        re.I | re.S,
    ):
        label = strip_tags(m.group(1))
        value = strip_tags(m.group(2))
        if not label or not value:
            continue
        key = label.lower()
        if key in seen:
            continue
        seen.add(key)
        specs.append({"label": label, "value": value[:240]})
    return specs


def product_from_fields(
    *,
    name: str,
    sku: str,
    brand: str,
    brand_slug: str,
    category: str,
    series: str,
    url: str,
    html: str,
    extra_specs: list[dict[str, str]] | None = None,
) -> dict[str, Any]:
    ld = parse_json_ld(html)
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.I | re.S)
    h1n = strip_tags(h1.group(1)) if h1 else ""
    name = (h1n or ld.get("name") or name or sku).strip()
    sku = str(ld.get("sku") or sku or name)[:80]
    desc = strip_tags(str(ld.get("description") or ""))[:500]
    if not desc or "Ижевск" in desc or desc.upper() == name.upper() or len(desc) < 20:
        m = re.search(r'<meta[^>]+name="description"[^>]+content="([^"]+)"', html, re.I)
        meta = unescape(m.group(1)) if m else ""
        if meta and "Ижевск" not in meta:
            desc = meta[:500]
        else:
            desc = f"{name}. Поставка и монтаж под ключ через ООО «Про Свет»."
    imgs = images_from_html(html, url)
    image = ld.get("image")
    if isinstance(image, list) and image:
        imgs = [abs_url(url, str(image[0]))] + imgs
    elif isinstance(image, str) and image:
        imgs = [abs_url(url, image)] + imgs
    seen: set[str] = set()
    images: list[str] = []
    for i in imgs:
        if i not in seen:
            seen.add(i)
            images.append(i)
    specs = extra_specs or specs_from_params(html) or specs_from_table(html)
    skip_labels = ("самовывоз", "доставка", "оплата", "наличие")
    specs = [s for s in specs if not any(x in s["label"].lower() for x in skip_labels)]
    blob = " ".join(s["label"] + " " + s["value"] for s in specs) + " " + desc + " " + name
    def spec_val(*needles: str) -> str:
        for s in specs:
            lab = s["label"].lower()
            if any(n in lab for n in needles):
                return s["value"]
        return ""

    power = int(first_num(spec_val("мощност", "power") or blob, r"(\d+(?:[.,]\d+)?)") or 0)
    flux = int(first_num(spec_val("световой поток", "поток", "лм") or blob, r"(\d[\d\s]{0,8})") or 0)
    ip_raw = spec_val("ip", "степень защиты") or blob
    ip_m = re.search(r"(\d{2})", ip_raw) if spec_val("ip", "степень защиты") else re.search(r"\bIP\s*(\d{2})\b", blob, re.I)
    cct_raw = spec_val("температур", "cct") or blob
    cct_m = re.search(r"(2[7-9]00|3[0-9]00|4[0-9]00|5[0-7]00|6500)", cct_raw)
    cri_hit = spec_val("cri", "индекс цвето")
    cri_raw = cri_hit or blob
    cri_m = re.search(r"(\d{2,3})", cri_raw) if cri_hit else re.search(r"(?:CRI|Ra)\s*[>≥]?\s*(\d{2})", blob, re.I)
    volt_m = re.search(r"(~?\s*\d{2,3}\s*[–-]\s*\d{2,3}|220)", spec_val("напряжен") or blob)
    life_m = re.search(r"(\d[\d\s]{3,})", spec_val("срок службы", "срок") or "")
    size_m = re.search(r"(\d+\s*[xх×]\s*\d+(?:\s*[xх×]\s*\d+)?)", spec_val("размер", "габарит") or blob)
    slug = slugify(f"{brand_slug}-{sku or name}")
    return {
        "slug": slug,
        "name": name[:180],
        "sku": sku[:80],
        "brand": brand,
        "brandSlug": brand_slug,
        "category": category,
        "series": series,
        "applications": [],
        "power": power,
        "flux": flux,
        "ip": f"IP{ip_m.group(1)}" if ip_m else "—",
        "cct": f"{cct_m.group(1)} K" if cct_m else "—",
        "cri": f"Ra {cri_m.group(1)}" if cri_m else "—",
        "mounting": next((s["value"] for s in specs if "крепл" in s["label"].lower() or "монтаж" in s["label"].lower()), "—"),
        "size": size_m.group(1) if size_m else "—",
        "voltage": volt_m.group(0).strip() if volt_m else "220 В",
        "lifetime": life_m.group(0).strip() if life_m else "—",
        "image": images[0] if images else PLACEHOLDER,
        "images": images[:8],
        "description": desc or f"{name}. Поставка и монтаж под ключ через ООО «Про Свет».",
        "specs": specs[:30]
        or [
            {"label": "Производитель", "value": brand},
            {"label": "Артикул", "value": sku},
        ],
        "sourceUrl": url,
        "options": "",
    }


# ── EFIR ────────────────────────────────────────────────────────────────────


def sync_efir(limit: int | None = None) -> list[dict[str, Any]]:
    xml = fetch("https://efirled.ru/sitemap-main-iblock-99.xml")
    urls: list[str] = []
    try:
        root = ET.fromstring(xml)
        for loc in root.findall(".//sm:loc", NS):
            if loc.text:
                urls.append(loc.text.strip())
    except ET.ParseError:
        urls = re.findall(r"<loc>(https://efirled.ru/catalog/[^<]+)</loc>", xml)
    sku_urls = []
    for u in urls:
        path = urlparse(u).path.strip("/").split("/")
        if len(path) >= 5 and path[0] == "catalog":
            sku_urls.append(u)
    sku_urls = sorted(set(sku_urls))
    if limit:
        sku_urls = sku_urls[:limit]
    print(f"EFIR SKU urls: {len(sku_urls)}", flush=True)
    products: list[dict[str, Any]] = []

    def one(u: str) -> dict[str, Any] | None:
        try:
            html = fetch(u)
        except Exception as e:
            print("  skip", u, e, flush=True)
            return None
        parts = urlparse(u).path.strip("/").split("/")
        cat = map_category("/".join(parts[1:3]))
        series = parts[3] if len(parts) > 3 else ""
        sku = parts[-1]
        return product_from_fields(
            name=sku.replace("-", " ").upper(),
            sku=sku,
            brand="EFIR",
            brand_slug="efir",
            category=cat,
            series=series,
            url=u,
            html=html,
        )

    with ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(one, u) for u in sku_urls]
        for i, f in enumerate(as_completed(futs), 1):
            p = f.result()
            if p:
                products.append(p)
            if i % 50 == 0:
                print(f"  EFIR {i}/{len(sku_urls)}", flush=True)
    return products


# ── Проспект ────────────────────────────────────────────────────────────────


def sync_prospekt(limit: int | None = None) -> list[dict[str, Any]]:
    index = fetch("https://prospektlt.ru/catalog/")
    cat_links = sorted(
        set(
            urljoin("https://prospektlt.ru", h)
            for h in re.findall(r'href="(/catalog/[a-z0-9-]+/?)"', index)
            if h.count("/") >= 2
        )
    )
    series: list[str] = []
    for cat in cat_links:
        try:
            html = fetch(cat)
        except Exception:
            continue
        for h in re.findall(r'href="(/catalog/[a-z0-9-]+/[a-z0-9-]+/?)"', html):
            series.append(urljoin("https://prospektlt.ru", h))
    series = sorted(set(series))
    print(f"Prospekt series pages: {len(series)}", flush=True)
    sku_urls: list[str] = []
    for s in series:
        try:
            html = fetch(s)
        except Exception:
            continue
        prefix = urlparse(s).path.rstrip("/")
        for h in re.findall(rf'href="({re.escape(prefix)}/[a-zA-Z0-9_-]+/?)"', html):
            sku_urls.append(urljoin("https://prospektlt.ru", h))
    sku_urls = sorted(set(sku_urls))
    if limit:
        sku_urls = sku_urls[:limit]
    print(f"Prospekt SKU urls: {len(sku_urls)}", flush=True)

    def one(u: str) -> dict[str, Any] | None:
        try:
            html = fetch(u)
        except Exception as e:
            print("  skip", u, e, flush=True)
            return None
        parts = urlparse(u).path.strip("/").split("/")
        cat = map_category("/".join(parts))
        series_name = parts[2] if len(parts) > 2 else ""
        sku = parts[-1]
        return product_from_fields(
            name=sku.replace("_", " ").upper(),
            sku=sku,
            brand="Проспект",
            brand_slug="prospekt",
            category=cat,
            series=series_name,
            url=u,
            html=html,
        )

    products: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = [ex.submit(one, u) for u in sku_urls]
        for i, f in enumerate(as_completed(futs), 1):
            p = f.result()
            if p:
                products.append(p)
            if i % 40 == 0:
                print(f"  Prospekt {i}/{len(sku_urls)}", flush=True)
    return products


# ── Varton ──────────────────────────────────────────────────────────────────


def crawl_varton_listing(url: str, depth: int = 0, seen: set[str] | None = None) -> list[str]:
    seen = seen if seen is not None else set()
    if url in seen or depth > 3:
        return []
    seen.add(url)
    try:
        html = fetch(url)
    except Exception:
        return []
    products: list[str] = []
    for h in re.findall(r'href="((?:https://www\.varton\.ru)?/products/[^"#?]+)"', html):
        full = h if h.startswith("http") else "https://www.varton.ru" + h
        path = urlparse(full).path
        if path.rstrip("/") in ("/products",):
            continue
        segs = [x for x in path.split("/") if x]
        if len(segs) >= 3:
            products.append(full.rstrip("/") + "/")
        elif len(segs) == 2 and depth < 2:
            products.extend(crawl_varton_listing(full if full.endswith("/") else full + "/", depth + 1, seen))
    return products


def sync_varton(limit: int | None = None) -> list[dict[str, Any]]:
    html = fetch("https://www.varton.ru/products/")
    cats = sorted(
        set(
            "https://www.varton.ru" + h
            for h in re.findall(r'href="(/products/[a-z0-9-]+/)"', html)
        )
    )
    print(f"Varton categories: {len(cats)}", flush=True)
    sku_urls: list[str] = []
    seen: set[str] = set()
    for c in cats:
        sku_urls.extend(crawl_varton_listing(c, 0, seen))
        time.sleep(0.15)
    sku_urls = sorted(set(sku_urls))
    if limit:
        sku_urls = sku_urls[:limit]
    print(f"Varton product urls: {len(sku_urls)}", flush=True)

    def one(u: str) -> dict[str, Any] | None:
        try:
            html = fetch(u)
        except Exception as e:
            print("  skip", u, e, flush=True)
            return None
        parts = [x for x in urlparse(u).path.split("/") if x]
        cat = map_category("/".join(parts))
        sku = parts[-1]
        series = parts[-2] if len(parts) > 2 else sku
        nice = sku.replace("-", " ").title()
        return product_from_fields(
            name=nice,
            sku=sku,
            brand="Varton",
            brand_slug="varton",
            category=cat,
            series=series,
            url=u,
            html=html,
        )

    products: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = [ex.submit(one, u) for u in sku_urls]
        for i, f in enumerate(as_completed(futs), 1):
            p = f.result()
            if p:
                products.append(p)
            if i % 40 == 0:
                print(f"  Varton {i}/{len(sku_urls)}", flush=True)
    return products


# ── PromLED API ─────────────────────────────────────────────────────────────


def sync_promled() -> list[dict[str, Any]]:
    key = os.environ.get("PROMLED_API_KEY", "").strip()
    if not key:
        print("PromLED: нет PROMLED_API_KEY — пропускаем API, оставляем карточку бренда", flush=True)
        return []
    from urllib.request import Request as R, urlopen as U

    def api(path: str) -> Any:
        req = R(
            f"https://api.promled.com/api/v1{path}",
            headers={"User-Agent": UA, "X-API-Key": key, "Accept": "application/json"},
        )
        with U(req, timeout=60) as r:
            return json.loads(r.read().decode())

    items: list[Any] = []
    try:
        data = api("/products/full")
        items = data if isinstance(data, list) else data.get("data") or data.get("products") or []
    except Exception as e:
        print("PromLED /products/full failed", e, "trying /products", flush=True)
        try:
            data = api("/products")
            items = data if isinstance(data, list) else data.get("data") or []
        except Exception as e2:
            print("PromLED API error", e2, flush=True)
            return []
    print(f"PromLED API items: {len(items)}", flush=True)
    products: list[dict[str, Any]] = []
    for it in items:
        if not isinstance(it, dict):
            continue
        name = str(it.get("name") or it.get("title") or "")
        sku = str(it.get("sku") or it.get("article") or it.get("code") or name)
        series = str(it.get("series") or it.get("seriesName") or "")
        cat_name = str(it.get("category") or it.get("section") or series)
        imgs = it.get("images") or it.get("photos") or []
        if isinstance(imgs, str):
            imgs = [imgs]
        images = [abs_url("https://promled.com/", str(x)) for x in imgs if x][:8]
        specs = []
        for k, v in (it.get("properties") or it.get("chars") or it.get("specifications") or {}).items() if isinstance(it.get("properties") or it.get("chars") or it.get("specifications"), dict) else []:
            specs.append({"label": str(k), "value": str(v)})
        blob = json.dumps(it, ensure_ascii=False)
        html = f"<html><body>{blob}</body></html>"
        p = product_from_fields(
            name=name or sku,
            sku=sku,
            brand="PromLED",
            brand_slug="promled",
            category=map_category(cat_name + " " + series + " " + name),
            series=series,
            url=f"https://promled.com/catalog/{slugify(sku)}",
            html=html,
            extra_specs=specs,
        )
        if images:
            p["image"] = images[0]
            p["images"] = images
        products.append(p)
    return products


def dedupe(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    seen: set[str] = set()
    out: list[dict[str, Any]] = []
    for p in items:
        key = p["slug"]
        n = 2
        while key in seen:
            key = f"{p['slug']}-{n}"
            n += 1
        p["slug"] = key
        seen.add(key)
        out.append(p)
    return out


def main() -> None:
    limit = int(os.environ["CATALOG_LIMIT"]) if os.environ.get("CATALOG_LIMIT") else None
    only = os.environ.get("CATALOG_ONLY", "")
    all_p: list[dict[str, Any]] = []
    runners = {
        "efir": lambda: sync_efir(limit),
        "prospekt": lambda: sync_prospekt(limit),
        "varton": lambda: sync_varton(limit),
        "promled": sync_promled,
    }
    keys = [only] if only in runners else [k for k in runners if k != "efir"]
    for k in keys:
        print(f"=== {k} ===", flush=True)
        try:
            part = runners[k]()
            print(f"{k}: {len(part)} products", flush=True)
            all_p.extend(part)
        except Exception as e:
            print(f"{k} FAILED: {e}", flush=True)
        payload = {"syncedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "products": dedupe(all_p)}
        OUT.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        print(f"wrote {len(payload['products'])} → {OUT}", flush=True)
    print("done", flush=True)


if __name__ == "__main__":
    main()
