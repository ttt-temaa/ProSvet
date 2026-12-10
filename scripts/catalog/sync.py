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
from urllib.parse import quote, urljoin, urlparse, urlsplit, urlunsplit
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
        ("промышлен", "promyshlennye"),
        ("складск", "promyshlennye"),
        ("производ", "promyshlennye"),
        ("взрывозащ", "promyshlennye"),
        ("дорог", "ulichnye"),
        ("улиц", "ulichnye"),
        ("консольн", "ulichnye"),
        ("жкх", "ulichnye"),
        ("парк", "parkovye"),
        ("landshaft", "parkovye"),
        ("прожектор", "prozhektory"),
        ("плазма", "prozhektory"),
        ("для спорта", "prozhektory"),
        ("спортивн", "prozhektory"),
        ("projector", "prozhektory"),
        ("prozhektor", "prozhektory"),
        ("sport", "prozhektory"),
        ("трек", "torgovye"),
        ("торгов", "torgovye"),
        ("акцент", "torgovye"),
        ("torgov", "torgovye"),
        ("kommerch", "torgovye"),
        ("magazin", "torgovye"),
        ("aktsent", "torgovye"),
        ("офис", "ofisnye"),
        ("грилья", "ofisnye"),
        ("ofis", "ofisnye"),
        ("admin", "ofisnye"),
        ("образоват", "obrazovanie"),
        ("obrazov", "obrazovanie"),
        ("shkol", "obrazovanie"),
        ("школ", "obrazovanie"),
        ("detsk", "obrazovanie"),
        ("медицин", "meditsina"),
        ("klinik", "meditsina"),
        ("promyshlen", "promyshlennye"),
        ("sklad", "promyshlennye"),
        ("наружн", "ulichnye"),
        ("архитектур", "ulichnye"),
        ("ulich", "ulichnye"),
        ("dorozh", "ulichnye"),
        ("avtodor", "ulichnye"),
        ("arkhitekt", "ulichnye"),
        ("lineyn", "ofisnye"),
        ("daunlayt", "ofisnye"),
        ("interer", "ofisnye"),
        ("fito", "promyshlennye"),
        ("zhkkh", "ulichnye"),
        ("opory", "ulichnye"),
        ("avariyn", "ofisnye"),
        ("neon", "torgovye"),
        ("smart", "ofisnye"),
        ("lyumin", "ofisnye"),
        ("в помещении", "ofisnye"),
    ]
    for needle, cat in rules:
        if needle in s:
            return cat
    return "promyshlennye"


def encode_url(url: str) -> str:
    p = urlsplit(url)
    return urlunsplit((p.scheme, p.netloc, quote(p.path, safe="/"), p.query, p.fragment))


def abs_url(base: str, src: str) -> str:
    if not src:
        return PLACEHOLDER
    src = unescape(src.split("?")[0])
    if src.startswith("//"):
        src = "https:" + src
    else:
        src = urljoin(base, src)
    return encode_url(src)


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


def is_catalog_photo(url: str) -> bool:
    low = url.lower()
    if not url.startswith("http"):
        return False
    if any(x in low for x in ("logo", "icon", "sprite", "1x1", "pixel", "banner", "favicon", "70_70", "/local/templates/")):
        return False
    return True


