#!/usr/bin/env python3
"""Generate tools/{slug}.html and sitemap.xml from data.json. Run from repo root."""

from __future__ import annotations

import html
import json
import re
from pathlib import Path
from urllib.parse import quote, urlparse

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data.json"
TOOLS_DIR = ROOT / "tools"
SITEMAP_PATH = ROOT / "sitemap.xml"
SITE = "https://www.no1tool.com"
CATEGORIES = [
    "AI写作",
    "AI图像",
    "AI视频",
    "AI办公",
    "AI聊天",
    "AI开发",
    "AI音频",
    "AI内容",
    "AI学习",
    "AI搜索",
]
SUBMIT = "https://github.com/HeyEden0314/no1tool/issues/new?template=tool-submission.yml"


def slugify_stem(stem: str) -> str:
    text = stem.strip().lower()
    text = re.sub(r"[^\w\u4e00-\u9fff-]+", "-", text, flags=re.UNICODE)
    text = re.sub(r"-{2,}", "-", text).strip("-")
    return text[:80] or "tool"


def assign_slugs(items: list[dict]) -> None:
    used: set[str] = set()
    for item in items:
        img = item.get("img") or ""
        stem = Path(img).stem if img else ""
        base = slugify_stem(stem) if stem else slugify_stem(str(item.get("title") or "tool"))
        slug = base
        n = 2
        while slug in used:
            slug = f"{base}-{n}"
            n += 1
        used.add(slug)
        item["slug"] = slug


def related_for(tool: dict, published: list[dict], limit: int = 8) -> list[dict]:
    same = [
        other
        for other in published
        if other["category"] == tool["category"] and other["slug"] != tool["slug"]
    ]
    return same[:limit]


def header_html() -> str:
    return f"""    <header class="site-header">
      <div class="container">
        <a href="../index.html" class="brand"><span class="brand-mark" aria-hidden="true">No1</span>No.1工具导航</a>
        <nav class="site-nav">
          <a href="../index.html">首页</a>
          <a href="../list.html" class="is-active">全部工具</a>
          <a href="{SUBMIT}" class="nav-cta" target="_blank" rel="noopener noreferrer">提交工具</a>
        </nav>
      </div>
    </header>"""


FAVICON = (
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E"
    "%3Crect width='100' height='100' rx='22' fill='%232563EB'/%3E"
    "%3Ctext x='50' y='70' font-family='Arial,sans-serif' font-size='60' font-weight='800' "
    "fill='%23FFFFFF' text-anchor='middle'%3E1%3C/text%3E%3C/svg%3E"
)
VISIT_ICON = (
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" '
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    '<path d="M6 3h7v7"/><path d="M13 3 4 12"/></svg>'
)


def host_of(href: str) -> str:
    if not href:
        return ""
    try:
        host = urlparse(href).netloc
        return host[4:] if host.startswith("www.") else host
    except ValueError:
        return ""