def images_from_html(html: str, base: str) -> list[str]:
    out: list[str] = []
    og = re.search(r'property=["\']og:image["\'][^>]*content=["\']([^"\']+)["\']', html, re.I)
    if not og:
        og = re.search(r'content=["\']([^"\']+)["\'][^>]*property=["\']og:image["\']', html, re.I)
    if og:
        u = abs_url(base, og.group(1))
        if is_catalog_photo(u):
            out.append(u)
    pats = [
        r'data-src="([^"]+\.(?:jpe?g|png|webp)[^"]*)"',
        r'data-lazy="([^"]+\.(?:jpe?g|png|webp)[^"]*)"',
        r'src="(/upload/[^"]+\.(?:jpe?g|png|webp))"',
        r'src="(/files/[^"]+\.(?:jpe?g|png|webp))"',
        r'src="(https?://[^"]+/(?:upload|files)/[^"]+\.(?:jpe?g|png|webp))"',
    ]
    for p in pats:
        for src in re.findall(p, html, re.I):
            if "#" in src:
                continue
            u = abs_url(base, src)
            if "/upload/" not in u and "iblock" not in u and "/files/" not in u:
                continue
            if "/upload/iblock/" in u.lower():
                continue
            if u not in out and is_catalog_photo(u):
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
        if i not in seen and is_catalog_photo(i):
            seen.add(i)
            images.append(i)
    specs = extra_specs or specs_from_params(html) or specs_from_table(html)
    skip_labels = ("самовывоз", "доставка", "оплата", "наличие")
    specs = [s for s in specs if not any(x in s["label"].lower() for x in skip_labels)]
    blob = " ".join(s["label"] + " " + s["value"] for s in specs) + " " + desc + " " + name
    def spec_val(*needles: str) -> str:
        for s in specs:
            lab = s["label"].lower()
            if "коэффициент мощности" in lab or "пульсац" in lab:
                continue
            if any(n in lab for n in needles):
                return s["value"]
        return ""

    power = int(first_num(spec_val("мощность", "power") or name, r"(\d+(?:[.,]\d+)?)\s*(?:вт|w)?") or 0)
    flux = int(first_num(spec_val("световой поток") or "", r"(\d[\d\s]{0,8})") or 0)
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

VARTON = "https://www.varton.ru"


def varton_hrefs(html: str) -> list[tuple[int, str]]:
    out: list[tuple[int, str]] = []
    seen: set[str] = set()
    for h in re.findall(r'href="((?:https://www\.varton\.ru)?/products/[^"#?]+)"', html):
        path = urlparse(h if h.startswith("http") else VARTON + h).path
        segs = [x for x in path.split("/") if x]
        if len(segs) < 2:
            continue
        full = VARTON + path.rstrip("/") + "/"
        if full in seen:
            continue
        seen.add(full)
        out.append((len(segs), full))
    return out


def varton_files_images(html: str) -> list[str]:
    out: list[str] = []
    for src in re.findall(
        r'(?:src|data-src|data-lazy)="(/files/VARTON/Изображения/[^"]+\.(?:jpe?g|png|webp))"',
        html,
        re.I,
    ):
        u = abs_url(VARTON, src)
        if u not in out and is_catalog_photo(u):
            out.append(u)
        if len(out) >= 8:
            break
    if out:
        return out
    return [u for u in images_from_html(html, VARTON) if "/files/" in u][:8]


def varton_specs(html: str) -> list[dict[str, str]]:
    specs: list[dict[str, str]] = []
    m = re.search(r'id="tab_styled_01"([\s\S]*?)id="tab_styled_02"', html, re.I)
    if not m:
        return specs
    for raw in re.findall(r"<div>(.*?)</div>", m.group(1), re.I | re.S):
        t = re.sub(r"^[\s•‣·▪∙]+", "", strip_tags(raw)).strip()
        if ":" not in t or len(t) > 220:
            continue
        label, value = t.split(":", 1)
        label, value = label.strip(), value.strip()
        if label and value:
            specs.append({"label": label[:120], "value": value[:240]})
    return specs[:30]


def varton_description(html: str) -> str:
    m = re.search(
        r'id="tab_styled_02"[\s\S]*?itemprop="description">([\s\S]*?)</div>',
        html,
        re.I,
    )
    if not m:
        return ""
    return strip_tags(m.group(1))[:700]


def parse_varton_model(url: str, html: str) -> dict[str, Any] | None:
    title_m = re.search(r'class="product-info__title"[^>]*>(.*?)</h1>', html, re.I | re.S)
    if not title_m:
        return None
    name = strip_tags(title_m.group(1)).strip()
    parts = [x for x in urlparse(url).path.split("/") if x]
    series = parts[2].replace("-", " ") if len(parts) > 2 else name
    sku = parts[-1]
    art = re.search(r'data-value="(V[A-Z0-9][^"]+)"', html)
    if art:
        sku = art.group(1)
    desc = varton_description(html)
    specs = varton_specs(html)
    images = varton_files_images(html)
    offers = len(re.findall(r'itemprop="offers"', html))
    p = product_from_fields(
        name=name or sku,
        sku=sku,
        brand="Varton",
        brand_slug="varton",
        category=map_category(" ".join(parts) + " " + name + " " + desc),
        series=series,
        url=url,
        html="<html><body></body></html>",
        extra_specs=specs,
    )
    if images:
        p["image"] = images[0]
        p["images"] = images
    if desc:
        p["description"] = desc
    if specs:
        p["specs"] = specs[:30]
    if offers > 1:
        p["options"] = f"{offers} модификаций в модели — мощность, КСС и CCT подбираем под ТЗ."
    return p


def sync_varton(limit: int | None = None) -> list[dict[str, Any]]:
    index = fetch(VARTON + "/products/")
    cats = sorted({u for depth, u in varton_hrefs(index) if depth == 2})
    print(f"Varton categories: {len(cats)}", flush=True)

    series: set[str] = set()
    models: set[str] = set()

    def collect(url: str) -> list[tuple[int, str]]:
        try:
            html = fetch(url)
        except Exception as e:
            print("  skip listing", url, e, flush=True)
            return []
        return varton_hrefs(html)

    with ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(collect, u) for u in cats]
        for hrefs in as_completed(futs):
            for depth, u in hrefs.result():
                if depth == 3:
                    series.add(u)
                elif depth >= 4:
                    models.add(u)
    print(f"Varton series pages: {len(series)}", flush=True)

    with ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(collect, u) for u in series]
        for i, hrefs in enumerate(as_completed(futs), 1):
            for depth, u in hrefs.result():
                if depth >= 4:
                    models.add(u)
            if i % 40 == 0:
                print(f"  series {i}/{len(series)} models={len(models)}", flush=True)

    model_urls = sorted(models)
    if limit:
        model_urls = model_urls[:limit]
    print(f"Varton model urls: {len(model_urls)}", flush=True)

    products: list[dict[str, Any]] = []
    sku_rows = 0

    def one(u: str) -> tuple[dict[str, Any] | None, int]:
        try:
            html = fetch(u)
        except Exception as e:
            print("  skip", u, e, flush=True)
            return None, 0
        p = parse_varton_model(u, html)
        n = len(re.findall(r'itemprop="offers"', html))
        return p, n

    with ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(one, u) for u in model_urls]
        for i, f in enumerate(as_completed(futs), 1):
            p, n = f.result()
            sku_rows += n
            if p:
                products.append(p)
            if i % 80 == 0:
                print(f"  Varton models {i}/{len(model_urls)} sku_rows={sku_rows}", flush=True)
    print(f"Varton factory SKU rows: {sku_rows} across {len(products)} models", flush=True)
    return products


# ── PromLED API ─────────────────────────────────────────────────────────────

PROMLED_API = "https://api.promled.com/api/v1"
PROMLED_SKIP_ROOTS = {"Аксессуары и опции", "Новинки", "Лидеры продаж", "Складская программа"}


def _promled_api(key: str, path: str) -> Any:
    req = Request(
        f"{PROMLED_API}{path}",
        headers={"User-Agent": UA, "X-API-Key": key, "Accept": "application/json"},
    )
    with urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode())