def page_shell_head(title: str, description: str, canonical: str) -> str:
    esc_title = html.escape(title)
    esc_desc = html.escape(description)
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#f5f8fc" />
    <title>{esc_title}</title>
    <meta name="description" content="{esc_desc}" />
    <link rel="canonical" href="{html.escape(canonical, quote=True)}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="zh_CN" />
    <meta property="og:site_name" content="No.1工具导航" />
    <meta property="og:title" content="{esc_title}" />
    <meta property="og:description" content="{esc_desc}" />
    <meta property="og:url" content="{html.escape(canonical, quote=True)}" />
    <meta name="twitter:card" content="summary" />
    <link rel="icon" type="image/svg+xml" href="{FAVICON}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+SC:wght@400;500;700;900&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="../style.css" />
  </head>"""


def related_card(tool: dict) -> str:
    img = tool.get("img") or "images/placeholder.svg"
    href = tool.get("href") or ""
    visit = ""
    if href:
        visit = (
            f'\n            <a class="tool-card-visit" href="{html.escape(href, quote=True)}" target="_blank" '
            f'rel="noopener noreferrer" title="访问官网" aria-label="访问 {html.escape(tool["title"], quote=True)} 官网">{VISIT_ICON}</a>'
        )
    return f"""          <article class="tool-card">
            <img class="tool-card-logo" src="../{html.escape(img, quote=True)}" alt="" loading="lazy" decoding="async" />
            <div class="tool-card-body">
              <h3 class="tool-card-title"><a href="{html.escape(quote(tool['slug']), quote=True)}.html">{html.escape(tool['title'])}</a></h3>
              <p class="tool-card-desc">{html.escape(tool.get('subtitle') or '')}</p>
            </div>{visit}
          </article>"""


def tool_page(tool: dict, related: list[dict]) -> str:
    title = tool["title"]
    subtitle = tool.get("subtitle") or ""
    category = tool.get("category") or ""
    slug = tool["slug"]
    href = tool.get("href") or ""
    img = tool.get("img") or "images/placeholder.svg"
    desc = subtitle[:80] if subtitle else f"{title} - No.1工具导航"
    canonical = f"{SITE}/tools/{quote(slug)}.html"
    cat_href = html.escape(f"../list.html?category={quote(category)}", quote=True)
    esc_cat = html.escape(category)

    related_html = ""
    if related:
        related_html = f"""
      <section class="section">
        <div class="section-head">
          <h2 class="section-title">同类工具</h2>
          <a class="section-link" href="{cat_href}">更多{esc_cat} →</a>
        </div>
        <div class="tool-grid">
{chr(10).join(related_card(other) for other in related)}
        </div>
      </section>"""

    official = ""
    host = host_of(href)
    host_row = ""
    if href:
        official = (
            f'<a class="btn btn-primary" href="{html.escape(href, quote=True)}" '
            f'target="_blank" rel="noopener noreferrer">访问官网 {VISIT_ICON}</a>'
        )
    if host:
        host_row = f"""
            <div>
              <dt>官网</dt>
              <dd><a href="{html.escape(href, quote=True)}" target="_blank" rel="noopener noreferrer">{html.escape(host)}</a></dd>
            </div>"""

    return f"""{page_shell_head(f"{title} - No.1工具导航", desc, canonical)}
  <body>
{header_html()}

    <main class="container">
      <nav class="breadcrumb" aria-label="面包屑">
        <a href="../index.html">首页</a>
        <span>/</span>
        <a href="../list.html">全部工具</a>
        <span>/</span>
        <a href="{cat_href}">{esc_cat}</a>
      </nav>

      <article class="detail-head">
        <img class="detail-logo" src="../{html.escape(img, quote=True)}" alt="{html.escape(title, quote=True)}" />
        <div>
          <h1 class="detail-title">{html.escape(title)}</h1>
          <p class="detail-desc">{html.escape(subtitle)}</p>
          <dl class="detail-meta">
            <div>
              <dt>分类</dt>
              <dd><a href="{cat_href}">{esc_cat}</a></dd>
            </div>{host_row}
          </dl>
          <div class="detail-actions">
            {official}
            <a class="btn btn-secondary" href="{cat_href}">更多{esc_cat}</a>
          </div>
        </div>
      </article>
{related_html}
    </main>

    <footer class="site-footer">
      <div class="container">
        <div class="footer-links">
          <a href="../index.html">首页</a>
          <a href="../list.html">全部工具</a>
          <a href="{SUBMIT}" target="_blank" rel="noopener noreferrer">提交工具</a>
        </div>
        <p>© 2026 No.1工具导航</p>
      </div>
    </footer>
  </body>
</html>
"""


def write_sitemap(published: list[dict]) -> None:
    urls = [
        f"{SITE}/",
        f"{SITE}/list.html",
    ]
    for cat in CATEGORIES:
        urls.append(f"{SITE}/list.html?category={quote(cat)}")
    for tool in published:
        urls.append(f"{SITE}/tools/{quote(tool['slug'])}.html")

    body = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc in urls:
        body.append("  <url>")
        body.append(f"    <loc>{html.escape(loc)}</loc>")
        body.append("  </url>")
    body.append("</urlset>")
    body.append("")
    SITEMAP_PATH.write_text("\n".join(body), encoding="utf-8")


def main() -> None:
    items = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    if not isinstance(items, list):
        raise SystemExit("data.json must be a list")
    assign_slugs(items)
    DATA_PATH.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    published = [item for item in items if item.get("status") != "unpublished"]
    if TOOLS_DIR.exists():
        for old in TOOLS_DIR.glob("*.html"):
            old.unlink()
    TOOLS_DIR.mkdir(exist_ok=True)

    for tool in published:
        related = related_for(tool, published)
        (TOOLS_DIR / f"{tool['slug']}.html").write_text(tool_page(tool, related), encoding="utf-8")

    write_sitemap(published)
    print(f"wrote {len(published)} detail pages, {len(items)} tools with slugs")


if __name__ == "__main__":
    main()