def _promled_pages(key: str, path: str, list_key: str) -> list[dict[str, Any]]:
    page = 1
    out: list[dict[str, Any]] = []
    last = 1
    while page <= last:
        data = _promled_api(key, f"{path}{'&' if '?' in path else '?'}page={page}&page_size=500")
        if not isinstance(data, dict):
            break
        meta = data.get("metadata") or {}
        last = int(meta.get("last_page") or 1)
        chunk = data.get(list_key) or []
        out.extend(x for x in chunk if isinstance(x, dict))
        print(f"  PromLED {path} {page}/{last} (+{len(chunk)})", flush=True)
        page += 1
    return out


def _walk_promled_catalog(nodes: list[Any], parents: tuple[str, ...] = ()) -> list[tuple[int, str, str, tuple[str, ...]]]:
    rows: list[tuple[int, str, str, tuple[str, ...]]] = []
    for n in nodes:
        if not isinstance(n, dict):
            continue
        name = str(n.get("name") or "")
        slug = str(n.get("slug") or "")
        kids = n.get("children") or []
        if n.get("type_entity") == "series":
            rows.append((int(n.get("entity_id") or 0), name, slug, parents))
        if kids:
            rows.extend(_walk_promled_catalog(kids, parents + (name,)))
    return rows


def _promled_category(paths: list[tuple[str, ...]], series: str, name: str) -> str:
    useful = [" ".join(p) for p in paths if p and p[0] not in PROMLED_SKIP_ROOTS]
    blob = " ".join(useful) if useful else " ".join(" ".join(p) for p in paths)
    return map_category(blob + " " + series + " " + name)


def _promled_specs(item: dict[str, Any]) -> list[dict[str, str]]:
    specs: list[dict[str, str]] = []
    seen: set[str] = set()
    for group in item.get("attribute_groups") or []:
        for attr in group.get("attributes") or []:
            label = str(attr.get("name") or "").strip().rstrip(":")
            value = str(attr.get("value") or "").strip()
            if not label or not value:
                continue
            key = label.lower()
            if key in seen:
                continue
            seen.add(key)
            specs.append({"label": label[:120], "value": value[:240]})
            if len(specs) >= 30:
                return specs
    return specs


def _promled_images(item: dict[str, Any]) -> list[str]:
    images: list[str] = []
    for img in item.get("images") or []:
        if isinstance(img, dict):
            u = str(img.get("image_url") or "")
        else:
            u = str(img)
        if u.startswith("http") and u not in images:
            images.append(u)
        if len(images) >= 8:
            break
    preview = str(item.get("preview_image") or "")
    if preview.startswith("http") and preview not in images:
        images.insert(0, preview)
    return images[:8]


def _map_promled_full(item: dict[str, Any], series_name: str, category: str, series_slug: str, variant_count: int) -> dict[str, Any]:
    name = str(item.get("name") or item.get("product_model") or "")
    sku = str(item.get("sku") or name)
    specs = _promled_specs(item)
    images = _promled_images(item)
    desc = strip_tags(str(item.get("dealer_description") or ""))[:500]
    if len(desc) < 20:
        desc = f"{name}. Серия {series_name} PromLED. Поставка и монтаж под ключ через ООО «Про Свет»."
    html = "<html><body></body></html>"
    extra = specs[:]
    extra.append({"label": "Производитель", "value": "PromLED"})
    extra.append({"label": "Артикул", "value": sku})
    p = product_from_fields(
        name=name or sku,
        sku=sku,
        brand="PromLED",
        brand_slug="promled",
        category=category,
        series=series_name,
        url=f"https://promled.com/{series_slug}" if series_slug else "https://promled.com/",
        html=html,
        extra_specs=extra,
    )
    if images:
        p["image"] = images[0]
        p["images"] = images
    p["description"] = desc
    if variant_count > 1:
        p["options"] = f"{variant_count} модификаций в серии — мощность, КСС и CCT подбираем под ТЗ."
    return p


def sync_promled() -> list[dict[str, Any]]:
    key = os.environ.get("PROMLED_API_KEY", "").strip()
    if not key:
        print("PromLED: нет PROMLED_API_KEY — пропускаем API", flush=True)
        return []

    catalog = _promled_api(key, "/catalog")
    nodes = catalog.get("data") if isinstance(catalog, dict) else catalog
    if not isinstance(nodes, list):
        nodes = []
    series_rows = _walk_promled_catalog(nodes)
    series_meta: dict[int, dict[str, Any]] = {}
    for sid, name, slug, parents in series_rows:
        if not sid:
            continue
        rec = series_meta.setdefault(sid, {"name": name, "slug": slug, "paths": []})
        rec["paths"].append(parents)
        if parents and parents[0] not in PROMLED_SKIP_ROOTS:
            rec["name"] = name
            rec["slug"] = slug

    listings = _promled_pages(key, "/products", "products")
    print(f"PromLED listings: {len(listings)}", flush=True)

    by_series: dict[int, list[dict[str, Any]]] = {}
    for it in listings:
        series_list = it.get("series") or []
        if not series_list or not isinstance(series_list, list):
            continue
        sid = int((series_list[0] or {}).get("id") or 0)
        if not sid:
            continue
        meta = series_meta.get(sid)
        if meta:
            paths = meta.get("paths") or []
            if paths and all(p and p[0] == "Аксессуары и опции" for p in paths):
                continue
        by_series.setdefault(sid, []).append(it)

    picks: list[tuple[int, str, int]] = []
    for sid, items in by_series.items():
        items_sorted = sorted(items, key=lambda x: (-int(x.get("in_stock") or 0), str(x.get("sku") or "")))
        guid = str(items_sorted[0].get("guid") or "")
        if guid:
            picks.append((sid, guid, len(items)))
    print(f"PromLED series with SKU: {len(picks)}", flush=True)

    products: list[dict[str, Any]] = []

    def one(pick: tuple[int, str, int]) -> dict[str, Any] | None:
        sid, guid, n = pick
        try:
            item = _promled_api(key, f"/products/{guid}")
        except Exception as e:
            print("  skip", guid, e, flush=True)
            return None
        if not isinstance(item, dict):
            return None
        meta = series_meta.get(sid) or {}
        series_name = str(meta.get("name") or ((item.get("series") or [{}])[0].get("name") if item.get("series") else "") or "")
        category = _promled_category(list(meta.get("paths") or []), series_name, str(item.get("name") or ""))
        return _map_promled_full(item, series_name, category, str(meta.get("slug") or ""), n)

    with ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(one, p) for p in picks]
        for i, f in enumerate(as_completed(futs), 1):
            p = f.result()
            if p:
                products.append(p)
            if i % 25 == 0:
                print(f"  PromLED full {i}/{len(picks)}", flush=True)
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


def load_catalog() -> list[dict[str, Any]]:
    if not OUT.exists():
        return []
    try:
        data = json.loads(OUT.read_text(encoding="utf-8"))
        return [p for p in data.get("products") or [] if isinstance(p, dict)]
    except json.JSONDecodeError:
        return []


def load_dotenv() -> None:
    env_path = ROOT / ".env.local"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k, v = k.strip(), v.strip().strip('"').strip("'")
        if k and k not in os.environ:
            os.environ[k] = v


def main() -> None:
    load_dotenv()
    limit = int(os.environ["CATALOG_LIMIT"]) if os.environ.get("CATALOG_LIMIT") else None
    only = os.environ.get("CATALOG_ONLY", "")
    runners = {
        "efir": lambda: sync_efir(limit),
        "prospekt": lambda: sync_prospekt(limit),
        "varton": lambda: sync_varton(limit),
        "promled": sync_promled,
    }
    existing = [p for p in load_catalog() if p.get("brandSlug") != "efir"]
    if only in runners:
        keys = [only]
        kept = [p for p in existing if p.get("brandSlug") != only]
    else:
        keys = [k for k in runners if k != "efir"]
        kept = []
    all_p: list[dict[str, Any]] = list(kept)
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
