#!/usr/bin/env python3
"""Build MyAutoStats standalone bundle AND bilingual multi-page SEO static site into dist/."""

from __future__ import annotations
from pathlib import Path
import hashlib
import html as html_lib
import json
import re
import shutil
import sys

ROOT = Path(__file__).resolve().parent
SRC_DIR = ROOT / "src"
DIST_DIR = ROOT / "dist"
sys.path.insert(0, str(ROOT))

from content.articles import ABOUT_PAGES, ARTICLES, BLOG_TAGS, BRANDS_PAGES, CONTACT_PAGES, GUIDE_PAGES, LANDING_EDITORIAL, LANDING_OVERVIEW, PRIVACY_PAGES, TERMS_PAGES, WRAPPED_PAGES  # noqa: E402
from content.calculators import CALCULATORS, CALC_HUB  # noqa: E402

FAVICON_DATA_URI = (
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E"
    "%3Crect width='64' height='64' rx='32' fill='%231C1917'/%3E"
    "%3Cpath d='M16 42 A18 18 0 1 1 48 42' fill='none' stroke='%23C84B28' stroke-width='3.6' stroke-linecap='round'/%3E"
    "%3Cpath d='M22 44 V26 L32 36 L42 26 V44' fill='none' stroke='%23EAE8E1' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/%3E"
    "%3Ccircle cx='46' cy='21' r='3.5' fill='%23C84B28'/%3E%3C/svg%3E"
)

OG_COVER_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#EAE8E1"/>
  <rect x="40" y="40" width="1120" height="550" fill="#EFEDE6" stroke="#1C1917" stroke-opacity="0.20" stroke-dasharray="6 6" stroke-width="2"/>
  <rect x="84" y="86" width="56" height="4" fill="#C84B28"/>
  <text x="84" y="200" fill="#1C1917" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="80" font-weight="600" letter-spacing="-2">MyAutoStats</text>
  <text x="84" y="258" fill="#57534E" font-family="JetBrains Mono, ui-monospace, monospace" font-size="18" font-weight="500" letter-spacing="3">CAR TELEMETRY · HYBRID ANALYTICS · 100% LOCAL CSV</text>
  <text x="84" y="342" fill="#44403C" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="28">Turn connected-car CSV trip exports into fuel, seasonal &amp; route insights.</text>
  <rect x="84" y="422" width="290" height="96" fill="#EAE8E1" stroke="#A8A29E" stroke-dasharray="4 4" stroke-width="1.5"/>
  <text x="112" y="460" fill="#57534E" font-family="JetBrains Mono, ui-monospace, monospace" font-size="14" letter-spacing="2">WEIGHTED FUEL</text>
  <text x="112" y="500" fill="#5F6E2A" font-family="JetBrains Mono, ui-monospace, monospace" font-size="34" font-weight="600">4.82 l/100km</text>
  <rect x="398" y="422" width="290" height="96" fill="#EAE8E1" stroke="#A8A29E" stroke-dasharray="4 4" stroke-width="1.5"/>
  <text x="426" y="460" fill="#57534E" font-family="JetBrains Mono, ui-monospace, monospace" font-size="14" letter-spacing="2">PRIVACY FIRST</text>
  <text x="426" y="500" fill="#1C1917" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="30" font-weight="600">100% Browser</text>
  <text x="1116" y="548" text-anchor="end" fill="#C84B28" font-family="JetBrains Mono, ui-monospace, monospace" font-size="20" font-weight="600">myautostats.com</text>
</svg>
"""


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def load_config() -> dict:
    cfg_path = ROOT / "site_config.json"
    if cfg_path.exists():
        return json.loads(read_text(cfg_path))
    return {"baseUrl": "https://myautostats.com", "adsenseClientId": "", "gtmId": ""}


def esc(s: str) -> str:
    return html_lib.escape(str(s), quote=True)


def annotate_tables_for_mobile(html_str: str) -> str:
    """Inject data-label attributes from <th> headers onto <tbody> <td> cells for zero-scroll mobile card tables."""
    if "<table" not in html_str:
        return html_str

    def _strip_tags(s: str) -> str:
        txt = re.sub(r"<[^>]+>", "", s)
        return re.sub(r"\s+", " ", html_lib.unescape(txt)).strip()

    def _transform_table(m: re.Match) -> str:
        tbl = m.group(0)
        thead_m = re.search(r"<thead\b[^>]*>(.*?)</thead>", tbl, re.DOTALL | re.IGNORECASE)
        if not thead_m:
            return tbl
        headers = [_strip_tags(h) for h in re.findall(r"<th\b[^>]*>(.*?)</th>", thead_m.group(1), re.DOTALL | re.IGNORECASE)]
        if not headers:
            return tbl

        def _transform_tbody(bm: re.Match) -> str:
            tbody = bm.group(0)

            def _transform_tr(rm: re.Match) -> str:
                tr = rm.group(0)
                col_idx = 0

                def _add_label(dm: re.Match) -> str:
                    nonlocal col_idx
                    open_tag = dm.group(0)
                    label = headers[col_idx] if col_idx < len(headers) else ""
                    col_idx += 1
                    if not label or "data-label=" in open_tag:
                        return open_tag
                    return open_tag[:-1] + f' data-label="{esc(label)}">'

                return re.sub(r"<td\b[^>]*>", _add_label, tr, flags=re.IGNORECASE)

            return re.sub(r"<tr\b[^>]*>.*?</tr>", _transform_tr, tbody, flags=re.DOTALL | re.IGNORECASE)

        return re.sub(r"<tbody\b[^>]*>.*?</tbody>", _transform_tbody, tbl, flags=re.DOTALL | re.IGNORECASE)

    return re.sub(r"<table\b[^>]*>.*?</table>", _transform_table, html_str, flags=re.DOTALL | re.IGNORECASE)


def build_csp(cfg: dict, is_editorial: bool = False, allow_inline_script: bool = False) -> str:
    script_srcs = ["'self'", "https://cdn.jsdelivr.net"]
    style_srcs = ["'self'", "'unsafe-inline'"]
    font_srcs = ["'self'", "data:"]
    adsense_id = (cfg.get("adsenseClientId") or "").strip()
    gtm_id = (cfg.get("gtmId") or "").strip()
    if allow_inline_script or adsense_id or gtm_id:
        script_srcs.append("'unsafe-inline'")
    if adsense_id or gtm_id:
        script_srcs.append("'unsafe-eval'")

    connect_srcs = [] if allow_inline_script else ["'self'"]
    frame_srcs = [] if allow_inline_script else ["'self'"]
    img_srcs = ["'self'", "data:", "blob:"]

    if adsense_id:
        for host in (
            "https://pagead2.googlesyndication.com",
            "https://*.googlesyndication.com",
            "https://fundingchoicesmessages.google.com",
            "https://www.googletagservices.com",
            "https://adservice.google.com",
            "https://*.adtrafficquality.google",
            "https://*.doubleclick.net",
            "https://*.googleadservices.com",
            "https://partner.googleadservices.com",
            "https://*.gstatic.com",
            "https://www.google.com",
            "https://*.google.com",
        ):
            if host not in script_srcs:
                script_srcs.append(host)
        for host in (
            "https://fundingchoicesmessages.google.com",
            "https://*.googlesyndication.com",
            "https://*.gstatic.com",
        ):
            if host not in style_srcs:
                style_srcs.append(host)
        if "https://*.gstatic.com" not in font_srcs:
            font_srcs.append("https://*.gstatic.com")
        for host in (
            "https://pagead2.googlesyndication.com",
            "https://*.googlesyndication.com",
            "https://fundingchoicesmessages.google.com",
            "https://adservice.google.com",
            "https://*.adtrafficquality.google",
            "https://*.doubleclick.net",
            "https://*.googleadservices.com",
            "https://*.gstatic.com",
            "https://www.google.com",
            "https://*.google.com",
        ):
            if host not in connect_srcs:
                connect_srcs.append(host)
        for host in (
            "https://googleads.g.doubleclick.net",
            "https://*.doubleclick.net",
            "https://*.googlesyndication.com",
            "https://fundingchoicesmessages.google.com",
            "https://*.adtrafficquality.google",
            "https://*.googleadservices.com",
            "https://www.google.com",
            "https://*.google.com",
        ):
            if host not in frame_srcs:
                frame_srcs.append(host)
        if "https:" not in img_srcs:
            img_srcs.append("https:")

    if gtm_id:
        for host in ("https://www.googletagmanager.com", "https://*.gstatic.com"):
            if host not in script_srcs:
                script_srcs.append(host)
        if "https://www.googletagmanager.com" not in frame_srcs:
            frame_srcs.append("https://www.googletagmanager.com")
        for host in (
            "https://www.googletagmanager.com",
            "https://www.google-analytics.com",
            "https://*.google-analytics.com",
            "https://*.analytics.google.com",
            "https://*.gstatic.com",
        ):
            if host not in connect_srcs:
                connect_srcs.append(host)
        if "https:" not in img_srcs:
            img_srcs.append("https:")

    connect_part = " ".join(connect_srcs) if connect_srcs else "'none'"
    frame_part = f" frame-src {' '.join(frame_srcs)};" if frame_srcs else ""
    default_part = "'none'" if allow_inline_script else "'self'"
    base_part = "'none'" if allow_inline_script else "'self'"
    form_part = "'self' https:" if adsense_id and not allow_inline_script else "'none'"
    return (
        f"default-src {default_part}; "
        f"script-src {' '.join(script_srcs)}; "
        f"style-src {' '.join(style_srcs)}; "
        f"font-src {' '.join(font_srcs)}; "
        f"img-src {' '.join(img_srcs)}; "
        f"connect-src {connect_part};{frame_part} "
        f"object-src 'none'; base-uri {base_part}; form-action {form_part}"
    )


def minify_css(css: str) -> str:
    css = re.sub(r"/\*[\s\S]*?\*/", "", css)
    css = re.sub(r"\s+", " ", css)
    css = re.sub(r"\s*([{}:;,>~])\s*", r"\1", css)
    return css.replace(";}", "}").strip()


def minify_js_safe(code: str) -> str:
    """ASI-safe JS minifier: strips comments & leading/trailing indentation while preserving strings, template literals, and regexes."""
    out = []
    i = 0
    n = len(code)
    last_sig = ""
    regex_prev = set("=(:,[!&|?{};~+-*%^<>")
    while i < n:
        ch = code[i]
        if ch in ('"', "'"):
            q = ch
            out.append(ch)
            i += 1
            while i < n:
                c = code[i]
                out.append(c)
                if c == "\\" and i + 1 < n:
                    i += 1
                    out.append(code[i])
                elif c == q:
                    i += 1
                    break
                i += 1
            last_sig = q
            continue
        if ch == "`":
            out.append(ch)
            i += 1
            depth = 0
            while i < n:
                c = code[i]
                out.append(c)
                if c == "\\" and i + 1 < n:
                    i += 1
                    out.append(code[i])
                elif c == "$" and i + 1 < n and code[i + 1] == "{":
                    i += 1
                    out.append("{")
                    depth += 1
                elif c == "}" and depth > 0:
                    depth -= 1
                elif c == "`" and depth == 0:
                    i += 1
                    break
                i += 1
            last_sig = "`"
            continue
        if ch == "/" and i + 1 < n:
            nxt = code[i + 1]
            if nxt == "/":
                i += 2
                while i < n and code[i] != "\n":
                    i += 1
                continue
            if nxt == "*":
                i += 2
                while i + 1 < n and not (code[i] == "*" and code[i + 1] == "/"):
                    i += 1
                i += 2
                continue
            if last_sig == "" or last_sig in regex_prev or (last_sig.isalpha() and "".join(out[-7:]).endswith("return ")):
                out.append(ch)
                i += 1
                in_class = False
                while i < n:
                    c = code[i]
                    out.append(c)
                    if c == "\\" and i + 1 < n:
                        i += 1
                        out.append(code[i])
                    elif c == "[":
                        in_class = True
                    elif c == "]":
                        in_class = False
                    elif c == "/" and not in_class:
                        i += 1
                        break
                    elif c == "\n":
                        i += 1
                        break
                    i += 1
                last_sig = "/"
                continue
        out.append(ch)
        if not ch.isspace():
            last_sig = ch
        i += 1
    lines = [line.strip() for line in "".join(out).splitlines()]
    return "\n".join(line for line in lines if line)


def build_htaccess(cfg: dict) -> str:
    csp = build_csp(cfg, is_editorial=True, allow_inline_script=False)
    return (
        "ErrorDocument 404 /404.html\n"
        "<IfModule mod_rewrite.c>\n"
        "  RewriteEngine On\n"
        "  # Strip explicit index.html only when requested by client (THE_REQUEST avoids DirectoryIndex loop)\n"
        "  RewriteCond %{THE_REQUEST} \\s/+index\\.html[\\s?] [NC]\n"
        "  RewriteRule ^index\\.html$ https://myautostats.com/pl/ [R=301,L]\n"
        "  RewriteCond %{THE_REQUEST} \\s/+(.+/)index\\.html[\\s?] [NC]\n"
        "  RewriteRule ^(.+/)index\\.html$ https://myautostats.com/$1 [R=301,L]\n"
        "  # Root / on any host or scheme -> single-hop 301 to canonical /pl/ (prevents / vs /pl/ duplicate)\n"
        "  RewriteRule ^$ https://myautostats.com/pl/ [R=301,L]\n"
        "  # Empty /tag/ parent directories -> single-hop 301 to blog hub (prevents 403)\n"
        "  RewriteRule ^pl/analizy/tag/?$ https://myautostats.com/pl/analizy/ [R=301,L]\n"
        "  RewriteRule ^en/insights/tag/?$ https://myautostats.com/en/insights/ [R=301,L]\n"
        "  # Enforce trailing slash on existing directories before host/scheme rules (single-hop 301 even from http://www.)\n"
        "  RewriteCond %{REQUEST_FILENAME} -d\n"
        "  RewriteRule ^(.*[^/])$ https://myautostats.com/$1/ [R=301,L]\n"
        "  RewriteCond %{HTTP_HOST} ^www\\.myautostats\\.com$ [NC]\n"
        "  RewriteRule ^(.*)$ https://myautostats.com/$1 [R=301,L]\n"
        "  RewriteCond %{HTTPS} !=on\n"
        "  RewriteCond %{HTTP:X-Forwarded-Proto} !https [NC]\n"
        "  RewriteRule ^(.*)$ https://myautostats.com/$1 [R=301,L]\n"
        "</IfModule>\n"
        "<IfModule mod_headers.c>\n"
        "  Header unset Content-Security-Policy\n"
        "  Header always unset Content-Security-Policy\n"
        f'  Header set Content-Security-Policy "{csp}; frame-ancestors \'self\' https://adsense.google.com https://googleads.g.doubleclick.net https://*.google.com"\n'
        '  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"\n'
        '  Header always set X-Content-Type-Options "nosniff"\n'
        '  Header always set Referrer-Policy "strict-origin-when-cross-origin"\n'
        '  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()"\n'
        '  <Files "myautostats.html">\n'
        '    Header always set X-Robots-Tag "noindex, nofollow"\n'
        '    Header unset Content-Security-Policy\n'
        '    Header always set Content-Security-Policy "default-src \'none\'; script-src \'self\' \'unsafe-inline\' https://cdn.jsdelivr.net; style-src \'self\' \'unsafe-inline\'; font-src \'self\' data:; img-src \'self\' data: blob:; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'"\n'
        "  </Files>\n"
        '  <FilesMatch "\\.(js|css|svg|png|jpg|jpeg|webp|woff2)$">\n'
        '    Header set Cache-Control "public, max-age=31536000, immutable"\n'
        "  </FilesMatch>\n"
        '  <Files "sw.js">\n'
        '    Header set Cache-Control "no-cache, no-store, must-revalidate"\n'
        "  </Files>\n"
        '  <FilesMatch "^manifest(-en)?\\.webmanifest$">\n'
        '    Header set Cache-Control "public, max-age=3600, must-revalidate"\n'
        "  </FilesMatch>\n"
        '  <FilesMatch "\\.(html|xml)$">\n'
        '    Header set Cache-Control "public, max-age=0, must-revalidate"\n'
        "  </FilesMatch>\n"
        "</IfModule>\n"
        "AddType application/manifest+json .webmanifest\n"
        "<IfModule mod_deflate.c>\n"
        "  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript application/json image/svg+xml\n"
        "</IfModule>\n"
        "<IfModule mod_expires.c>\n"
        "  ExpiresActive On\n"
        "  ExpiresByType text/css \"access plus 1 year\"\n"
        "  ExpiresByType application/javascript \"access plus 1 year\"\n"
        "  ExpiresByType image/svg+xml \"access plus 1 year\"\n"
        "  ExpiresByType image/png \"access plus 1 year\"\n"
        "  ExpiresByType image/jpeg \"access plus 1 year\"\n"
        "  ExpiresByType image/webp \"access plus 1 year\"\n"
        "  ExpiresByType text/html \"access plus 0 seconds\"\n"
        "</IfModule>\n"
    )


def gtm_head_snippet(cfg: dict) -> str:
    gtm_id = (cfg.get("gtmId") or "").strip()
    if not gtm_id:
        return ""
    # Google Consent Mode v2 (Advanced): default denied for EEA/UK/CH before GTM loads.
    # Funding Choices CMP (AdSense EU GDPR) updates these signals on pages with adsbygoogle.js.
    consent_v2 = (
        "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}"
        "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',"
        "analytics_storage:'denied',wait_for_update:500,"
        "region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT',"
        "'LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH']});"
        "gtag('set','url_passthrough',true);gtag('set','ads_data_redaction',true);</script>\n"
    )
    return (
        consent_v2
        + "<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':"
        "new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],"
        "j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src="
        "'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);"
        f"}})(window,document,'script','dataLayer','{esc(gtm_id)}');</script>"
    )


def gtm_body_noscript(cfg: dict) -> str:
    gtm_id = (cfg.get("gtmId") or "").strip()
    if not gtm_id:
        return ""
    return (
        f'<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={esc(gtm_id)}" '
        'height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>'
    )


def has_active_ad_slots(cfg: dict) -> bool:
    client = (cfg.get("adsenseClientId") or "").strip()
    if not client:
        return False
    slots = cfg.get("adsenseSlots") or {}
    return any(str(v or "").strip().isdigit() for v in slots.values())


def render_ad_slot(cfg: dict, slot_key: str, lang: str, variant: str = "in-article") -> str:
    """Emit a CLS-safe manual AdSense slot only when a real numeric data-ad-slot is configured."""
    client = (cfg.get("adsenseClientId") or "").strip()
    slot_id = str((cfg.get("adsenseSlots") or {}).get(slot_key, "")).strip()
    if not client or not slot_id.isdigit():
        return ""
    lbl = "Reklama" if lang == "pl" else "Advertisement"
    safe_var = "horizontal" if variant == "horizontal" else "in-article"
    ad_fmt = "auto" if safe_var == "horizontal" else "fluid"
    layout_attr = ' data-ad-layout="in-article"' if safe_var == "in-article" else ""
    return (
        f'<aside class="ad-slot ad-slot--{safe_var}" aria-label="{esc(lbl)}">'
        f'<span class="ad-slot-label">{esc(lbl)}</span>'
        f'<ins class="adsbygoogle" data-ad-client="{esc(client)}" data-ad-slot="{esc(slot_id)}"'
        f' data-ad-format="{ad_fmt}"{layout_attr} data-full-width-responsive="true"></ins>'
        f'</aside>'
    )


def inject_article_ad_slots(body_html: str, cfg: dict, lang: str) -> str:
    """Insert mid-article manual slot before 3rd <h2> (if >=4 sections) and end slot after prose."""
    mid_slot = render_ad_slot(cfg, "articleMid", lang, variant="in-article")
    end_slot = render_ad_slot(cfg, "articleEnd", lang, variant="horizontal")
    out = body_html
    if mid_slot:
        h2_positions = [m.start() for m in re.finditer(r"<h2\b", out, flags=re.IGNORECASE)]
        if len(h2_positions) >= 4:
            pos = h2_positions[2]
            out = out[:pos] + mid_slot + "\n" + out[pos:]
    if end_slot:
        out = out + "\n" + end_slot
    return out


def replace_calc_ad_slots(body_html: str, cfg: dict, lang: str) -> str:
    """Replace placeholder .ad-slot divs in calculator bodies with configured manual slots."""
    pattern = re.compile(r'<div class="ad-slot"[^>]*></div>')
    idx = 0

    def _repl(_m: re.Match) -> str:
        nonlocal idx
        idx += 1
        if idx == 1:
            return render_ad_slot(cfg, "calcMid", lang, variant="in-article")
        return render_ad_slot(cfg, "calcEnd", lang, variant="horizontal")

    return pattern.sub(_repl, body_html)


def analytics_snippet(cfg: dict, include_adsense: bool = True) -> str:
    parts = []
    adsense_id = (cfg.get("adsenseClientId") or "").strip()
    if adsense_id and include_adsense:
        parts.append(
            f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={esc(adsense_id)}" crossorigin="anonymous"></script>'
        )
    return "\n".join(parts)


def _wrap_svg_lines(text: str, max_chars: int = 38, max_lines: int = 3) -> list[str]:
    """Word-wrap text into at most max_lines lines, preferring slightly longer last line over ellipsis truncation."""
    words = text.split()
    if not words:
        return []
    lines: list[str] = []
    cur = ""
    for i, w in enumerate(words):
        cand = f"{cur} {w}".strip()
        if len(cand) <= max_chars or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
            if len(lines) == max_lines - 1:
                tail = " ".join(words[i:])
                cur = tail
                break
    if cur:
        lines.append(cur)
    return lines[:max_lines]


def _extract_article_kpi_cards(loc: dict, lang: str) -> list[tuple[str, str, str]]:
    """Extract up to 3 real KPI cards (label, value, sub) from article body_html .rkpi blocks without mid-word truncation."""
    body = loc.get("body_html") or ""
    cards: list[tuple[str, str, str]] = []
    for m in re.finditer(r'<div class="rkpi">(.*?)</div>', body, re.DOTALL):
        blk = m.group(1)
        lbl_m = re.search(r'class="rkpi-lbl"[^>]*>(.*?)</span>', blk, re.DOTALL)
        val_m = re.search(r'class="rkpi-val"[^>]*>(.*?)</span>', blk, re.DOTALL)
        sub_m = re.search(r'class="rkpi-sub"[^>]*>(.*?)</span>', blk, re.DOTALL)
        if lbl_m and val_m:
            lbl = re.sub(r"\s+", " ", html_lib.unescape(re.sub(r"<[^>]+>", " ", lbl_m.group(1)))).strip()
            val = re.sub(r"\s+", " ", html_lib.unescape(re.sub(r"<[^>]+>", " ", val_m.group(1)))).strip()
            sub = re.sub(r"\s+", " ", html_lib.unescape(re.sub(r"<[^>]+>", " ", sub_m.group(1)))).strip() if sub_m else ""
            cards.append((lbl, val, sub))
        if len(cards) == 3:
            break
    if not cards:
        if lang == "pl":
            cards = [
                ("METODOLOGIA", "ΣL / Σkm × 100", "Średnia ważona dystansem"),
                ("PRYWATNOŚĆ", "100% lokalnie", "Zero wysyłki CSV na serwer"),
                ("ŹRÓDŁO", "Dane i normy", "Bez domysłów katalogowych"),
            ]
        else:
            cards = [
                ("METHODOLOGY", "ΣL / Σkm × 100", "Distance-weighted average"),
                ("PRIVACY", "100% Local", "Zero CSV server uploads"),
                ("SOURCE", "Verified Data", "Real logs & engineering specs"),
            ]
    return cards


def render_article_visual_svg(art: dict, lang: str) -> str:
    """Generate a crisp 1200x630 editorial summary visual or data-driven chart SVG for top reports."""
    pl_slug = (art.get("pl") or {}).get("slug", "")
    try:
        from content import charts as _charts
    except ImportError:
        import charts as _charts
    data_svg = _charts.render_top_chart_svg(pl_slug, lang)
    if data_svg is not None:
        return data_svg
    loc = art[lang]
    tag = (loc.get("tag") or "MyAutoStats").upper()
    raw_title = loc["title"]
    if len(raw_title) > 92:
        title_size, title_max_chars, line_step = 34, 52, 44
    elif len(raw_title) > 70:
        title_size, title_max_chars, line_step = 38, 46, 48
    else:
        title_size, title_max_chars, line_step = 42, 40, 52
    title_lines = _wrap_svg_lines(raw_title, max_chars=title_max_chars, max_lines=3)
    if max((len(l) for l in title_lines), default=0) > title_max_chars + 4:
        title_size = max(30, title_size - 4)
    cards = _extract_article_kpi_cards(loc, lang)
    updated = art.get("updated") or art.get("published") or ""
    subtitle_meta = (
        f"MYAUTOSTATS · RAPORT REDAKCYJNY · {updated}"
        if lang == "pl"
        else f"MYAUTOSTATS · EDITORIAL REPORT · {updated}"
    )

    title_svg = []
    if len(title_lines) == 1:
        y0 = 220
    elif len(title_lines) == 2:
        y0 = 194
    else:
        y0 = 170
    for idx, line in enumerate(title_lines):
        y = y0 + idx * line_step
        title_svg.append(
            f'  <text x="80" y="{y}" fill="#1C1917" font-family="IBM Plex Sans, system-ui, -apple-system, sans-serif" '
            f'font-size="{title_size}" font-weight="700" letter-spacing="-0.6">{esc(line)}</text>'
        )

    card_colors = ["#5F6E2A", "#C84B28", "#9A6B16"]
    cards_svg = []
    card_w = 330
    gap = 25
    start_x = 80
    card_y = 336
    card_h = 178
    for i, (lbl, val, sub) in enumerate(cards[:3]):
        cx = start_x + i * (card_w + gap)
        col = card_colors[i % len(card_colors)]
        lbl_upper = lbl.upper()
        lbl_lines = _wrap_svg_lines(lbl_upper, max_chars=30, max_lines=2)
        if len(lbl_lines) == 2 and max(len(x) for x in lbl_lines) > 30:
            lbl_size = 10.5
        else:
            lbl_size = 12 if len(lbl_lines) == 2 else 12.5
        lbl_svg_parts = [
            f'  <text x="{cx + 22}" y="{card_y + 32 + li * 16}" fill="#57534E" font-family="JetBrains Mono, ui-monospace, monospace" font-size="{lbl_size}" font-weight="600" letter-spacing="0.5">{esc(ll)}</text>'
            for li, ll in enumerate(lbl_lines)
        ]

        if len(val) > 19:
            val_size = 20
        elif len(val) > 15:
            val_size = 24
        elif len(val) > 12:
            val_size = 28
        else:
            val_size = 32
        val_y = card_y + (94 if len(lbl_lines) == 2 else 88)

        sub_lines = _wrap_svg_lines(sub, max_chars=39, max_lines=2) if sub else []
        sub_size = 12.5 if max((len(x) for x in sub_lines), default=0) > 40 else 13.5
        sub_y0 = card_y + (132 if len(sub_lines) == 2 else 142)
        sub_svg_parts = [
            f'  <text x="{cx + 22}" y="{sub_y0 + si * 18}" fill="#57534E" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="{sub_size}">{esc(sl)}</text>'
            for si, sl in enumerate(sub_lines)
        ]

        cards_svg.append(
            f'  <rect x="{cx}" y="{card_y}" width="{card_w}" height="{card_h}" rx="14" fill="#F6F4EE" stroke="#1C1917" stroke-opacity="0.14" stroke-width="1.5"/>\n'
            f'  <rect x="{cx}" y="{card_y}" width="{card_w}" height="5" rx="2.5" fill="{col}"/>\n'
            + "\n".join(lbl_svg_parts) + "\n"
            + f'  <text x="{cx + 22}" y="{val_y}" fill="{col}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="{val_size}" font-weight="700">{esc(val)}</text>'
            + ("\n" + "\n".join(sub_svg_parts) if sub_svg_parts else "")
        )

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="{esc(loc['title'])}">
  <rect width="1200" height="630" fill="#EAE8E1"/>
  <rect x="36" y="36" width="1128" height="558" rx="22" fill="#EFEDE6" stroke="#1C1917" stroke-opacity="0.18" stroke-dasharray="6 6" stroke-width="1.5"/>
  <rect x="80" y="76" width="44" height="4" rx="2" fill="#C84B28"/>
  <text x="138" y="83" fill="#C84B28" font-family="JetBrains Mono, ui-monospace, monospace" font-size="15" font-weight="700" letter-spacing="2">{esc(tag)}</text>
  <text x="1120" y="83" text-anchor="end" fill="#78716C" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13" font-weight="500" letter-spacing="1.4">{esc(subtitle_meta)}</text>
{chr(10).join(title_svg)}
{chr(10).join(cards_svg)}
  <line x1="80" y1="542" x2="1120" y2="542" stroke="#1C1917" stroke-opacity="0.12" stroke-width="1"/>
  <text x="80" y="572" fill="#44403C" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="16" font-weight="600">Wojciech Latacz · MyAutoStats</text>
  <text x="1120" y="572" text-anchor="end" fill="#C84B28" font-family="JetBrains Mono, ui-monospace, monospace" font-size="16" font-weight="700">myautostats.com</text>
</svg>
"""


def seo_head_block(
    cfg: dict,
    *,
    lang: str,
    title: str,
    desc: str,
    canonical_path: str,
    alt_pl_path: str,
    alt_en_path: str,
    og_type: str = "website",
    json_ld: list[dict] | None = None,
    extra_scripts: str = "",
    include_hreflang: bool = True,
    article_meta: dict | None = None,
    og_image_path: str | None = None
) -> str:
    base = cfg["baseUrl"].rstrip("/")
    canonical = f"{base}{canonical_path}"
    pl_url = f"{base}{alt_pl_path}"
    en_url = f"{base}{alt_en_path}"
    og_img = f"{base}{og_image_path}" if og_image_path else f"{base}/assets/og-cover.png"
    og_img_type = "image/svg+xml" if og_img.endswith(".svg") else "image/png"
    locale = "pl_PL" if lang == "pl" else "en_US"

    hreflang_tags = (
        f'\n<link rel="alternate" hreflang="pl" href="{esc(pl_url)}">'
        f'\n<link rel="alternate" hreflang="en" href="{esc(en_url)}">'
        f'\n<link rel="alternate" hreflang="x-default" href="{esc(pl_url)}">'
        if include_hreflang
        else ""
    )

    article_tags = ""
    if og_type == "article" and article_meta:
        pub = article_meta.get("published") or ""
        upd = article_meta.get("updated") or pub
        sec = article_meta.get("section") or ""
        if pub:
            article_tags += f'\n<meta property="article:published_time" content="{esc(pub)}">'
        if upd:
            article_tags += f'\n<meta property="article:modified_time" content="{esc(upd)}">'
        if sec:
            article_tags += f'\n<meta property="article:section" content="{esc(sec)}">'
        article_tags += '\n<meta property="article:author" content="Wojciech Latacz">'

    adsense_id = (cfg.get("adsenseClientId") or "").strip()
    adsense_meta = f'\n<meta name="google-adsense-account" content="{esc(adsense_id)}">' if adsense_id else ""

    ld_tags = ""
    if json_ld:
        for obj in json_ld:
            ld_tags += f'\n<script type="application/ld+json">{json.dumps(obj, ensure_ascii=False)}</script>'

    return f"""<meta name="description" content="{esc(desc)}">{adsense_meta}
<link rel="canonical" href="{esc(canonical)}">{hreflang_tags}
<meta property="og:site_name" content="MyAutoStats">
<meta property="og:type" content="{esc(og_type)}">{article_tags}
<meta property="og:locale" content="{locale}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:image" content="{esc(og_img)}">
<meta property="og:image:type" content="{esc(og_img_type)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{esc(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{esc(og_img)}">
<meta name="twitter:image:alt" content="{esc(title)}">{ld_tags}
{extra_scripts}""".strip()


def article_url(lang: str, slug: str) -> str:
    return f"/pl/analizy/{slug}/" if lang == "pl" else f"/en/insights/{slug}/"


def hub_url(lang: str) -> str:
    return "/pl/analizy/" if lang == "pl" else "/en/insights/"


def tag_url(lang: str, tag_slug: str) -> str:
    return f"/pl/analizy/tag/{tag_slug}/" if lang == "pl" else f"/en/insights/tag/{tag_slug}/"


def privacy_url(lang: str) -> str:
    return "/pl/prywatnosc/" if lang == "pl" else "/en/privacy/"


def terms_url(lang: str) -> str:
    return "/pl/regulamin/" if lang == "pl" else "/en/terms/"


def about_url(lang: str) -> str:
    return "/pl/o-projekcie/" if lang == "pl" else "/en/about/"


def contact_url(lang: str) -> str:
    return "/pl/kontakt/" if lang == "pl" else "/en/contact/"


def wrapped_url(lang: str) -> str:
    return "/pl/re-auto/" if lang == "pl" else "/en/re-auto/"


def faq_url(lang: str) -> str:
    return "/pl/faq/" if lang == "pl" else "/en/faq/"


def guide_url(lang: str) -> str:
    return "/pl/instrukcja/" if lang == "pl" else "/en/guide/"


def brands_url(lang: str) -> str:
    return "/pl/marki/" if lang == "pl" else "/en/brands/"


def calc_hub_url(lang: str) -> str:
    return "/pl/kalkulatory/" if lang == "pl" else "/en/calculators/"


def calc_url(lang: str, slug: str) -> str:
    return f"{calc_hub_url(lang)}{slug}/"


def rel_href(target_root_path: str, depth: int) -> str:
    prefix = "./" if depth == 0 else ("../" * depth)
    return prefix + target_root_path.lstrip("/")


def render_tag_bar_html(lang: str, depth: int, active_tag_id: str | None = None) -> str:
    lbl = "Tagi:" if lang == "pl" else "Tags:"
    all_lbl = "Wszystkie" if lang == "pl" else "All"
    all_cls = "tag-pill active" if active_tag_id is None else "tag-pill"
    pills = [
        f'<a class="{all_cls}" href="{esc(rel_href(hub_url(lang), depth))}">'
        f'<span>{esc(all_lbl)}</span><span class="tag-pill-count">{len(ARTICLES)}</span></a>'
    ]
    for tag_id, tinfo in BLOG_TAGS.items():
        count = sum(1 for a in ARTICLES if tag_id in a.get("tags", []))
        if count == 0:
            continue
        tloc = tinfo[lang]
        cls = "tag-pill active" if tag_id == active_tag_id else "tag-pill"
        href = rel_href(tag_url(lang, tloc["slug"]), depth)
        pills.append(
            f'<a class="{cls}" href="{esc(href)}">'
            f'<span>#{esc(tloc["label"])}</span><span class="tag-pill-count">{count}</span></a>'
        )
    return f'<nav class="tag-bar" aria-label="{esc("Tagi bloga" if lang == "pl" else "Blog tags")}"><span class="tag-bar-lbl">{esc(lbl)}</span>{"".join(pills)}</nav>'


def render_article_tags_html(art: dict, lang: str, depth: int) -> str:
    tag_ids = art.get("tags", [])
    if not tag_ids:
        return ""
    lbl = "Tagi:" if lang == "pl" else "Tags:"
    pills = []
    for tag_id in tag_ids:
        tinfo = BLOG_TAGS.get(tag_id)
        if not tinfo:
            continue
        tloc = tinfo[lang]
        href = rel_href(tag_url(lang, tloc["slug"]), depth)
        pills.append(f'<a class="tag-pill" href="{esc(href)}">#{esc(tloc["label"])}</a>')
    if not pills:
        return ""
    return f'<div class="art-tags"><span class="tag-bar-lbl">{esc(lbl)}</span>{"".join(pills)}</div>'


def render_article_cards_html(lang: str, depth: int, articles: list[dict] | None = None) -> str:
    more_lbl = "Czytaj analizę →" if lang == "pl" else "Read analysis →"
    cards = []
    for art in (ARTICLES if articles is None else articles):
        loc = art[lang]
        href = rel_href(article_url(lang, loc["slug"]), depth)
        cards.append(f"""
      <a class="art-card" href="{esc(href)}">
        <div class="art-meta">
          <span class="art-tag">{esc(loc["tag"])}</span>
          <span>{esc(art["published"])}</span>
          <span>· {esc(loc["read_time"])}</span>
        </div>
        <div class="art-card-title">{esc(loc["title"])}</div>
        <div class="art-card-desc">{esc(loc["meta_desc"])}</div>
        <div class="art-card-more">{esc(more_lbl)}</div>
      </a>""")
    return "\n".join(cards)


def render_landing_editorial_section(lang: str) -> str:
    ed = LANDING_EDITORIAL[lang]
    cards_html = "\n".join(
        f"""      <div class="landing-ed-card">
        <h3>{esc(c["title"])}</h3>
        <p>{esc(c["body"])}</p>
      </div>"""
        for c in ed["cards"]
    )
    faq_html = "\n".join(
        f"""      <div class="faq-item">
        <div class="faq-q">{esc(f["q"])}</div>
        <div class="faq-a">{esc(f["a"])}</div>
      </div>"""
        for f in ed["faq"]
    )
    return f"""
  <section class="landing-editorial" aria-labelledby="landing-ed-heading">
    <div class="landing-ed-head">
      <div class="landing-ed-eyebrow">{esc(ed["eyebrow"])}</div>
      <h2 class="landing-ed-title" id="landing-ed-heading">{esc(ed["title"])}</h2>
      <p class="landing-ed-intro">{esc(ed["intro"])}</p>
    </div>
    <div class="landing-ed-grid">
{cards_html}
    </div>
    <h2 class="landing-faq-title">{esc(ed["faq_title"])}</h2>
    <div class="landing-faq-grid">
{faq_html}
    </div>
  </section>"""


def render_landing_overview_section(lang: str) -> str:
    ov = LANDING_OVERVIEW[lang]
    cards_html = "\n".join(
        f"""      <div class="landing-ed-card">
        <h3>{esc(c["title"])}</h3>
        <p>{c["body"]}</p>
      </div>"""
        for c in ov["cards"]
    )
    return f"""
  <section class="landing-editorial" aria-labelledby="landing-ed-heading">
    <div class="landing-ed-head">
      <div class="landing-ed-eyebrow">{esc(ov["eyebrow"])}</div>
      <h2 class="landing-ed-title" id="landing-ed-heading">{esc(ov["title"])}</h2>
      <p class="landing-ed-intro">{esc(ov["intro"])}</p>
    </div>
    <div class="landing-ed-grid">
{cards_html}
    </div>
  </section>"""


def render_app_recent_reports_section(lang: str, depth: int = 1) -> str:
    heading = "Warto przeczytać przy analizie CSV" if lang == "pl" else "Recommended Reading for Your CSV Analysis"
    all_lbl = "Wszystkie raporty →" if lang == "pl" else "All reports →"
    read_lbl = "Czytaj raport →" if lang == "pl" else "Read report →"
    hub_href = rel_href(hub_url(lang), depth)
    items = []
    # Show distinct evergreen articles not already rendered in the landing grid (ARTICLES[:6]).
    for art in ARTICLES[6:9]:
        loc = art[lang]
        href = rel_href(article_url(lang, loc["slug"]), depth)
        items.append(f"""          <article class="recent-report-item">
            <div class="recent-report-meta">
              <span class="recent-report-tag">{esc(loc["tag"])}</span>
              <time datetime="{esc(art["published"])}">{esc(art["published"])}</time>
            </div>
            <h3 class="recent-report-title"><a href="{esc(href)}" style="text-decoration:none">{esc(loc["title"])}</a></h3>
            <p class="recent-report-summary">{esc(loc["meta_desc"])}</p>
            <span class="recent-report-link" aria-hidden="true">{esc(read_lbl)}</span>
          </article>""")
    return f"""      <section class="card recent-reports-card" aria-labelledby="recent-reports-heading">
        <div class="ctitle">
          <h2 class="ctitle-left" id="recent-reports-heading" style="margin:0">{esc(heading)}</h2>
          <a class="tbtn ghost" data-blog-link href="{esc(hub_href)}" style="text-decoration:none">{esc(all_lbl)}</a>
        </div>
        <div class="recent-reports-grid">
{chr(10).join(items)}
        </div>
      </section>"""


def render_landing_articles_section(lang: str, depth: int = 1) -> str:
    total = len(ARTICLES)
    sec_title = "Najnowsze analizy spalania z danych CSV" if lang == "pl" else "Latest Real-World Telemetry Studies"
    all_lbl = f"Wszystkie analizy ({total}) →" if lang == "pl" else f"All insights ({total}) →"
    faq_lbl = "FAQ — Najczęstsze pytania →" if lang == "pl" else "FAQ — Common questions →"
    hub_href = rel_href(hub_url(lang), depth)
    faq_href = rel_href(faq_url(lang), depth)
    brands_href = rel_href(brands_url(lang), depth)
    brands_lbl = "Marki CSV" if lang == "pl" else "Brands"
    overview_html = render_landing_overview_section(lang)
    return f"""{overview_html}
  <section class="landing-articles">
    <div class="landing-articles-head">
      <h2 class="landing-articles-title">{esc(sec_title)}</h2>
      <a class="landing-articles-all" href="{esc(hub_href)}">{esc(all_lbl)}</a>
    </div>
    <div class="articles-grid">
      {render_article_cards_html(lang, depth, articles=ARTICLES[:6])}
    </div>
    <div class="landing-articles-foot">
      <a class="tbtn" href="{esc(hub_href)}" style="text-decoration:none">{esc(all_lbl)}</a>
      <a class="tbtn ghost" href="{esc(faq_href)}" style="text-decoration:none">{esc(faq_lbl)}</a>
    </div>
  </section>"""


def render_editorial_shell(
    cfg: dict,
    *,
    lang: str,
    depth: int,
    title: str,
    desc: str,
    canonical_path: str,
    alt_pl_path: str,
    alt_en_path: str,
    body_inner_html: str,
    og_type: str = "website",
    json_ld: list[dict] | None = None,
    robots: str | None = None,
    include_adsense: bool = True,
    body_class: str = "",
    extra_body_scripts: str = "",
    article_meta: dict | None = None,
    og_image_path: str | None = None
) -> str:
    csp = build_csp(cfg, is_editorial=True)
    is_noindex = bool(robots and "noindex" in robots.lower())
    seo = seo_head_block(
        cfg,
        lang=lang,
        title=title,
        desc=desc,
        canonical_path=canonical_path,
        alt_pl_path=alt_pl_path,
        alt_en_path=alt_en_path,
        og_type=og_type,
        json_ld=json_ld,
        extra_scripts=analytics_snippet(cfg, include_adsense=include_adsense),
        include_hreflang=not is_noindex,
        article_meta=article_meta,
        og_image_path=og_image_path
    )
    app_href = rel_href("/pl/" if lang == "pl" else "/en/", depth)
    hub_href = rel_href(hub_url(lang), depth)
    calc_href = rel_href(calc_hub_url(lang), depth)
    faq_href = rel_href(faq_url(lang), depth)
    guide_href = rel_href(guide_url(lang), depth)
    guide_lbl = "Instrukcja" if lang == "pl" else "Guide"
    brands_href = rel_href(brands_url(lang), depth)
    brands_lbl = "Marki CSV" if lang == "pl" else "Brands"
    wrapped_href = rel_href(wrapped_url(lang), depth)
    about_href = rel_href(about_url(lang), depth)
    contact_href = rel_href(contact_url(lang), depth)
    priv_href = rel_href(privacy_url(lang), depth)
    terms_href = rel_href(terms_url(lang), depth)
    faq_on = " on" if canonical_path == faq_url(lang) else ""
    guide_on = " on" if canonical_path == guide_url(lang) else ""
    guide_nav_lbl = "Instrukcja" if lang == "pl" else "Guide"
    calc_on = " on" if canonical_path.startswith(calc_hub_url(lang)) else ""
    alt_pl_rel = rel_href(alt_pl_path, depth)
    alt_en_rel = rel_href(alt_en_path, depth)
    css_ver = cfg.get("_css_ver", "1")
    rel_css = f'{rel_href("/assets/style.css", depth)}?v={css_ver}'
    fonts_js_href = f'{rel_href("/assets/fonts.js", depth)}?v={cfg.get("_fonts_ver", "1")}'
    open_app_lbl = "Otwórz kokpit CSV" if lang == "pl" else "Open CSV Cockpit"
    hub_lbl = "Blog i raporty" if lang == "pl" else "Blog & Reports"
    calc_lbl = "Kalkulatory" if lang == "pl" else "Calculators"
    about_lbl = "O projekcie" if lang == "pl" else "About"
    contact_lbl = "Kontakt" if lang == "pl" else "Contact"
    priv_lbl = "Prywatność" if lang == "pl" else "Privacy"
    terms_lbl = "Regulamin" if lang == "pl" else "Terms"
    pl_on = " on" if lang == "pl" else ""
    en_on = " on" if lang == "en" else ""
    body_cls_attr = f' class="{esc(body_class)}"' if body_class else ""

    fuel_ico_svg = (
        '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/>'
        '<path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/>'
        '<line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>'
    )
    support_short_lbl = "Postaw kawę" if lang == "pl" else "Buy a coffee"
    support_top_title = "Postaw kawę dla My Auto Stats na buycoffee.to" if lang == "pl" else "Buy a coffee for My Auto Stats on buycoffee.to"
    support_full_lbl = "Wesprzyj projekt · postaw kawę" if lang == "pl" else "Support project · buy a coffee"

    mubi_footer = (
        '<a data-cta-loc="footer" href="https://polecam.mubi.pl/id-CZJV3E" target="_blank" rel="sponsored noopener noreferrer">'
        '<span>Porównaj OC/AC (Mubi · link polecający)</span><span class="footer-ext" aria-hidden="true">↗</span></a>'
        '<span class="footer-sep" aria-hidden="true">•</span>'
        if lang == "pl"
        else ""
    )
    cookies_lbl = "Ustawienia prywatności / Cookies" if lang == "pl" else "Privacy / Cookie settings"
    cookies_footer = (
        f'<span class="footer-sep" aria-hidden="true">•</span>\n'
        f'    <button type="button" class="footer-link-btn" data-consent-settings="1">{esc(cookies_lbl)}</button>'
        if include_adsense
        else ""
    )

    gtm_block = gtm_head_snippet(cfg)
    gtm_line = f"\n{gtm_block}" if gtm_block else ""
    gtm_ns = gtm_body_noscript(cfg)
    gtm_ns_line = f"\n{gtm_ns}" if gtm_ns else ""
    effective_robots = robots or "index, follow, max-image-preview:large, max-snippet:-1"
    robots_line = f'\n<meta name="robots" content="{esc(effective_robots)}">'
    ads_init_script = (
        f'\n<script defer src="{esc(rel_href("/assets/ads-init.js", depth))}?v={cfg.get("_ads_init_ver", "1")}"></script>'
        if include_adsense and has_active_ad_slots(cfg)
        else ""
    )

    return f"""<!DOCTYPE html>
<html lang="{lang}" data-theme="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">{robots_line}
<meta http-equiv="Content-Security-Policy" content="{esc(csp)}">{gtm_line}
<title>{esc(title)}</title>
{seo}
<link rel="icon" type="image/svg+xml" href="{FAVICON_DATA_URI}">
<link rel="manifest" href="/{'manifest-en.webmanifest' if lang == 'en' else 'manifest.webmanifest'}">
<meta name="theme-color" content="#1C1917">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<link rel="stylesheet" href="{esc(rel_css)}">
</head>
<body{body_cls_attr}>{gtm_ns_line}
<header class="topbar">
  <div class="topbar-inner">
    <a href="{esc(app_href)}" class="tbl" style="text-decoration:none">
      <div class="tlogo" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="22" height="22" fill="none">
          <path d="M8 27 A13 13 0 1 1 32 27" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>
          <path d="M12.5 29 V15.5 L20 23 L27.5 15.5 V29" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="30" cy="12" r="2.8" fill="#bd4a28"/>
        </svg>
      </div>
      <div class="tbl-text">
        <div class="ttitle">MyAutoStats</div>
        <div class="tsub">myautostats.com · info@myautostats.com</div>
      </div>
    </a>

    <nav class="topbar-actions" aria-label="{esc('Nawigacja główna' if lang == 'pl' else 'Primary navigation')}">
      <a href="{esc(wrapped_href)}" class="tbtn tbtn-wrapped" style="text-decoration:none">[re:auto]</a>
      <a href="{esc(calc_href)}" class="tbtn{calc_on}" style="text-decoration:none">{esc(calc_lbl)}</a>
      <a href="{esc(hub_href)}" class="tbtn tbtn-blog" style="text-decoration:none">{esc(hub_lbl)}</a>
      <a href="{esc(guide_href)}" class="tbtn{guide_on}" style="text-decoration:none">{esc(guide_nav_lbl)}</a>
      <a href="{esc(faq_href)}" class="tbtn{faq_on}" style="text-decoration:none">FAQ</a>
      <a href="{esc(app_href)}" class="tbtn primary" style="text-decoration:none">{esc(open_app_lbl)} →</a>
      <button type="button" class="tbtn icon-only theme-toggle-btn" data-theme-toggle="1" aria-label="Toggle theme" title="{esc('Motyw jasny / ciemny' if lang == 'pl' else 'Light / dark theme')}">
        <svg class="ico ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        <svg class="ico ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      </button>
      <div class="lang-switch">
        <a href="{esc(alt_pl_rel)}" class="lang-btn{pl_on}" style="text-decoration:none">PL</a>
        <a href="{esc(alt_en_rel)}" class="lang-btn{en_on}" style="text-decoration:none">EN</a>
      </div>
    </nav>
  </div>
</header>

<main class="content-wrap">
{annotate_tables_for_mobile(body_inner_html)}
</main>

<footer class="site-footer">
  <div class="footer-top-row">
    <div class="footer-credit">Created by <strong>Wojciech Latacz</strong></div>
    <div class="footer-support-actions">
      <a class="footer-support-btn" data-cta-loc="footer" href="https://buycoffee.to/autostats" target="_blank" rel="noopener noreferrer">{fuel_ico_svg}<span>{esc(support_full_lbl)}</span><span class="footer-ext" aria-hidden="true">↗</span></a>
    </div>
  </div>
  <div class="footer-links">
    <a href="{esc(app_href)}"><span>MyAutoStats CSV</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(wrapped_href)}"><span>[re:auto]</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(calc_href)}"><span>{esc(calc_lbl)}</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(brands_href)}"><span>{esc(brands_lbl)}</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(hub_href)}"><span>{esc(hub_lbl)}</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(faq_href)}"><span>FAQ</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(guide_href)}"><span>{esc(guide_lbl)}</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(about_href)}"><span>{esc(about_lbl)}</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(contact_href)}"><span>{esc(contact_lbl)}</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(priv_href)}"><span>{esc(priv_lbl)}</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="{esc(terms_href)}"><span>{esc(terms_lbl)}</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    {mubi_footer}
    <a href="mailto:info@myautostats.com"><span>info@myautostats.com</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="https://www.linkedin.com/in/wlatacz" target="_blank" rel="noopener noreferrer"><span>LinkedIn</span><span class="footer-ext" aria-hidden="true">↗</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="https://github.com/wojtaczu" target="_blank" rel="noopener noreferrer"><span>GitHub</span><span class="footer-ext" aria-hidden="true">↗</span></a>{cookies_footer}
  </div>
</footer>
<script defer src="{esc(rel_href('/assets/theme-toggle.js', depth))}?v={cfg.get('_fonts_ver', '1')}"></script>{ads_init_script}{extra_body_scripts}
</body>
</html>
"""


MUBI_REFERRAL_URL = "https://polecam.mubi.pl/id-CZJV3E"

MUBI_CONTEXT_BY_ARTICLE = {
    "corolla-hybrid-annual-fuel-cost": (
        "Paliwo to tylko część rachunku — porównaj też OC/AC",
        "Przy przebiegu ok. 10 tys. km rocznie składka OC/AC potrafi zbliżyć się do połowy kosztu paliwa. W kilka minut zestawisz oferty ubezpieczycieli w Mubi (link polecający).",
        "Porównaj OC/AC w Mubi →",
        "article_annual_cost",
    ),
    "hybrid-vs-petrol-real-fuel-cost-break-even": (
        "Wyższa wartość hybrydy podnosi AC — sprawdź różnicę w składce",
        "Zanim policzysz punkt zwrotu wyłącznie na paliwie, porównaj realne oferty OC/AC dla obu wersji silnikowych w Mubi (link polecający).",
        "Sprawdź składki OC/AC →",
        "article_hev_breakeven",
    ),
    "ac-winter-tires-roof-box-fuel-consumption-impact": (
        "Optymalizujesz roczne koszty auta? Sprawdź też polisę OC/AC",
        "Poza oponami, klimatyzacją i boxem dachowym największą jednorazową oszczędnością w roku bywa zmiana polisy. Porównaj oferty w Mubi (link polecający).",
        "Porównaj OC/AC w Mubi →",
        "article_running_costs",
    ),
}

MUBI_CONTEXT_BY_CALC = {
    "tco-5yr": (
        "Policz realne OC/AC do swojego TCO zamiast zgadywać",
        "Wpisujesz powyżej szacunek składki? Sprawdź konkretne oferty ubezpieczycieli dla swojego modelu i miasta w Mubi (link polecający).",
        "Porównaj OC/AC w Mubi →",
        "calc_tco_5yr",
    ),
    "hev-breakeven": (
        "Sprawdź, czy droższe AC nie wydłuża punktu zwrotu",
        "Wyższa wartość fakturowa hybrydy oznacza wyższą sumę ubezpieczenia. Zestaw oferty OC/AC dla hybrydy i benzyny w Mubi (link polecający).",
        "Sprawdź składki OC/AC →",
        "calc_hev_breakeven",
    ),
}


def render_mubi_callout(title: str, sub: str, btn_label: str, cta_loc: str) -> str:
    return f"""
        <aside class="mubi-card" aria-label="Porównywarka OC/AC Mubi (link polecający)">
          <div class="mubi-card-body">
            <div class="mubi-head-line">
              <span class="mubi-badge">Link polecający · OC/AC</span>
              <span class="mubi-title">{esc(title)}</span>
            </div>
            <div class="mubi-sub">{esc(sub)}</div>
          </div>
          <div class="mubi-actions">
            <a class="mubi-btn" data-cta-loc="{esc(cta_loc)}" href="{MUBI_REFERRAL_URL}" target="_blank" rel="sponsored noopener noreferrer">{esc(btn_label)}</a>
          </div>
        </aside>"""


AFFILIATE_CONTEXT_BY_ARTICLE = {
    "on-board-computer-vs-fuel-pump-mpg-accuracy": (
        "obd2",
        "article_pump_accuracy",
        {
            "pl": (
                "Link polecający · OBD2",
                "Chcesz podejrzeć realną temperaturę silnika i korekty paliwowe?",
                "Podstawowy adapter OBD2 (np. Vgate iCar Pro lub OBDLink) pozwala odczytać dane live ze sterownika i sprawdzić, czy zawyżone spalanie wynika z krótkich tras, termostatu czy korekt LTFT.",
                "Zobacz adaptery OBD2 →",
            ),
            "en": (
                "Affiliate link · OBD2",
                "Want to check live coolant temp and fuel trims yourself?",
                "A reliable Bluetooth OBD2 adapter (e.g., Vgate iCar Pro or OBDLink) lets you read live ECU data and separate cold-start losses from thermostat or fuel-trim drift.",
                "Compare OBD2 adapters →",
            ),
        },
    ),
    "mytoyota-hybrid-coaching-guide": (
        "obd2",
        "article_mytoyota_coaching",
        {
            "pl": (
                "Link polecający · OBD2",
                "Aplikacja nie pokazuje temperatury baterii HV i silnika?",
                "Do głębszej diagnostyki hybrydy (napięcia ogniw, temperatura inwertera i płynu chłodzącego) przydaje się sprawdzony adapter OBD2 z obsługą aplikacji typu Hybrid Assistant / Car Scanner.",
                "Sprawdź adaptery OBD2 →",
            ),
            "en": (
                "Affiliate link · OBD2",
                "Missing HV battery and coolant temperatures in the app?",
                "For deeper hybrid diagnostics (cell voltages, inverter temp, and engine warm-up), pair a reliable OBD2 dongle with an app like Hybrid Assistant or Car Scanner.",
                "Browse OBD2 adapters →",
            ),
        },
    ),
    "hybrid-winter-vs-summer": (
        "tires",
        "article_winter_vs_summer",
        {
            "pl": (
                "Link polecający · Opony",
                "Część zimowego +16% to opory toczenia — sprawdź etykietę opon",
                "Przy porównywaniu opon zimowych i całorocznych zwróć uwagę na klasę efektywności paliwowej UE (różnica A vs C to realnie ok. 0,2–0,4 l/100 km na trasie).",
                "Porównaj opony w Oponeo →",
            ),
            "en": (
                "Affiliate link · Tires",
                "Part of the +16% winter gap is rolling resistance",
                "When shopping for winter or all-season tires, compare the EU rolling-resistance grade (class A vs C typically shifts highway burn by ~0.2–0.4 l/100 km).",
                "Compare winter tires →",
            ),
        },
    ),
    "ac-winter-tires-roof-box-fuel-consumption-impact": (
        "tires",
        "article_running_costs",
        {
            "pl": (
                "Link polecający · Opony",
                "Opony zimowe i ciśnienie to jeden z największych kosztów na 1 000 km",
                "Sprawdź klasy oporów toczenia dla swojego rozmiaru opon, zanim wymienisz komplet na kolejny sezon.",
                "Porównaj opony w Oponeo →",
            ),
            "en": (
                "Affiliate link · Tires",
                "Winter tires and pressure drive measurable fuel cost per 1,000 km",
                "Check rolling-resistance ratings and cold-weather grip for your tire size before replacing your next set.",
                "Compare tires →",
            ),
        },
    ),
    "hybrid-vs-petrol-real-fuel-cost-break-even": (
        "vin",
        "article_hev_breakeven",
        {
            "pl": (
                "Link polecający · Historia VIN",
                "Kupujesz używaną hybrydę? Najpierw zweryfikuj przebieg i szkody po VIN",
                "Oszczędność na paliwie znika przy jednej ukrytej naprawie powypadkowej. Zanim policzysz punkt zwrotu, sprawdź historię pojazdu.",
                "Sprawdź raport VIN →",
            ),
            "en": (
                "Affiliate link · VIN History",
                "Buying a used hybrid? Verify mileage and damage history first",
                "Years of fuel savings disappear with one undisclosed accident or rollback. Check the VIN history before trusting a break-even estimate.",
                "Check VIN history →",
            ),
        },
    ),
    "wltp-vs-epa-vs-real-world-fuel-consumption-guide": (
        "vin",
        "article_wltp_guide",
        {
            "pl": (
                "Link polecający · Historia VIN",
                "Porównujesz auta z rynku wtórnego? Zweryfikuj historię przed zakupem",
                "Katalogowe WLTP nie powie Ci, jak auto było eksploatowane ani czy nie miało szkód. Sprawdź historię przebiegu i zdarzeń po numerze VIN.",
                "Sprawdź raport VIN →",
            ),
            "en": (
                "Affiliate link · VIN History",
                "Shortlisting used cars? Verify vehicle history before buying",
                "Official WLTP/EPA figures cannot tell you whether a car had rolled-back mileage or prior repairs. Run a VIN history check before signing.",
                "Check VIN history →",
            ),
        },
    ),
}

AFFILIATE_CONTEXT_BY_CALC = {
    "pump-error": (
        "obd2",
        "calc_pump_error",
        {
            "pl": (
                "Link polecający · OBD2",
                "Błąd komputera przekracza 6–8%? Podejrzyj parametry live",
                "Jeśli dystrybutor stale odbiega od wskazań auta, adapter OBD2 pozwala sprawdzić korekty wtrysku paliwa i temperaturę roboczą silnika.",
                "Zobacz adaptery OBD2 →",
            ),
            "en": (
                "Affiliate link · OBD2",
                "Dashboard error above 6–8%? Inspect live ECU readings",
                "When pump measurements consistently diverge from the trip computer, an OBD2 adapter helps check fuel trims and engine operating temperature.",
                "Compare OBD2 adapters →",
            ),
        },
    ),
    "winter-short": (
        "tires",
        "calc_winter_short",
        {
            "pl": (
                "Link polecający · Opony",
                "Zimowy koszt paliwa rośnie też przez wyższe opory toczenia",
                "Poza krótkimi trasami na zimnym silniku wpływ mają mieszanka i klasa paliwowa opon. Porównaj etykiety UE przed zakupem kompletu.",
                "Porównaj opony w Oponeo →",
            ),
            "en": (
                "Affiliate link · Tires",
                "Winter fuel bills rise from tire rolling resistance too",
                "Beyond cold-engine short hops, tire compound and fuel-efficiency grade matter. Check EU/efficiency labels before your next replacement.",
                "Compare tires →",
            ),
        },
    ),
    "hev-breakeven": (
        "vin",
        "calc_hev_breakeven",
        {
            "pl": (
                "Link polecający · Historia VIN",
                "Liczysz opłacalność używanej hybrydy? Zweryfikuj numer VIN",
                "Przed zakupem sprawdź przebieg, pochodzenie i historię szkód, żeby realny koszt posiadania nie rozminął się z kalkulacją.",
                "Sprawdź raport VIN →",
            ),
            "en": (
                "Affiliate link · VIN History",
                "Running break-even on a used hybrid? Check the VIN first",
                "Verify recorded mileage, import trail, and accident claims before trusting a 5-year fuel-savings estimate on a used vehicle.",
                "Check VIN history →",
            ),
        },
    ),
}


def validate_affiliate_url(raw_url: str) -> str:
    url = str(raw_url or "").strip()
    if not url or not url.startswith("https://") or any(ch.isspace() for ch in url):
        return ""
    if len(url) < 12 or "." not in url[8:].split("/", 1)[0]:
        return ""
    return url


def render_affiliate_callout(
    cfg: dict,
    partner_key: str,
    lang: str,
    badge: str,
    title: str,
    sub: str,
    btn_label: str,
    cta_loc: str,
) -> str:
    """Emit a disclosed contextual affiliate card only when a real https:// URL is configured."""
    partner_cfg = (cfg.get("affiliates") or {}).get(partner_key) or {}
    url = validate_affiliate_url(partner_cfg.get(lang, ""))
    if not url:
        return ""
    safe_key = re.sub(r"[^a-z0-9_-]", "", str(partner_key).lower()) or "partner"
    return f"""
        <aside class="mubi-card affiliate-card affiliate-card--{safe_key}" aria-label="{esc(badge)}">
          <div class="mubi-card-body">
            <div class="mubi-head-line">
              <span class="mubi-badge affiliate-badge">{esc(badge)}</span>
              <span class="mubi-title">{esc(title)}</span>
            </div>
            <div class="mubi-sub">{esc(sub)}</div>
          </div>
          <div class="mubi-actions">
            <a class="mubi-btn affiliate-btn" data-affiliate-partner="{esc(safe_key)}" data-cta-loc="{esc(cta_loc)}" href="{esc(url)}" target="_blank" rel="sponsored noopener noreferrer">{esc(btn_label)}</a>
          </div>
        </aside>"""


def build_app_page(template_html: str, cfg: dict, lang: str, depth: int = 1, is_root: bool = False) -> str:
    css_pattern = re.compile(r"<!-- BUILD:CSS -->(.*?)<!-- /BUILD:CSS -->", re.DOTALL)
    js_pattern = re.compile(r"<!-- BUILD:JS -->(.*?)<!-- /BUILD:JS -->", re.DOTALL)
    seo_pattern = re.compile(r"<!-- BUILD:SEO_HEAD -->(.*?)<!-- /BUILD:SEO_HEAD -->", re.DOTALL)
    top_wrapped_pattern = re.compile(r"<!-- BUILD:TOP_WRAPPED_LINK -->(.*?)<!-- /BUILD:TOP_WRAPPED_LINK -->", re.DOTALL)
    top_blog_pattern = re.compile(r"<!-- BUILD:TOP_BLOG_LINK -->(.*?)<!-- /BUILD:TOP_BLOG_LINK -->", re.DOTALL)
    art_prev_pattern = re.compile(r"<!-- BUILD:ARTICLES_PREVIEW -->(.*?)<!-- /BUILD:ARTICLES_PREVIEW -->", re.DOTALL)
    app_mubi_pattern = re.compile(r"<!-- BUILD:APP_MUBI_SLOT -->(.*?)<!-- /BUILD:APP_MUBI_SLOT -->", re.DOTALL)
    app_recent_pattern = re.compile(r"<!-- BUILD:APP_RECENT_REPORTS -->(.*?)<!-- /BUILD:APP_RECENT_REPORTS -->", re.DOTALL)
    footer_links_pattern = re.compile(r"<!-- BUILD:FOOTER_SITE_LINKS -->(.*?)<!-- /BUILD:FOOTER_SITE_LINKS -->", re.DOTALL)

    if lang == "pl":
        title = "MyAutoStats — Realne spalanie z CSV (Toyota, Lexus, Volvo)"
        desc = "Zamień plik CSV (MyToyota, Lexus Link+, Volvo Cars) w lokalny kokpit ważonego spalania, energii (kWh), tras i sezonów. 100% w przeglądarce."
        canon = "/" if is_root else "/pl/"
        blog_lbl = "Blog i raporty"
        about_lbl = "O projekcie"
        contact_lbl = "Kontakt"
        priv_lbl = "Prywatność"
        guide_lbl = "Instrukcja"
        terms_lbl = "Regulamin"
    else:
        title = "MyAutoStats — Real Fuel Economy From Car CSV Logs"
        desc = "Turn MyToyota, Lexus Link+ & Volvo Cars CSV exports into a local cockpit for weighted fuel burn, energy (kWh), routes, and seasons."
        canon = "/en/"
        blog_lbl = "Blog & Reports"
        about_lbl = "About"
        contact_lbl = "Contact"
        priv_lbl = "Privacy"
        guide_lbl = "Guide"
        terms_lbl = "Terms"

    base = cfg["baseUrl"].rstrip("/")
    author_name = "Wojciech Latacz"
    currency = "PLN" if lang == "pl" else "EUR"
    canonical_path = "/pl/" if is_root else canon
    web_app_ld = [
        {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "MyAutoStats",
            "alternateName": "MyAutoStats.com",
            "url": f"{base}{canonical_path}",
            "inLanguage": lang
        },
        {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "MyAutoStats",
            "alternateName": ["MyAutoStats.com", "MyAutoStats CSV"],
            "url": f"{base}{canonical_path}",
            "applicationCategory": "UtilitiesApplication",
            "operatingSystem": "All",
            "inLanguage": lang,
            "description": desc,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": currency},
            "author": {"@type": "Person", "name": author_name, "url": "https://latacz.online/"}
        }
    ]

    seo_html = seo_head_block(
        cfg,
        lang=lang,
        title=title,
        desc=desc,
        canonical_path=canonical_path,
        alt_pl_path="/pl/",
        alt_en_path="/en/",
        json_ld=web_app_ld,
        extra_scripts=analytics_snippet(cfg, include_adsense=False)
    )

    css_ver = cfg.get("_css_ver", "1")
    js_ver = cfg.get("_js_ver", "1")
    rel_blog = rel_href(hub_url(lang), depth)
    rel_faq = rel_href(faq_url(lang), depth)
    rel_wrapped = rel_href(wrapped_url(lang), depth)
    rel_about = rel_href(about_url(lang), depth)
    rel_contact = rel_href(contact_url(lang), depth)
    rel_priv = rel_href(privacy_url(lang), depth)
    rel_terms = rel_href(terms_url(lang), depth)
    rel_css = f'{rel_href("/assets/style.css", depth)}?v={css_ver}'
    rel_js = f'{rel_href("/assets/app.js", depth)}?v={js_ver}'
    init_lang_attr = f' data-initial-lang="{lang}"'

    page = template_html
    page = page.replace(
        '<html lang="pl" data-theme="light">',
        f'<html lang="{lang}" data-theme="light"{init_lang_attr} data-multipage="true" data-depth="{depth}">',
        1
    )
    page = page.replace(
        '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">',
        '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">',
        1
    )
    page = re.sub(r"<title>.*?</title>", f"<title>{esc(title)}</title>", page, count=1)
    gtm_block = gtm_head_snippet(cfg)
    gtm_line = f"\n{gtm_block}" if gtm_block else ""
    page = re.sub(
        r'<meta http-equiv="Content-Security-Policy" content="[^"]*">',
        f'<meta http-equiv="Content-Security-Policy" content="{esc(build_csp(cfg, is_editorial=False))}">{gtm_line}',
        page,
        count=1
    )
    page = seo_pattern.sub(lambda _: seo_html, page)
    manifest_href = "/manifest-en.webmanifest" if lang == "en" else "/manifest.webmanifest"
    pwa_head = (
        f'<link rel="manifest" href="{manifest_href}">\n'
        '<meta name="theme-color" content="#1C1917">\n'
        '<meta name="mobile-web-app-capable" content="yes">\n'
        '<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">'
    )
    page = page.replace("<!-- BUILD:PWA_HEAD --><!-- /BUILD:PWA_HEAD -->", pwa_head, 1)
    page = css_pattern.sub(lambda _: f'<link rel="stylesheet" href="{esc(rel_css)}">', page)
    gtm_ns = gtm_body_noscript(cfg)
    if gtm_ns:
        page = page.replace("<body>", f"<body>\n{gtm_ns}", 1)

    top_wrapped_btn = (
        f'<a data-wrapped-link href="{esc(rel_wrapped)}" class="tbtn tbtn-wrapped" style="text-decoration:none">'
        f'<span>[re:auto]</span></a>'
    )
    page = top_wrapped_pattern.sub(lambda _: top_wrapped_btn, page)

    rel_calc_hub = rel_href(calc_hub_url(lang), 0 if is_root else depth)
    calc_nav_lbl = "Kalkulatory" if lang == "pl" else "Calculators"
    rel_brands = rel_href(brands_url(lang), 0 if is_root else depth)
    brands_nav_lbl = "Marki CSV" if lang == "pl" else "Brands"
    rel_guide = rel_href(guide_url(lang), 0 if is_root else depth)
    guide_nav_lbl = "Instrukcja" if lang == "pl" else "Guide"
    top_blog_btn = (
        f'<a data-calc-link href="{esc(rel_calc_hub)}" class="tbtn" style="text-decoration:none"><span>{esc(calc_nav_lbl)}</span></a>'
        f'<a data-guide-link href="{esc(rel_guide)}" class="tbtn" style="text-decoration:none"><span data-guide-txt>{esc(guide_nav_lbl)}</span></a>'
        f'<a data-blog-link data-hint-key="tabBlog" href="{esc(rel_blog)}" class="tbtn tbtn-blog" style="text-decoration:none">'
        f'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>'
        f'<span data-blog-txt>{esc(blog_lbl)}</span>'
        f'<span class="tab-ext-arrow" aria-hidden="true">↗</span></a>'
    )
    page = top_blog_pattern.sub(lambda _: top_blog_btn, page)

    preview_src_rel = rel_href(f"/assets/preview/cockpit-demo-{lang}.webp", 0 if is_root else depth)
    preview_ver = cfg.get(f"_preview_{lang}_ver", "1")
    if lang == "pl":
        pv_bar = "PODGLĄD KOKPITU · TRYB DEMO (FIKCYJNE TRASY)"
        pv_cta = "Uruchom interaktywne demo →"
        pv_alt = "Podgląd kokpitu MyAutoStats w Trybie Demo: licznik dystansu, wskaźnik ważonego spalania, 5 kart KPI i wykresy miesięczne"
        pv_cap = "Tak wygląda gotowa analiza 1 sekundę po wrzuceniu CSV — bez konta i bez reklam w kokpicie."
        pv_links = f'<a href="{esc(rel_guide)}">Instrukcja obsługi →</a> · <a href="{esc(rel_faq)}">FAQ</a> · <a href="{esc(rel_priv)}">Prywatność</a>'
    else:
        pv_bar = "LIVE COCKPIT PREVIEW · DEMO MODE (SYNTHETIC TRIPS)"
        pv_cta = "Launch interactive demo →"
        pv_alt = "MyAutoStats cockpit preview in Demo Mode showing odometer, distance-weighted fuel gauge, 5 KPI sparkline cards, and monthly charts"
        pv_cap = "What your analysis looks like 1 second after dropping a CSV — zero account, zero cockpit ads."
        pv_links = f'<a href="{esc(rel_guide)}">User guide →</a> · <a href="{esc(rel_faq)}">FAQ</a> · <a href="{esc(rel_priv)}">Privacy</a>'
    preview_block = (
        '<section class="landing-preview-row" aria-label="Cockpit preview">'
        '<div class="landing-preview-frame">'
        '<div class="landing-preview-bar">'
        f'<span class="landing-preview-bar-left"><span class="landing-preview-dot" aria-hidden="true"></span><span>{esc(pv_bar)}</span></span>'
        f'<button type="button" class="landing-preview-cta" data-onclick="MyAutoStats.app.loadDemoData()">{esc(pv_cta)}</button>'
        '</div>'
        f'<img class="landing-preview-img" src="{esc(preview_src_rel)}?v={esc(preview_ver)}" width="1200" height="807" loading="lazy" decoding="async" alt="{esc(pv_alt)}">'
        f'<div class="landing-preview-cap"><span>{esc(pv_cap)}</span><span>{pv_links}</span></div>'
        '</div>'
        '</section>'
    )
    page = page.replace("<!-- BUILD:APP_PREVIEW --><!-- /BUILD:APP_PREVIEW -->", preview_block, 1)

    articles_block = render_landing_articles_section(lang, 0 if is_root else depth)
    page = art_prev_pattern.sub(lambda _: articles_block, page)

    page = app_mubi_pattern.sub(lambda m: m.group(1), page)

    app_recent_block = render_app_recent_reports_section(lang, 0 if is_root else depth)
    page = app_recent_pattern.sub(lambda _: app_recent_block, page)

    mubi_app_footer = (
        '<a data-pl-only="true" data-cta-loc="footer" href="https://polecam.mubi.pl/id-CZJV3E" target="_blank" rel="sponsored noopener noreferrer">'
        '<span>Porównaj OC/AC (Mubi · link polecający)</span><span class="footer-ext" aria-hidden="true">↗</span></a>'
        '<span data-pl-only="true" class="footer-sep" aria-hidden="true">•</span>'
        if lang == "pl"
        else ""
    )
    footer_extra = (
        f'<a data-wrapped-link href="{esc(rel_wrapped)}"><span>[re:auto]</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'<a data-calc-link href="{esc(rel_calc_hub)}"><span>{esc(calc_nav_lbl)}</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'<a href="{esc(rel_brands)}"><span>{esc(brands_nav_lbl)}</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'<a data-blog-link href="{esc(rel_blog)}"><span data-blog-txt>{esc(blog_lbl)}</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'<a data-faq-link href="{esc(rel_faq)}"><span>FAQ</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'<a data-guide-link href="{esc(rel_guide)}"><span data-guide-txt>{esc(guide_lbl)}</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'<a data-about-link href="{esc(rel_about)}"><span data-about-txt>{esc(about_lbl)}</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'<a data-contact-link href="{esc(rel_contact)}"><span data-contact-txt>{esc(contact_lbl)}</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'<a data-priv-link href="{esc(rel_priv)}"><span data-priv-txt>{esc(priv_lbl)}</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'<a data-terms-link href="{esc(rel_terms)}"><span data-terms-txt>{esc(terms_lbl)}</span></a>'
        f'<span class="footer-sep" aria-hidden="true">•</span>'
        f'{mubi_app_footer}'
    )
    page = footer_links_pattern.sub(lambda _: footer_extra, page)

    page = page.replace('id="tab-blog-link" data-hint-key="tabBlog" href="./pl/analizy/"', f'id="tab-blog-link" data-hint-key="tabBlog" href="{esc(rel_blog)}"')
    page = page.replace('id="tab-faq-link" data-faq-link href="./pl/faq/"', f'id="tab-faq-link" data-faq-link href="{esc(rel_faq)}"')
    page = page.replace('id="mob-faq-link" data-faq-link href="./pl/faq/"', f'id="mob-faq-link" data-faq-link href="{esc(rel_faq)}"')
    page = page.replace('data-wrapped-link href="/pl/re-auto/"', f'data-wrapped-link href="{esc(rel_wrapped)}"')
    page = page.replace('href="https://myautostats.com/pl/prywatnosc/"', f'href="{esc(rel_priv)}"')
    page = page.replace('id="i-tab-blog">Blog i raporty<', f'id="i-tab-blog">{esc(blog_lbl)}<')

    boot_js = f'<script defer src="{esc(rel_js)}"></script>'
    page = js_pattern.sub(lambda _: boot_js, page)

    if lang == "en":
        en_swaps = [
            ('class="lang-btn on" data-lang="pl"', 'class="lang-btn" data-lang="pl"'),
            ('class="lang-btn" data-lang="en"', 'class="lang-btn on" data-lang="en"'),
            ('id="i-mob-support">Wesprzyj projekt<', 'id="i-mob-support">Support project<'),
            ('id="i-footer-support-txt">Wesprzyj projekt · postaw kawę<', 'id="i-footer-support-txt">Support project · buy a coffee<'),
            ('id="yc-support-txt">Wesprzyj projekt · postaw kawę<', 'id="yc-support-txt">Support project · buy a coffee<'),
            ('id="ov-support-slot" aria-label="Wsparcie projektu"', 'id="ov-support-slot" aria-label="Support the project"'),
            ('id="i-support-badge">Wsparcie projektu<', 'id="i-support-badge">Support the project<'),
            (
                'id="i-support-title">Paliwo policzone — wesprzyj darmowy rozwój MyAutoStats<',
                'id="i-support-title">Fuel numbers ready — help keep MyAutoStats 100% free &amp; local<'
            ),
            (
                'id="i-support-sub">Zero kont, zero paywalla i zero wysyłania plików CSV na serwer. Jeśli narzędzie okazało się pomocne, możesz symbolicznie wesprzeć rozwój projektu.<',
                'id="i-support-sub">Zero ads in the cockpit, zero accounts, zero tracking of your CSV files. If this tool saved you time, you can leave a voluntary tip to support hosting.<'
            ),
            ('<a class="mubi-btn" id="ov-mubi-btn" data-pl-only="true" data-cta-loc="cockpit" href="https://polecam.mubi.pl/id-CZJV3E" target="_blank" rel="sponsored noopener noreferrer">Porównaj OC/AC (Mubi · polecający) →</a>', ''),
            ('class="support-btn" id="ov-support-btn"', 'class="support-btn support-btn-primary" id="ov-support-btn"'),
            ('id="i-support-btn-txt">Wesprzyj projekt · postaw kawę<', 'id="i-support-btn-txt">Support project · buy a coffee<'),
            ('id="i-btn-reset-txt">Usuń CSV<', 'id="i-btn-reset-txt">Clear CSV<'),
            ('id="i-btn-back-cockpit" data-onclick="MyAutoStats.app.showAppView()">Wróć do kokpitu →<', 'id="i-btn-back-cockpit" data-onclick="MyAutoStats.app.showAppView()">Return to cockpit →<'),
            ('id="i-btn-clear-upload" data-onclick="MyAutoStats.app.clearAllDatabase()">Wyczyść bazę<', 'id="i-btn-clear-upload" data-onclick="MyAutoStats.app.clearAllDatabase()">Clear database<'),
            ('aria-label="Włącz / wyłącz dymki podpowiedzi"', 'aria-label="Toggle hint tooltips"'),
            ('title="Włącz / wyłącz dymki podpowiedzi"', 'title="Toggle hint tooltips"'),
            ('title="Motyw jasny / ciemny"', 'title="Light / dark theme"'),
            ('id="i-bsub">MyAutoStats · Telemetria CSV · 100% lokalnie<', 'id="i-bsub">MyAutoStats · Car CSV Telemetry · 100% Local<'),
            ('id="i-hero-title">Ile naprawdę pali Twoje auto?<', 'id="i-hero-title">How much fuel does your car really burn?<'),
            (
                'id="i-hero-lead">MyAutoStats to darmowy kokpit w przeglądarce: zamienia surowy plik CSV z historii przejazdów (MyToyota, Lexus Link+ oraz Volvo Cars; kolejne marki dodajemy ze zgłoszeń) w analizę spalania, energii (kWh), tras, sezonów i nawyków jazdy — w 1 sekundę, bez konta.<',
                'id="i-hero-lead">MyAutoStats is a free browser cockpit: turns raw trip-history CSV exports (MyToyota, Lexus Link+, and Volvo Cars; more brands added from user files) into fuel economy, energy (kWh), routes, seasons, and driving habits — in 1 second, no account.<'
            ),
            ('id="i-trust-1">Zero serwera · 100% lokalnie<', 'id="i-trust-1">Zero server · 100% local<'),
            ('id="i-trust-2">Sklejanie postojów i deduplikacja<', 'id="i-trust-2">Stop stitching &amp; deduplication<'),
            ('id="i-trust-3">Eksport PNG · PDF · Excel<', 'id="i-trust-3">PNG · PDF · Excel export<'),
            ('id="i-trust-4">MyToyota · Lexus Link+ · Volvo Cars CSV<', 'id="i-trust-4">MyToyota · Lexus Link+ · Volvo Cars CSV<'),
            ('id="i-dtitle">Wgraj pliki CSV (MyToyota / Lexus / Volvo)<', 'id="i-dtitle">Upload CSV files (MyToyota / Lexus / Volvo)<'),
            ('id="i-dsub">Przeciągnij jeden lub kilka plików naraz<', 'id="i-dsub">Drag &amp; drop one or multiple CSV files at once<'),
            ('id="i-dbtn">Wybierz pliki CSV<', 'id="i-dbtn">Choose CSV files<'),
            ('id="i-demo-btn-txt">Zobacz Demo<', 'id="i-demo-btn-txt">Try Demo<'),
            (
                'id="i-demo-hint">Nie masz pliku pod ręką? Kliknij Zobacz Demo, aby przetestować kokpit na przykładowych trasach.<',
                'id="i-demo-hint">No CSV file on hand? Click Try Demo to explore the cockpit with sample trips.<'
            ),
            (
                'id="i-other-brands-title">Jeździsz inną marką niż Toyota, Lexus czy Volvo?<',
                'id="i-other-brands-title">Drive another brand (outside Toyota, Lexus &amp; Volvo)?<'
            ),
            (
                'id="i-other-brands-desc">Jeśli aplikacja Twojego auta (np. Skoda, VW, Hyundai, Kia, BMW, Renault, Ford) eksportuje historię przejazdów do CSV lub Excela, prześlij przykładowy (zanonimizowany) plik — dodamy obsługę Twojej marki.<',
                'id="i-other-brands-desc">If your car app (e.g. Skoda, VW, Hyundai, Kia, BMW, Renault, Ford) exports trip logs to CSV or Excel, send us a sample (anonymized) file — we will add support for your brand.<'
            ),
            (
                'id="i-other-brands-btn" href="mailto:info@myautostats.com?subject=MyAutoStats%20-%20przyk%C5%82adowy%20plik%20CSV%20innej%20marki"',
                'id="i-other-brands-btn" href="mailto:info@myautostats.com?subject=MyAutoStats%20-%20sample%20CSV%20for%20another%20brand"'
            ),
            ('id="i-other-brands-btn-txt">Wyślij przykładowy plik →<', 'id="i-other-brands-btn-txt">Send sample file →<'),
            (
                'id="i-dnote">Wszystkie pliki CSV przetwarzane są wyłącznie na Twoim urządzeniu. Wgrane pliki zapisują się tylko lokalnie w przeglądarce (IndexedDB), żeby nie wgrywać ich po każdym odświeżeniu — autor ani żaden serwer nie pobiera i nie zbiera Twoich danych.<',
                'id="i-dnote">All CSV files are processed strictly on your device. Imported files are stored only locally in your browser (IndexedDB) so you do not have to re-upload them after refreshing — neither the author nor any server collects or receives your data.<'
            ),
            ('id="i-steps-title">Jak wyeksportować historię przejazdów z MyToyota / Lexus Link+?<', 'id="i-steps-title">How to export your trip history from MyToyota / Lexus Link+?<'),
            ('Otwórz <strong>MyToyota</strong> lub <strong>Lexus Link+</strong> (w <strong>Volvo Cars</strong>: dziennik podróży → CSV)', 'Open <strong>MyToyota</strong> or <strong>Lexus Link+</strong> (<strong>Volvo Cars</strong>: driving journal → CSV)'),
            ('Przewiń w dół do sekcji <strong>„Przewodnik jazdy hybrydowej”</strong>', 'Scroll down to the <strong>“Hybrid Coaching”</strong> section'),
            ('Kliknij <strong>„Szczegóły”</strong>', 'Tap <strong>“Details”</strong>'),
            ('Kliknij ikonę <strong>pobierania</strong> w prawym górnym rogu', 'Tap the <strong>download icon</strong> in the top-right corner'),
            ('Wybierz <strong>zakres dat</strong> i kliknij <strong>„Eksportuj do Excela”</strong>', 'Select a <strong>date range</strong> and tap <strong>“Export to Excel”</strong>'),
            ('Wrzuć tutaj zapisany plik <strong>CSV</strong> (możesz dodać kilka naraz)', 'Drop the saved <strong>CSV</strong> file here (you can upload several at once)'),
            # Translate static HTML inside #loading, #app, and modals so /en/index.html has zero Polish leaks
            ('id="i-loading" style="font-size:13px;color:var(--mu)">Przetwarzam dane…<', 'id="i-loading" style="font-size:13px;color:var(--mu)">Processing data…<'),
            ('id="i-global-drop-title">Upuść pliki CSV (MyToyota / Lexus / Volvo)<', 'id="i-global-drop-title">Drop CSV files (MyToyota / Lexus / Volvo)<'),
            ('id="i-unit-fuel-lbl">Spalanie<', 'id="i-unit-fuel-lbl">Fuel economy<'),
            ('id="i-unit-dist-lbl">Dystans<', 'id="i-unit-dist-lbl">Distance<'),
            ('id="i-unit-cur-lbl">Waluta<', 'id="i-unit-cur-lbl">Currency<'),
            ('id="i-unit-price-lbl">Cena paliwa (opc. / L)<', 'id="i-unit-price-lbl">Fuel price (opt. / L)<'),
            ('id="i-mob-units-lbl">Jednostki i waluta<', 'id="i-mob-units-lbl">Units &amp; currency<'),
            ('placeholder="np. 6.00"', 'placeholder="e.g. 1.65"'),
            ('id="i-global-drop-sub">Dane zostaną połączone lokalnie i od razu otworzą podsumowanie<', 'id="i-global-drop-sub">Data merges locally and jumps straight to your dashboard<'),
            ('title="Wróć do wgrywania CSV" aria-label="Wróć do wgrywania CSV"', 'title="Back to CSV upload" aria-label="Back to CSV upload"'),
            ('id="i-tab-ov">Przegląd<', 'id="i-tab-ov">Overview<'),
            ('id="i-tab-tr">Przejazdy i trasy<', 'id="i-tab-tr">Trips &amp; Routes<'),
            ('id="i-tab-an">Analizy<', 'id="i-tab-an">Analytics<'),
            ('id="i-tab-files">Pliki i porównanie<', 'id="i-tab-files">Files &amp; Compare<'),
            ('id="i-btn-add">Dodaj CSV<', 'id="i-btn-add">Add CSV<'),
            ('id="i-btn-exp">Eksportuj<', 'id="i-btn-exp">Export<'),
            ('id="i-exp-print">Drukuj / Zapisz PDF<', 'id="i-exp-print">Print / Save PDF<'),
            ('id="i-exp-print-sub">Aktywna zakładka na jasnym tle<', 'id="i-exp-print-sub">Active tab on light background<'),
            ('id="i-exp-png">Karta statystyk (PNG)<', 'id="i-exp-png">Stats Card (PNG)<'),
            ('id="i-exp-png-sub">Offline grafika podsumowania<', 'id="i-exp-png-sub">Offline summary graphic<'),
            ('id="i-exp-csv">Przejazdy do Excela (.csv)<', 'id="i-exp-csv">Trips to Excel (.csv)<'),
            ('id="i-exp-csv-sub">Odfiltrowane i z lokalnym czasem<', 'id="i-exp-csv-sub">Filtered with local timestamps<'),
            ('id="i-exp-monthly">Raport miesięczny (.csv)<', 'id="i-exp-monthly">Monthly Report (.csv)<'),
            ('id="i-exp-monthly-sub">Zestawienie km, litrów i l/100<', 'id="i-exp-monthly-sub">Breakdown of km, liters &amp; l/100<'),
            ('id="i-exp-share">Kopiuj podsumowanie<', 'id="i-exp-share">Copy Summary<'),
            ('id="i-exp-share-sub">Statystyki, sezony i trasy<', 'id="i-exp-share-sub">Stats, seasons &amp; routes<'),
            ('title="Ukryj ulice, numery domów i VIN do zrzutów ekranu"', 'title="Hide streets, house numbers, and VINs for screenshots"'),
            ('id="i-btn-mask">Ukryj adresy<', 'id="i-btn-mask">Hide addresses<'),
            ('title="Instrukcja i prywatność"', 'title="Guide &amp; privacy"'),
            ('title="Wyczyść bazę"', 'title="Clear database"'),
            ('id="i-mob-export-lbl">Eksport i udostępnianie<', 'id="i-mob-export-lbl">Export &amp; sharing<'),
            ('id="i-mob-png">Karta PNG<', 'id="i-mob-png">PNG Card<'),
            ('id="i-mob-pdf">Drukuj / PDF<', 'id="i-mob-pdf">Print / PDF<'),
            ('id="i-mob-monthly">Miesięczny CSV<', 'id="i-mob-monthly">Monthly CSV<'),
            ('id="i-mob-copy">Kopiuj tekst<', 'id="i-mob-copy">Copy text<'),
            ('id="i-mob-mask">Ukryj adresy<', 'id="i-mob-mask">Hide addresses<'),
            ('id="i-mob-help">Instrukcja<', 'id="i-mob-help">Guide<'),
            ('id="i-mob-reset">Wyczyść bazę<', 'id="i-mob-reset">Clear database<'),
            ('aria-label="Zamknij komunikat"', 'aria-label="Dismiss notice"'),
            ('placeholder="Szukaj ulicy, miasta lub kodu…"', 'placeholder="Search street, city, or postal code…"'),
            ('id="preset-all" data-onclick="MyAutoStats.app.applyDatePreset(\'all\')">Wszystko<', 'id="preset-all" data-onclick="MyAutoStats.app.applyDatePreset(\'all\')">All<'),
            ('id="preset-30" data-onclick="MyAutoStats.app.applyDatePreset(\'30d\')">30 dni<', 'id="preset-30" data-onclick="MyAutoStats.app.applyDatePreset(\'30d\')">30 days<'),
            ('id="preset-90" data-onclick="MyAutoStats.app.applyDatePreset(\'90d\')">90 dni<', 'id="preset-90" data-onclick="MyAutoStats.app.applyDatePreset(\'90d\')">90 days<'),
            ('id="preset-year" data-onclick="MyAutoStats.app.applyDatePreset(\'year\')">Ten rok<', 'id="preset-year" data-onclick="MyAutoStats.app.applyDatePreset(\'year\')">This year<'),
            ('id="i-btn-filters">Filtry<', 'id="i-btn-filters">Filters<'),
            ('id="f-clear-btn" style="display:none" data-onclick="MyAutoStats.app.resetAllFilters()">Wyczyść<', 'id="f-clear-btn" style="display:none" data-onclick="MyAutoStats.app.resetAllFilters()">Clear<'),
            ('id="i-stitch-lbl">Sklejanie postojów:<', 'id="i-stitch-lbl">Stop stitching:<'),
            ('id="i-stitch-off">Wyłączone<', 'id="i-stitch-off">Off<'),
            ('id="i-stitch-5">Przerwa ≤ 5 min<', 'id="i-stitch-5">Gap ≤ 5 min<'),
            ('id="i-stitch-10" selected>Przerwa ≤ 10 min<', 'id="i-stitch-10" selected>Gap ≤ 10 min<'),
            ('id="i-stitch-15">Przerwa ≤ 15 min<', 'id="i-stitch-15">Gap ≤ 15 min<'),
            ('id="i-stitch-30">Przerwa ≤ 30 min<', 'id="i-stitch-30">Gap ≤ 30 min<'),
            ('id="i-stitch-area">Ten sam rejon postoju<', 'id="i-stitch-area">Same stop area<'),
            ('id="i-f-from">Od<', 'id="i-f-from">From<'),
            ('id="i-f-to">Do<', 'id="i-f-to">To<'),
            ('id="i-dist-all">Każdy dystans<', 'id="i-dist-all">Any distance<'),
            ('id="i-fuel-all">Każde spalanie<', 'id="i-fuel-all">Any fuel<'),
            ('id="i-fuel-mid">Średnie (5.5–8)<', 'id="i-fuel-mid">Medium (5.5–8)<'),
            ('id="i-fuel-high">Wysokie (&gt;8)<', 'id="i-fuel-high">High (&gt;8)<'),
            ('id="f-short-btn" data-onclick="MyAutoStats.app.toggleHideShortMoves()">Ukryj &lt; 0.5 km<', 'id="f-short-btn" data-onclick="MyAutoStats.app.toggleHideShortMoves()">Hide &lt; 0.5 km<'),
            ('id="f-adv-btn" data-onclick="MyAutoStats.app.toggleAdvFilters()">Rok / Miesiąc / Dzień<', 'id="f-adv-btn" data-onclick="MyAutoStats.app.toggleAdvFilters()">Year / Month / Day<'),
            ('id="i-adv-year">Rok<', 'id="i-adv-year">Year<'),
            ('id="i-adv-month">Miesiąc<', 'id="i-adv-month">Month<'),
            ('id="i-adv-dow">Dzień tygodnia<', 'id="i-adv-dow">Day of week<'),
            ('id="i-card-monthly">Aktywność miesięczna<', 'id="i-card-monthly">Monthly Activity<'),
            ('id="i-seg-m-count" data-onclick="MyAutoStats.views.overview.setMonthlyMetric(\'count\')">jazdy<', 'id="i-seg-m-count" data-onclick="MyAutoStats.views.overview.setMonthlyMetric(\'count\')">trips<'),
            ('id="i-card-fuel">Udział spalania i sezony<', 'id="i-card-fuel">Fuel Share &amp; Seasons<'),
            ('id="i-card-hours">Godziny wyjazdu (cała doba 0–23)<', 'id="i-card-hours">Departure Hours (24h)<'),
            ('id="i-seg-a-count" data-onclick="MyAutoStats.views.overview.setActivityMetric(\'count\')">jazdy<', 'id="i-seg-a-count" data-onclick="MyAutoStats.views.overview.setActivityMetric(\'count\')">trips<'),
            ('id="hbars-axis-y">jazdy<', 'id="hbars-axis-y">trips<'),
            ('id="i-card-dow">Aktywność wg dnia tygodnia<', 'id="i-card-dow">Activity by Day of Week<'),
            ('id="dbars-axis-y">jazdy<', 'id="dbars-axis-y">trips<'),
            ('id="i-card-corridors">Najczęstsze korytarze (Tam ↔ Z powrotem)<', 'id="i-card-corridors">Top Corridors (Outbound ↔ Return)<'),
            ('id="i-btn-see-routes" data-onclick="MyAutoStats.app.goTab(\'tr\')">Wszystkie przejazdy i trasy →<', 'id="i-btn-see-routes" data-onclick="MyAutoStats.app.goTab(\'tr\')">All trips &amp; routes →<'),
            ('id="i-card-freqroutes">Najczęstsze trasy<', 'id="i-card-freqroutes">Frequent Routes<'),
            ('id="routes-collapse-btn" data-onclick="MyAutoStats.views.trips.toggleRoutesCollapsed()">▾ Ukryj<', 'id="routes-collapse-btn" data-onclick="MyAutoStats.views.trips.toggleRoutesCollapsed()">▾ Hide<'),
            ('id="i-card-triplist">Wszystkie przejazdy<', 'id="i-card-triplist">All Trips<'),
            ('id="i-card-records">Rekordy<', 'id="i-card-records">Records<'),
            ('id="i-card-scatter">Spalanie według długości trasy<', 'id="i-card-scatter">Fuel Consumption by Trip Distance<'),
            ('aria-label="Tryb wykresu"', 'aria-label="Chart mode"'),
            ('id="i-sc-m-bars" data-onclick="MyAutoStats.views.analytics.setScatterMode(\'bars\')">Słupki<', 'id="i-sc-m-bars" data-onclick="MyAutoStats.views.analytics.setScatterMode(\'bars\')">Bars<'),
            ('id="i-sc-m-scatter" data-onclick="MyAutoStats.views.analytics.setScatterMode(\'scatter\')">Rozrzut<', 'id="i-sc-m-scatter" data-onclick="MyAutoStats.views.analytics.setScatterMode(\'scatter\')">Scatter<'),
            ('aria-label="Skala osi X"', 'aria-label="X-axis scale"'),
            ('aria-label="Wykres słupkowy spalania według długości trasy"', 'aria-label="Fuel consumption by trip distance chart"'),
            ('id="i-card-lenfuel">Długość trasy a ważone spalanie<', 'id="i-card-lenfuel">Distance vs. Weighted Fuel<'),
            ('id="i-card-spdfuel">Średnia prędkość a ważone spalanie<', 'id="i-card-spdfuel">Average Speed vs. Weighted Fuel<'),
            ('id="i-card-fueltrend">Trend ważonego spalania w czasie<', 'id="i-card-fueltrend">Weighted Fuel Trend Over Time<'),
            ('id="i-card-heatmap">Mapa aktywności (dzień × pełna doba)<', 'id="i-card-heatmap">Activity Heatmap (Day × 24h)<'),
            ('id="i-hm-less">mniej<', 'id="i-hm-less">less<'),
            ('id="i-hm-more">więcej<', 'id="i-hm-more">more<'),
            ('id="i-card-calheat">Kalendarz aktywności<', 'id="i-card-calheat">Activity Calendar<'),
            ('id="i-calhm-less">mniej<', 'id="i-calhm-less">less<'),
            ('id="i-calhm-more">więcej<', 'id="i-calhm-more">more<'),
            ('<thead><tr><th>#</th><th>Z</th><th>Do</th><th>Data</th><th style="text-align:right">Km</th><th style="text-align:right">l/100</th><th style="text-align:right">Czas</th><th></th></tr></thead>', '<thead><tr><th>#</th><th>From</th><th>To</th><th>Date</th><th style="text-align:right">Km</th><th style="text-align:right">l/100</th><th style="text-align:right">Time</th><th></th></tr></thead>'),
            ('id="i-files-title">Zaimportowane pliki CSV<', 'id="i-files-title">Imported CSV Files<'),
            ('id="i-files-add-btn" style="cursor:pointer">+ Dodaj kolejne pliki CSV<', 'id="i-files-add-btn" style="cursor:pointer">+ Add more CSV files<'),
            ('id="i-compare-title">Porównywarka plików CSV<', 'id="i-compare-title">CSV File Comparator<'),
            ('id="i-compare-run-btn" data-onclick="MyAutoStats.views.compare.runCompareFromSelects()">Porównaj wybrane pliki<', 'id="i-compare-run-btn" data-onclick="MyAutoStats.views.compare.runCompareFromSelects()">Compare selected files<'),
            ('id="i-compare-drop-btn" style="cursor:pointer">Porównaj 2 nowe pliki z dysku<', 'id="i-compare-drop-btn" style="cursor:pointer">Compare 2 new files from disk<'),
            ('id="i-mtab-ov">Przegląd<', 'id="i-mtab-ov">Overview<'),
            ('id="i-mtab-tr">Przejazdy<', 'id="i-mtab-tr">Trips<'),
            ('id="i-mtab-an">Analizy<', 'id="i-mtab-an">Analytics<'),
            ('id="i-mtab-files">Pliki<', 'id="i-mtab-files">Files<'),
            ('id="i-help-title">Instrukcja korzystania i wyjaśnienie opcji<', 'id="i-help-title">User Guide &amp; Metric Reference<'),
            ('id="i-help-sub">Jak działa MyAutoStats, co oznaczają metryki i jak chroniona jest Twoja prywatność<', 'id="i-help-sub">How MyAutoStats works, what metrics mean, and how your privacy is protected<'),
            ('id="yc-sub">1080 × 1350 px · 100% lokalnie<', 'id="yc-sub">1080 × 1350 px · 100% local<'),
            ('id="yc-download-txt">Pobierz PNG<', 'id="yc-download-txt">Download PNG<'),
            ('id="yc-share-txt">Udostępnij<', 'id="yc-share-txt">Share<'),
            ('id="yc-copy-txt">Kopiuj obraz<', 'id="yc-copy-txt">Copy image<'),
            ('id="yc-close-btn" data-onclick="MyAutoStats.app.closeYearCardModal()">Zamknij<', 'id="yc-close-btn" data-onclick="MyAutoStats.app.closeYearCardModal()">Close<'),
        ]
        for old_s, new_s in en_swaps:
            page = page.replace(old_s, new_s)

    return page


def build_hub_pages(cfg: dict) -> list[tuple[str, str]]:
    urls = []
    for lang in ("pl", "en"):
        if lang == "pl":
            title = "Analizy spalania i poradniki telemetrii CSV — MyAutoStats"
            desc = "Raporty oparte na prawdziwych danych telemetrycznych z przejazdów: spalanie zimą vs latem, krótkie odcinki, zimny silnik i eksport plików CSV."
            h1 = "ANALIZY I RAPORTY TELEMETRYCZNE"
            sub = "Twarde dane z realnych przejazdów — bez katalogowych obietnic i bez lania wody. Masz logi CSV z auta innej marki? Podeślij je, a dodamy analizę i obsługę w kokpicie."
            home_lbl = "Kokpit CSV"
            cta_t = "Sprawdź jak wypada Twoje auto"
            cta_s = "Wgraj plik CSV (MyToyota, Lexus Link+, Volvo Cars), przetestuj Demo albo podeślij eksport z innej marki na info@myautostats.com — analiza działa w 100% lokalnie."
            cta_b = "Wgraj CSV lub zobacz Demo →"
        else:
            title = "Fuel Economy Reports & CSV Telemetry — MyAutoStats"
            desc = "Data-driven studies on real-world fuel consumption: winter vs. summer penalties, short-trip cold starts, and connected-car CSV analysis guides."
            h1 = "CAR TELEMETRY INSIGHTS"
            sub = "Real-world fuel economy reports backed by trip-by-trip telemetry logs rather than brochure estimates. Have CSV logs from another brand? Send a sample to help expand support."
            home_lbl = "CSV Cockpit"
            cta_t = "Benchmark Your Own Car"
            cta_s = "Drop your MyToyota, Lexus Link+, or Volvo Cars CSV export, try Demo mode, or email a sample CSV from another brand to info@myautostats.com — 100% local in your browser."
            cta_b = "Upload CSV or Try Demo →"

        app_href = rel_href("/pl/" if lang == "pl" else "/en/", 2)
        body = f"""
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="{esc(app_href)}">{esc(home_lbl)}</a>
    <span>/</span>
    <span>{esc("Analizy" if lang == "pl" else "Insights")}</span>
  </nav>
  <div class="hub-hero">
    <h1 class="hub-h1">{esc(h1)}</h1>
    <p class="hub-sub">{esc(sub)}</p>
  </div>
  {render_tag_bar_html(lang, 2)}
  <div class="articles-grid">
    {render_article_cards_html(lang, 2)}
  </div>
  {render_ad_slot(cfg, "hubBottom", lang, variant="horizontal")}
  <div class="cta-banner">
    <div>
      <div class="cta-banner-title">{esc(cta_t)}</div>
      <div class="cta-banner-sub">{esc(cta_s)}</div>
    </div>
    <a class="dbtn" href="{esc(app_href)}" style="text-decoration:none">{esc(cta_b)}</a>
  </div>
"""
        path = hub_url(lang)
        base = cfg["baseUrl"].rstrip("/")
        app_root_path = "/pl/" if lang == "pl" else "/en/"
        hub_name = "Analizy" if lang == "pl" else "Insights"
        hub_json_ld = [
            {
                "@context": "https://schema.org",
                "@type": "CollectionPage",
                "name": title,
                "description": desc,
                "url": f"{base}{path}",
                "inLanguage": lang,
                "isPartOf": {"@type": "WebSite", "name": "MyAutoStats", "url": f"{base}{app_root_path}"},
                "mainEntity": {
                    "@type": "ItemList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": idx + 1,
                            "name": art[lang]["title"],
                            "url": f"{base}{article_url(lang, art[lang]['slug'])}"
                        }
                        for idx, art in enumerate(ARTICLES)
                    ]
                }
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": home_lbl, "item": f"{base}{app_root_path}"},
                    {"@type": "ListItem", "position": 2, "name": hub_name, "item": f"{base}{path}"}
                ]
            }
        ]
        html_out = render_editorial_shell(
            cfg,
            lang=lang,
            depth=2,
            title=title,
            desc=desc,
            canonical_path=path,
            alt_pl_path="/pl/analizy/",
            alt_en_path="/en/insights/",
            body_inner_html=body,
            json_ld=hub_json_ld
        )
        write_text(DIST_DIR / path.strip("/") / "index.html", html_out)
        urls.append((path, "/pl/analizy/", "/en/insights/"))
    return urls


def build_tag_pages(cfg: dict) -> list[tuple[str, str, str]]:
    urls = []
    for tag_id, tinfo in BLOG_TAGS.items():
        tagged_articles = [a for a in ARTICLES if tag_id in a.get("tags", [])]
        if not tagged_articles:
            continue
        pl_path = tag_url("pl", tinfo["pl"]["slug"])
        en_path = tag_url("en", tinfo["en"]["slug"])
        for lang in ("pl", "en"):
            tloc = tinfo[lang]
            cur_path = pl_path if lang == "pl" else en_path
            app_href = rel_href("/pl/" if lang == "pl" else "/en/", 4)
            h_href = rel_href(hub_url(lang), 4)
            home_lbl = "Kokpit CSV" if lang == "pl" else "CSV Cockpit"
            hub_lbl = "Analizy" if lang == "pl" else "Insights"
            if lang == "pl":
                title = f'Tag: #{tloc["label"]} — Analizy spalania i telemetrii CSV — MyAutoStats'
                desc = f'Wszystkie analizy i poradniki MyAutoStats oznaczone tagiem #{tloc["label"]}.'
                h1 = f'#{tloc["label"]}'
                sub = f'Wybrane analizy i raporty telemetryczne w kategorii #{tloc["label"]}.'
                cta_t = "Sprawdź jak wypada Twoje auto"
                cta_s = "Wgraj własny plik CSV (MyToyota, Lexus Link+, Volvo Cars) — analiza trwa 1 sekundę i działa w 100% lokalnie w przeglądarce."
                cta_b = "Wgraj CSV lub zobacz Demo →"
            else:
                title = f'Tag: #{tloc["label"]} — Hybrid Telemetry Insights — MyAutoStats'
                desc = f'All MyAutoStats telemetry studies and guides tagged #{tloc["label"]}.'
                h1 = f'#{tloc["label"]}'
                sub = f'Real-world hybrid fuel economy studies and guides tagged #{tloc["label"]}.'
                cta_t = "Benchmark Your Own Car"
                cta_s = "Drop your MyToyota, Lexus Link+, or Volvo Cars CSV export into the cockpit — instant analysis, 100% local in your browser."
                cta_b = "Upload CSV or Try Demo →"

            body = f"""
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="{esc(app_href)}">{esc(home_lbl)}</a>
    <span>/</span>
    <a href="{esc(h_href)}">{esc(hub_lbl)}</a>
    <span>/</span>
    <span>#{esc(tloc["label"])}</span>
  </nav>
  <div class="hub-hero">
    <h1 class="hub-h1">{esc(h1)}</h1>
    <p class="hub-sub">{esc(sub)}</p>
  </div>
  {render_tag_bar_html(lang, 4, active_tag_id=tag_id)}
  <div class="articles-grid">
    {render_article_cards_html(lang, 4, articles=tagged_articles)}
  </div>
  {render_ad_slot(cfg, "hubBottom", lang, variant="horizontal")}
  <div class="cta-banner">
    <div>
      <div class="cta-banner-title">{esc(cta_t)}</div>
      <div class="cta-banner-sub">{esc(cta_s)}</div>
    </div>
    <a class="dbtn" href="{esc(app_href)}" style="text-decoration:none">{esc(cta_b)}</a>
  </div>
"""
            html_out = render_editorial_shell(
                cfg,
                lang=lang,
                depth=4,
                title=title,
                desc=desc,
                canonical_path=cur_path,
                alt_pl_path=pl_path,
                alt_en_path=en_path,
                body_inner_html=body,
                robots="noindex, follow",
                include_adsense=False
            )
            write_text(DIST_DIR / cur_path.strip("/") / "index.html", html_out)
            urls.append((cur_path, pl_path, en_path))
    return urls


def _slugify_heading(text: str) -> str:
    pl_map = str.maketrans("ąćęłńóśźżĄĆĘŁŃÓŚŹŻ", "acelnoszzACELNOSZZ")
    plain = html_lib.unescape(re.sub(r"<[^>]+>", "", text)).translate(pl_map).lower()
    plain = re.sub(r"^\d+\.\s*", "", plain)
    slug = re.sub(r"[^a-z0-9]+", "-", plain).strip("-")
    parts = slug.split("-")
    short = "-".join(parts[:6]) if len(parts) > 6 else slug
    return short or "sekcja"


def _inject_h2_anchors_and_extract_toc(body_html: str, lang: str) -> tuple[str, list[tuple[str, str]]]:
    used_ids: set[str] = set()
    toc_items: list[tuple[str, str]] = []
    anchor_lbl = "Link do sekcji" if lang == "pl" else "Link to section"

    def _repl(m: re.Match) -> str:
        inner = m.group(1)
        plain_label = html_lib.unescape(re.sub(r"<[^>]+>", "", inner)).strip()
        base_id = _slugify_heading(plain_label)
        hid = base_id
        n = 2
        while hid in used_ids:
            hid = f"{base_id}-{n}"
            n += 1
        used_ids.add(hid)
        toc_items.append((hid, plain_label))
        return f'<h2 id="{esc(hid)}">{inner}<a class="h2-anchor" href="#{esc(hid)}" aria-label="{esc(anchor_lbl)}">#</a></h2>'

    updated = re.sub(r"<h2>(.*?)</h2>", _repl, body_html, flags=re.S)
    return updated, toc_items


def _pick_related_articles(art: dict, limit: int = 3) -> list[dict]:
    cur_tags = set(art.get("tags") or [])
    candidates = [other for other in ARTICLES if other["id"] != art["id"]]
    # Rank by shared topical tags first, preserving recency order from ARTICLES as tiebreaker
    ranked = sorted(
        enumerate(candidates),
        key=lambda pair: (-len(set(pair[1].get("tags") or []) & cur_tags), pair[0]),
    )
    return [pair[1] for pair in ranked[:limit]]


def build_article_pages(cfg: dict) -> list[tuple[str, str, str]]:
    base = cfg["baseUrl"].rstrip("/")
    urls = []
    for art in ARTICLES:
        pl_path = article_url("pl", art["pl"]["slug"])
        en_path = article_url("en", art["en"]["slug"])
        for lang in ("pl", "en"):
            loc = art[lang]
            cur_path = pl_path if lang == "pl" else en_path
            app_root_path = "/pl/" if lang == "pl" else "/en/"
            hub_root_path = hub_url(lang)
            app_href = rel_href(app_root_path, 3)
            h_href = rel_href(hub_root_path, 3)
            home_lbl = "Kokpit CSV" if lang == "pl" else "CSV Cockpit"
            hub_lbl = "Analizy" if lang == "pl" else "Insights"
            faq_title = "Najczęstsze pytania (FAQ)" if lang == "pl" else "Frequently Asked Questions"
            cta_t = "Masz plik CSV (MyToyota, Lexus Link+, Volvo)? Sprawdź własne spalanie!" if lang == "pl" else "Have a MyToyota, Lexus Link+, or Volvo CSV? Benchmark Your Car!"
            cta_s = "Przeciągnij plik CSV i zobacz ważone spalanie, sezony i najczęstsze trasy w 100% lokalnie." if lang == "pl" else "Drop your CSV file to inspect weighted fuel economy, seasonal deltas, and corridors—100% locally."
            cta_b = "Otwórz kokpit MyAutoStats →" if lang == "pl" else "Open MyAutoStats Cockpit →"

            is_csv_study = bool(art.get("is_csv_study", False))
            default_ig_badge = (
                ("RAPORT Z DANYCH PIERWOTNYCH" if lang == "pl" else "ORIGINAL TELEMETRY STUDY")
                if is_csv_study
                else ("ANALIZA TECHNICZNA" if lang == "pl" else "TECHNICAL ANALYSIS")
            )
            ig_badge = loc.get("badge", default_ig_badge)
            byline_author = "Autor: <strong>Wojciech Latacz</strong>" if lang == "pl" else "Author: <strong>Wojciech Latacz</strong>"
            if "sample_label" in loc:
                byline_sample = loc["sample_label"]
            elif is_csv_study:
                byline_sample = (
                    "Próba: <strong>Toyota Corolla Hybrid Kombi 2024 · 16 335,0 km · 728 tras (2025–2026)</strong>"
                    if lang == "pl"
                    else "Sample: <strong>2024 Toyota Corolla Hybrid Touring Sports · 16,335.0 km · 728 journeys (2025–2026)</strong>"
                )
            else:
                byline_sample = ""
            byline_updated = f'Aktualizacja: {esc(art["updated"])}' if lang == "pl" else f'Updated: {esc(art["updated"])}'
            if is_csv_study:
                author_bio = (
                    '<div class="author-box-title">O autorze i weryfikacji danych</div>'
                    '<p>Opracowanie przygotował <strong>Wojciech Latacz</strong> — na co dzień odpowiadający za dostarczanie '
                    'wysokiej jakości oprogramowania, twórca MyAutoStats oraz strony domowej '
                    '<a href="https://latacz.online" target="_blank" rel="noopener noreferrer">latacz.online</a>. '
                    'Wszystkie wskaźniki policzono bezpośrednio ze zanonimizowanych logów przejazdów CSV (bez estymacji katalogowych WLTP). '
                    'Każdy kierowca może powtórzyć identyczne wyliczenia na własnym pliku CSV w 100% lokalnie w przeglądarce.</p>'
                    if lang == "pl"
                    else '<div class="author-box-title">About the Author &amp; Data Verification</div>'
                    '<p>Researched and authored by <strong>Wojciech Latacz</strong> — dedicated daily to delivering '
                    'high-quality software, creator of MyAutoStats and personal hub '
                    '<a href="https://latacz.online" target="_blank" rel="noopener noreferrer">latacz.online</a>. '
                    'All metrics are computed directly from anonymized Connected-Car CSV trip logs rather than WLTP brochure estimates. '
                    'Every driver can reproduce the exact same calculations on their own CSV export 100% locally in the browser.</p>'
                )
            else:
                author_bio = (
                    '<div class="author-box-title">O autorze i metodologii opracowania</div>'
                    '<p>Opracowanie przygotował <strong>Wojciech Latacz</strong> — na co dzień odpowiadający za dostarczanie '
                    'wysokiej jakości oprogramowania, twórca MyAutoStats oraz strony domowej '
                    '<a href="https://latacz.online" target="_blank" rel="noopener noreferrer">latacz.online</a>. '
                    'Artykuł oparto na zweryfikowanej dokumentacji technicznej, oficjalnych instrukcjach oraz publicznych normach — '
                    'bez niezweryfikowanych założeń. Jeśli chcesz sprawdzić własne spalanie na twardych danych, możesz wgrać plik CSV '
                    'do MyAutoStats w 100% lokalnie w przeglądarce.</p>'
                    if lang == "pl"
                    else '<div class="author-box-title">About the Author &amp; Editorial Verification</div>'
                    '<p>Researched and authored by <strong>Wojciech Latacz</strong> — dedicated daily to delivering '
                    'high-quality software, creator of MyAutoStats and personal hub '
                    '<a href="https://latacz.online" target="_blank" rel="noopener noreferrer">latacz.online</a>. '
                    'This guide is grounded in verified technical documentation, official owner manuals, and public standards. '
                    'To benchmark your own fuel economy on real trip logs, you can load your CSV export in MyAutoStats 100% locally in your browser.</p>'
                )

            plain_text_for_wc = re.sub(r"<[^>]+>", " ", f'{loc["lead"]} {loc["body_html"]}')
            word_count = len(re.findall(r"\b\w+\b", plain_text_for_wc))
            kw_labels = [
                BLOG_TAGS[t][lang]["label"]
                for t in art.get("tags", [])
                if t in BLOG_TAGS and lang in BLOG_TAGS[t]
            ]

            chart_filename = f"{lang}-{loc['slug']}.svg"
            chart_rel_root = f"/assets/charts/{chart_filename}"
            write_text(DIST_DIR / "assets" / "charts" / chart_filename, render_article_visual_svg(art, lang))
            og_png_candidate = SRC_DIR / "assets" / "og" / f"{lang}-{loc['slug']}.png"
            if og_png_candidate.exists():
                og_dst = DIST_DIR / "assets" / "og" / og_png_candidate.name
                og_dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(og_png_candidate, og_dst)
                art_og_path = f"/assets/og/{og_png_candidate.name}"
            else:
                art_og_path = None
            schema_img = f"{base}{art_og_path}" if art_og_path else f"{base}{chart_rel_root}"
            hero_fig_caption = (
                f"Podsumowanie kluczowych liczb: {loc['title']} (MyAutoStats)"
                if lang == "pl"
                else f"Key metrics overview: {loc['title']} (MyAutoStats)"
            )
            dl_btn_html = ""
            if art_og_path and art["pl"]["slug"] in {
                "przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv",
                "spalanie-hybrydy-zima-vs-lato",
                "krotkie-trasy-zimny-silnik-spalanie-hybrydy",
                "spalanie-toyota-corolla-hybrid-autostrada-120-vs-140",
                "hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu",
                "spalanie-hybrydy-ponizej-4-litrow-facebook-vs-rzeczywistosc-csv",
            }:
                dl_lbl = "Pobierz wykres PNG" if lang == "pl" else "Download chart PNG"
                dl_btn_html = (
                    f'<a class="chart-dl-btn" href="{esc(rel_href(art_og_path, 3))}" '
                    f'download="myautostats-{esc(loc["slug"])}.png" '
                    f'data-chart-dl="{esc(loc["slug"])}">'
                    f'<span aria-hidden="true">↓</span> {esc(dl_lbl)}</a>'
                )
            hero_fig_html = (
                f'    <figure class="art-hero-visual">\n'
                f'      <img src="{esc(rel_href(chart_rel_root, 3))}" width="1200" height="630" alt="{esc(loc["title"])}" decoding="async">\n'
                f'      <figcaption class="art-figcap-row"><span>{esc(hero_fig_caption)}</span>{dl_btn_html}</figcaption>\n'
                f'    </figure>'
            )

            faq_html = ""
            ld_list: list[dict] = [
                {
                    "@context": "https://schema.org",
                    "@type": "TechArticle",
                    "headline": loc["title"],
                    "description": loc["meta_desc"],
                    "image": schema_img,
                    "datePublished": art["published"],
                    "dateModified": art["updated"],
                    "inLanguage": lang,
                    "wordCount": word_count,
                    "articleSection": loc["tag"],
                    "keywords": ", ".join(kw_labels),
                    "speakable": {
                        "@type": "SpeakableSpecification",
                        "cssSelector": [".art-h1", ".art-lead", ".key-findings"]
                    },
                    "author": {
                        "@type": "Person",
                        "name": "Wojciech Latacz",
                        "url": "https://latacz.online",
                        "sameAs": ["https://www.linkedin.com/in/wlatacz"]
                    },
                    "publisher": {"@type": "Organization", "name": "MyAutoStats", "url": base, "email": "info@myautostats.com"},
                    "mainEntityOfPage": f"{base}{cur_path}"
                },
                {
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": home_lbl, "item": f"{base}{app_root_path}"},
                        {"@type": "ListItem", "position": 2, "name": hub_lbl, "item": f"{base}{hub_root_path}"},
                        {"@type": "ListItem", "position": 3, "name": loc["title"], "item": f"{base}{cur_path}"}
                    ]
                }
            ]
            body_with_ids, toc_items = _inject_h2_anchors_and_extract_toc(loc["body_html"], lang)

            if loc.get("faq"):
                faq_items_html = "\n".join(
                    f'<div class="faq-item"><div class="faq-q">{esc(f["q"])}</div><div class="faq-a">{esc(f["a"])}</div></div>'
                    for f in loc["faq"]
                )
                faq_anchor_lbl = "Link do sekcji FAQ" if lang == "pl" else "Link to FAQ section"
                faq_html = f'<h2 id="faq">{esc(faq_title)}<a class="h2-anchor" href="#faq" aria-label="{esc(faq_anchor_lbl)}">#</a></h2><div class="faq-list">{faq_items_html}</div>'
                toc_items.append(("faq", "FAQ"))
                ld_list.append({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": f["q"],
                            "acceptedAnswer": {"@type": "Answer", "text": f["a"]}
                        }
                        for f in loc["faq"]
                    ]
                })

            toc_list_html = "\n".join(
                f'          <li><a href="#{esc(hid)}">{esc(lbl)}</a></li>'
                for hid, lbl in toc_items
            )
            toc_title_lbl = "W tym artykule" if lang == "pl" else "On this page"
            toc_mobile_lbl = (
                f"Spis treści · {len(toc_items)} sekcji"
                if lang == "pl"
                else f"On this page · {len(toc_items)} sections"
            )
            toc_mobile_html = (
                f"""    <details class="toc-mobile">
      <summary class="toc-mobile-sum">{esc(toc_mobile_lbl)}</summary>
      <nav aria-label="{esc(toc_title_lbl)}">
        <ol class="toc-list">
{toc_list_html}
        </ol>
      </nav>
    </details>"""
                if toc_items
                else ""
            )
            toc_side_html = (
                f"""      <aside class="toc-side" aria-label="{esc(toc_title_lbl)}">
        <div class="toc-side-title">{esc(toc_title_lbl)}</div>
        <ol class="toc-list">
{toc_list_html}
        </ol>
      </aside>"""
                if toc_items
                else ""
            )

            body_with_ads = inject_article_ad_slots(body_with_ids, cfg, lang)
            mubi_ctx = MUBI_CONTEXT_BY_ARTICLE.get(art["id"]) if lang == "pl" else None
            partner_art_html = render_mubi_callout(*mubi_ctx) if mubi_ctx else ""
            if not partner_art_html:
                aff_ctx = AFFILIATE_CONTEXT_BY_ARTICLE.get(art["id"])
                if aff_ctx:
                    p_key, p_loc, p_copy = aff_ctx
                    partner_art_html = render_affiliate_callout(cfg, p_key, lang, *p_copy[lang], p_loc)

            body = f"""
  <article class="article-layout{' article-layout--toc' if toc_items else ''}">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="{esc(app_href)}">{esc(home_lbl)}</a>
      <span>/</span>
      <a href="{esc(h_href)}">{esc(hub_lbl)}</a>
    </nav>
    <header class="art-header">
      <div class="art-meta">
        <span class="art-tag">{esc(loc["tag"])}</span>
        <span class="report-badge-ig">{esc(ig_badge)}</span>
        <span>· {esc(loc["read_time"])}</span>
      </div>
      <h1 class="art-h1">{esc(loc["title"])}</h1>
      <p class="art-lead">{esc(loc["lead"])}</p>
      <div class="report-byline">
        <span>{byline_author}</span>
        {f'<span>·</span><span>{byline_sample}</span>' if byline_sample else ''}
        <span>·</span>
        <span>{byline_updated}</span>
      </div>
    </header>
{hero_fig_html}
{toc_mobile_html}
    <div class="{'article-body-grid' if toc_items else ''}">
      <div class="prose">
        {body_with_ads}{partner_art_html}
        <div class="cta-banner">
          <div>
            <div class="cta-banner-title">{esc(cta_t)}</div>
            <div class="cta-banner-sub">{esc(cta_s)}</div>
          </div>
          <a class="dbtn" href="{esc(app_href)}" style="text-decoration:none">{esc(cta_b)}</a>
        </div>
        {faq_html}
        {render_article_tags_html(art, lang, 3)}
        <div class="author-box">{author_bio}</div>
      </div>
{toc_side_html}
    </div>
    <section class="related-posts" aria-label="{esc("Kolejne analizy" if lang == "pl" else "Read next")}">
      <div class="related-head">
        <h2 class="related-title">{esc("Przeczytaj kolejne analizy" if lang == "pl" else "Read Next: More Telemetry Studies")}</h2>
        <a class="related-all" href="{esc(h_href)}">{esc("Wszystkie wpisy →" if lang == "pl" else "All insights →")}</a>
      </div>
      <div class="related-grid">
        {render_article_cards_html(lang, 3, articles=_pick_related_articles(art, 3))}
      </div>
    </section>
  </article>
"""
            page_title = loc.get("seo_title") or f'{loc["title"]} — MyAutoStats'
            calc_script = (
                f'\n<script defer src="{esc(rel_href("/assets/calc.js", 3))}?v={cfg.get("_calc_ver", "1")}"></script>'
                if 'data-calc="hev-breakeven"' in loc["body_html"]
                else ""
            )
            html_out = render_editorial_shell(
                cfg,
                lang=lang,
                depth=3,
                title=page_title,
                desc=loc["meta_desc"],
                canonical_path=cur_path,
                alt_pl_path=pl_path,
                alt_en_path=en_path,
                body_inner_html=body,
                og_type="article",
                json_ld=ld_list,
                extra_body_scripts=calc_script,
                article_meta={
                    "published": art["published"],
                    "updated": art["updated"],
                    "section": loc["tag"]
                },
                og_image_path=art_og_path
            )
            write_text(DIST_DIR / cur_path.strip("/") / "index.html", html_out)
            urls.append((cur_path, pl_path, en_path))
    return urls


def _build_static_info_pages(
    cfg: dict,
    pages_dict: dict,
    pl_path: str,
    en_path: str,
    *,
    include_faq: bool = False,
    include_editorial_cards: bool = False,
) -> list[tuple[str, str, str]]:
    urls = []
    for lang in ("pl", "en"):
        p = pages_dict[lang]
        cur_path = pl_path if lang == "pl" else en_path
        app_href = rel_href("/pl/" if lang == "pl" else "/en/", 2)
        home_lbl = "Kokpit CSV" if lang == "pl" else "CSV Cockpit"

        extra_sections = ""
        base = cfg["baseUrl"].rstrip("/")
        app_root_path = "/pl/" if lang == "pl" else "/en/"
        ld_list: list[dict] = [
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": home_lbl, "item": f"{base}{app_root_path}"},
                    {"@type": "ListItem", "position": 2, "name": p["h1"], "item": f"{base}{cur_path}"}
                ]
            }
        ]

        if include_editorial_cards and lang in LANDING_EDITORIAL:
            ed = LANDING_EDITORIAL[lang]
            cards_html = "\n".join(
                f"""      <div class="landing-ed-card">
        <h3>{esc(c["title"])}</h3>
        <p>{esc(c["body"])}</p>
      </div>"""
                for c in ed["cards"]
            )
            extra_sections += f"""
      <section class="info-extra-sec" aria-labelledby="about-method-heading">
        <h2 id="about-method-heading">{esc(ed["title"])}</h2>
        <p>{esc(ed["intro"])}</p>
        <div class="landing-ed-grid">
{cards_html}
        </div>
      </section>"""

        if include_faq and lang in LANDING_EDITORIAL:
            ed = LANDING_EDITORIAL[lang]
            faq_html = "\n".join(
                f"""      <div class="faq-item">
        <div class="faq-q">{esc(f["q"])}</div>
        <div class="faq-a">{esc(f["a"])}</div>
      </div>"""
                for f in ed["faq"]
            )
            extra_sections += f"""
      <section id="faq" class="info-extra-sec" aria-labelledby="privacy-faq-heading">
        <h2 id="privacy-faq-heading">{esc(ed["faq_title"])}</h2>
        <div class="landing-faq-grid">
{faq_html}
        </div>
      </section>"""
            ld_list.append({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": f["q"],
                        "acceptedAnswer": {"@type": "Answer", "text": f["a"]}
                    }
                    for f in ed["faq"]
                ]
            })

        body = f"""
  <article class="article-layout">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="{esc(app_href)}">{esc(home_lbl)}</a>
      <span>/</span>
      <span>{esc(p["h1"])}</span>
    </nav>
    <header class="art-header">
      <h1 class="art-h1">{esc(p["h1"])}</h1>
      <p class="art-lead">{esc(p["lead"])}</p>
    </header>
    <div class="prose">
      {p["body_html"]}
      {extra_sections}
    </div>
  </article>
"""
        html_out = render_editorial_shell(
            cfg,
            lang=lang,
            depth=2,
            title=p["title"],
            desc=p["meta_desc"],
            canonical_path=cur_path,
            alt_pl_path=pl_path,
            alt_en_path=en_path,
            body_inner_html=body,
            json_ld=ld_list or None,
            include_adsense=False
        )
        write_text(DIST_DIR / cur_path.strip("/") / "index.html", html_out)
        urls.append((cur_path, pl_path, en_path))
    return urls


def build_privacy_pages(cfg: dict) -> list[tuple[str, str, str]]:
    return _build_static_info_pages(cfg, PRIVACY_PAGES, privacy_url("pl"), privacy_url("en"))


def build_terms_pages(cfg: dict) -> list[tuple[str, str, str]]:
    return _build_static_info_pages(cfg, TERMS_PAGES, terms_url("pl"), terms_url("en"))


def build_about_pages(cfg: dict) -> list[tuple[str, str, str]]:
    return _build_static_info_pages(cfg, ABOUT_PAGES, about_url("pl"), about_url("en"), include_editorial_cards=True)


def build_contact_pages(cfg: dict) -> list[tuple[str, str, str]]:
    return _build_static_info_pages(cfg, CONTACT_PAGES, contact_url("pl"), contact_url("en"))


def build_guide_pages(cfg: dict) -> list[tuple[str, str, str]]:
    base = cfg["baseUrl"].rstrip("/")
    urls = []
    pl_path = guide_url("pl")
    en_path = guide_url("en")
    for lang in ("pl", "en"):
        pg = GUIDE_PAGES[lang]
        cur_path = pl_path if lang == "pl" else en_path
        app_href = rel_href("/pl/" if lang == "pl" else "/en/", 2)
        home_lbl = "Kokpit CSV" if lang == "pl" else "CSV Cockpit"
        crumb = "Instrukcja obsługi" if lang == "pl" else "User guide"
        badge = "INSTRUKCJA KOKPITU" if lang == "pl" else "COCKPIT GUIDE"
        upd_lbl = "Aktualizacja" if lang == "pl" else "Updated"
        body = f"""
  <article class="article-layout">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="{esc(app_href)}">{esc(home_lbl)}</a>
      <span>/</span>
      <span>{esc(crumb)}</span>
    </nav>
    <header class="art-header">
      <div class="art-meta">
        <span class="art-tag">{esc(badge)}</span>
        <span>{esc(upd_lbl)}: {esc(pg["updated"])}</span>
      </div>
      <h1 class="art-h1">{esc(pg["h1"])}</h1>
      <p class="art-lead">{esc(pg["lead"])}</p>
    </header>
    <div class="prose">
{pg["body_html"]}
    </div>
  </article>
"""
        ld_list = [
            {
                "@context": "https://schema.org",
                "@type": "TechArticle",
                "headline": pg["h1"],
                "description": pg["meta_desc"],
                "dateModified": pg["updated"],
                "inLanguage": lang,
                "author": {
                    "@type": "Person",
                    "name": "Wojciech Latacz",
                    "url": "https://latacz.online",
                    "sameAs": ["https://www.linkedin.com/in/wlatacz"],
                },
                "publisher": {
                    "@type": "Organization",
                    "name": "MyAutoStats",
                    "url": base,
                    "email": "info@myautostats.com",
                },
                "mainEntityOfPage": f"{base}{cur_path}",
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": home_lbl, "item": f"{base}{'/pl/' if lang == 'pl' else '/en/'}"},
                    {"@type": "ListItem", "position": 2, "name": crumb, "item": f"{base}{cur_path}"},
                ],
            },
        ]
        html_out = render_editorial_shell(
            cfg,
            lang=lang,
            depth=2,
            title=pg["title"],
            desc=pg["meta_desc"],
            canonical_path=cur_path,
            alt_pl_path=pl_path,
            alt_en_path=en_path,
            body_inner_html=body,
            json_ld=ld_list,
            include_adsense=False,
        )
        write_text(DIST_DIR / cur_path.strip("/") / "index.html", html_out)
        urls.append((cur_path, pl_path, en_path))
    return urls


def build_brands_pages(cfg: dict) -> list[tuple[str, str, str]]:
    """Build bilingual supported-brands hub (/pl/marki/, /en/brands/) with CollectionPage + FAQPage schema."""
    base = cfg["baseUrl"].rstrip("/")
    urls: list[tuple[str, str, str]] = []
    pl_path = brands_url("pl")
    en_path = brands_url("en")
    for lang in ("pl", "en"):
        pg = BRANDS_PAGES[lang]
        cur_path = pl_path if lang == "pl" else en_path
        app_href = rel_href("/pl/" if lang == "pl" else "/en/", 2)
        home_lbl = "Kokpit CSV" if lang == "pl" else "CSV Cockpit"
        crumb = "Marki CSV" if lang == "pl" else "Brands"
        faq_title = "Najczęstsze pytania (FAQ)" if lang == "pl" else "Frequently Asked Questions"
        faq_items_html = "\n".join(
            f"""      <div class="faq-item">
        <div class="faq-q">{esc(f["q"])}</div>
        <div class="faq-a">{esc(f["a"])}</div>
      </div>"""
            for f in pg["faq"]
        )
        body = f"""
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="{esc(app_href)}">{esc(home_lbl)}</a>
    <span>/</span>
    <span>{esc(crumb)}</span>
  </nav>
  <article class="art-article">
    <header class="art-header">
      <div class="art-meta-row">
        <span class="art-tag">{esc("Kompatybilność" if lang == "pl" else "Compatibility")}</span>
        <span>{"Aktualizacja" if lang == "pl" else "Updated"}: 2026-12-24</span>
      </div>
      <h1 class="art-h1">{esc(pg["h1"])}</h1>
      <p class="art-lead">{esc(pg["lead"])}</p>
    </header>
    <div class="prose">
{pg["body_html"]}
      <h2>{esc(faq_title)}</h2>
      <div class="landing-faq-grid">
{faq_items_html}
      </div>
    </div>
  </article>
"""
        ld_list = [
            {
                "@context": "https://schema.org",
                "@type": "CollectionPage",
                "name": pg["title"],
                "description": pg["meta_desc"],
                "url": f"{base}{cur_path}",
                "inLanguage": lang,
            },
            {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": [
                    {"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}}
                    for f in pg["faq"]
                ],
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": home_lbl, "item": f"{base}{'/pl/' if lang == 'pl' else '/en/'}"},
                    {"@type": "ListItem", "position": 2, "name": crumb, "item": f"{base}{cur_path}"},
                ],
            },
        ]
        og_src = SRC_DIR / "assets" / "og" / f"brands-{lang}.png"
        og_path = None
        if og_src.exists():
            og_dst = DIST_DIR / "assets" / "og" / og_src.name
            og_dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(og_src, og_dst)
            og_path = f"/assets/og/{og_src.name}"
        html_out = render_editorial_shell(
            cfg,
            lang=lang,
            depth=2,
            title=pg["title"],
            desc=pg["meta_desc"],
            canonical_path=cur_path,
            alt_pl_path=pl_path,
            alt_en_path=en_path,
            body_inner_html=body,
            json_ld=ld_list,
            include_adsense=True,
            og_image_path=og_path,
        )
        write_text(DIST_DIR / cur_path.strip("/") / "index.html", html_out)
        urls.append((cur_path, pl_path, en_path))
    return urls


def build_faq_pages(cfg: dict) -> list[tuple[str, str, str]]:
    base = cfg["baseUrl"].rstrip("/")
    urls = []
    pl_path = faq_url("pl")
    en_path = faq_url("en")
    for lang in ("pl", "en"):
        ed = LANDING_EDITORIAL[lang]
        cur_path = pl_path if lang == "pl" else en_path
        app_href = rel_href("/pl/" if lang == "pl" else "/en/", 2)
        priv_href = rel_href(privacy_url(lang), 2)
        home_lbl = "Kokpit CSV" if lang == "pl" else "CSV Cockpit"
        title = (
            "FAQ — Pytania o MyAutoStats i eksport CSV"
            if lang == "pl"
            else "FAQ — MyAutoStats & Car CSV Analysis"
        )
        desc = (
            "Odpowiedzi o analizę CSV (MyToyota, Lexus Link+, Volvo), prywatność w przeglądarce, sklejanie postojów, spalanie ważone i nowe marki."
            if lang == "pl"
            else "Answers on analyzing MyToyota, Lexus Link+ & Volvo CSV exports, local privacy, stop stitching, distance-weighted fuel burn, and new brands."
        )
        h1 = ed["faq_title"]
        lead = (
            "Najważniejsze pytania i konkretne odpowiedzi o działaniu MyAutoStats, eksporcie przejazdów (MyToyota, Lexus Link+, Volvo Cars), obliczaniu spalania ważonego dystansem oraz bezpieczeństwie Twoich danych."
            if lang == "pl"
            else "Clear answers to the most common questions about how MyAutoStats works, exporting trip logs (MyToyota, Lexus Link+, Volvo Cars), distance-weighted fuel math, and local browser privacy."
        )
        cta_t = "Gotowy sprawdzić własne przejazdy?" if lang == "pl" else "Ready to analyze your own trips?"
        cta_s = (
            "Wgraj jeden lub kilka plików CSV (MyToyota, Lexus Link+, Volvo Cars) — obliczenia działają w 100% lokalnie w przeglądarce, bez rejestracji."
            if lang == "pl"
            else "Drop one or multiple CSV files (MyToyota, Lexus Link+, Volvo Cars) — all calculations run 100% locally in your browser with no account."
        )
        cta_b = "Otwórz kokpit CSV →" if lang == "pl" else "Open CSV Cockpit →"
        guide_href = rel_href(guide_url(lang), 2)
        guide_link_lbl = "Instrukcja obsługi →" if lang == "pl" else "User guide →"
        priv_link_lbl = "Polityka prywatności →" if lang == "pl" else "Privacy policy →"

        faq_items_html = "\n".join(
            f"""      <div class="faq-item">
        <div class="faq-q">{esc(f["q"])}</div>
        <div class="faq-a">{esc(f["a"])}</div>
      </div>"""
            for f in ed["faq"]
        )

        ld_list = [
            {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": f["q"],
                        "acceptedAnswer": {"@type": "Answer", "text": f["a"]}
                    }
                    for f in ed["faq"]
                ]
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": home_lbl, "item": f"{base}{'/pl/' if lang == 'pl' else '/en/'}"},
                    {"@type": "ListItem", "position": 2, "name": "FAQ", "item": f"{base}{cur_path}"}
                ]
            }
        ]

        body = f"""
  <article class="article-layout">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="{esc(app_href)}">{esc(home_lbl)}</a>
      <span>/</span>
      <span>FAQ</span>
    </nav>
    <header class="art-header">
      <div class="art-meta">
        <span class="art-tag">{esc('FAQ · Pomoc' if lang == 'pl' else 'FAQ · Help')}</span>
        <span>{esc('MyAutoStats · 100% lokalnie' if lang == 'pl' else 'MyAutoStats · 100% local')}</span>
      </div>
      <h1 class="art-h1">{esc(h1)}</h1>
      <p class="art-lead">{esc(lead)}</p>
    </header>
    <div class="prose">
      <div class="landing-faq-grid">
{faq_items_html}
      </div>
      <div class="cta-banner" style="margin-top:26px">
        <div>
          <div class="cta-banner-title">{esc(cta_t)}</div>
          <div class="cta-banner-sub">{esc(cta_s)}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="dbtn" href="{esc(app_href)}" style="text-decoration:none">{esc(cta_b)}</a>
          <a class="tbtn" href="{esc(guide_href)}" style="text-decoration:none">{esc(guide_link_lbl)}</a>
          <a class="tbtn" href="{esc(priv_href)}" style="text-decoration:none">{esc(priv_link_lbl)}</a>
        </div>
      </div>
    </div>
  </article>
"""
        html_out = render_editorial_shell(
            cfg,
            lang=lang,
            depth=2,
            title=title,
            desc=desc,
            canonical_path=cur_path,
            alt_pl_path=pl_path,
            alt_en_path=en_path,
            body_inner_html=body,
            json_ld=ld_list,
            include_adsense=True
        )
        write_text(DIST_DIR / cur_path.strip("/") / "index.html", html_out)
        urls.append((cur_path, pl_path, en_path))
    return urls


def build_calculator_pages(cfg: dict) -> list[tuple[str, str, str]]:
    """Build bilingual calculator hub (/pl/kalkulatory/, /en/calculators/) and 6 standalone calculators."""
    base = cfg["baseUrl"].rstrip("/")
    urls: list[tuple[str, str, str]] = []
    pl_hub = calc_hub_url("pl")
    en_hub = calc_hub_url("en")
    calc_ver = cfg.get("_calc_ver", "1")

    for lang in ("pl", "en"):
        hub = CALC_HUB[lang]
        cur_hub = pl_hub if lang == "pl" else en_hub
        app_href = rel_href("/pl/" if lang == "pl" else "/en/", 2)
        home_lbl = "Kokpit CSV" if lang == "pl" else "CSV Cockpit"
        hub_name = "Kalkulatory" if lang == "pl" else "Calculators"
        faq_title = "Najczęstsze pytania (FAQ)" if lang == "pl" else "Frequently Asked Questions"
        cards_html = "\n".join(
            f"""      <a class="calc-hub-card" href="{esc(c[lang]["slug"])}/">
        <div class="calc-hub-tag">{esc(c[lang]["card_tag"])}</div>
        <h2 class="calc-hub-title">{esc(c[lang]["card_title"])}</h2>
        <p class="calc-hub-desc">{esc(c[lang]["card_desc"])}</p>
        <span class="calc-hub-cta">{esc("Otwórz kalkulator →" if lang == "pl" else "Open calculator →")}</span>
      </a>"""
            for c in CALCULATORS
        )
        hub_guide_html = annotate_tables_for_mobile(hub.get("guide_html", ""))
        hub_faq = hub.get("faq", [])
        hub_faq_html = ""
        if hub_faq:
            items_html = "\n".join(
                f"""      <div class="faq-item">
        <div class="faq-q">{esc(f["q"])}</div>
        <div class="faq-a">{esc(f["a"])}</div>
      </div>"""
                for f in hub_faq
            )
            hub_faq_html = f"""
    <h2>{esc(faq_title)}</h2>
    <div class="landing-faq-grid">
{items_html}
    </div>"""
        hub_body = f"""
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="{esc(app_href)}">{esc(home_lbl)}</a>
    <span>/</span>
    <span>{esc(hub_name)}</span>
  </nav>
  <div class="hub-hero">
    <h1 class="hub-h1">{esc(hub["h1"])}</h1>
    <p class="hub-sub">{esc(hub["lead"])}</p>
  </div>
  <div class="calc-hub-grid">
{cards_html}
  </div>
  <section class="prose" style="margin-top:34px">
{hub_guide_html}{hub_faq_html}
  </section>
  {render_ad_slot(cfg, "hubBottom", lang, variant="horizontal")}
  <div class="cta-banner" style="margin-top:26px">
    <div>
      <div class="cta-banner-title">{esc(hub["cta_t"])}</div>
      <div class="cta-banner-sub">{esc(hub["cta_s"])}</div>
    </div>
    <a class="dbtn" href="{esc(app_href)}" style="text-decoration:none">{esc(hub["cta_b"])}</a>
  </div>
"""
        hub_ld = [
            {
                "@context": "https://schema.org",
                "@type": "CollectionPage",
                "name": hub["title"],
                "description": hub["meta_desc"],
                "url": f"{base}{cur_hub}",
                "inLanguage": lang,
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": home_lbl, "item": f"{base}{'/pl/' if lang == 'pl' else '/en/'}"},
                    {"@type": "ListItem", "position": 2, "name": hub_name, "item": f"{base}{cur_hub}"},
                ],
            },
        ]
        if hub_faq:
            hub_ld.append(
                {
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": [
                        {"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}}
                        for f in hub_faq
                    ],
                }
            )
        hub_html = render_editorial_shell(
            cfg,
            lang=lang,
            depth=2,
            title=hub["title"],
            desc=hub["meta_desc"],
            canonical_path=cur_hub,
            alt_pl_path=pl_hub,
            alt_en_path=en_hub,
            body_inner_html=hub_body,
            json_ld=hub_ld,
            include_adsense=True,
        )
        write_text(DIST_DIR / cur_hub.strip("/") / "index.html", hub_html)
        urls.append((cur_hub, pl_hub, en_hub))

    for calc in CALCULATORS:
        pl_path = calc_url("pl", calc["pl"]["slug"])
        en_path = calc_url("en", calc["en"]["slug"])
        for lang in ("pl", "en"):
            loc = calc[lang]
            cur_path = pl_path if lang == "pl" else en_path
            app_href = rel_href("/pl/" if lang == "pl" else "/en/", 3)
            hub_href = rel_href(pl_hub if lang == "pl" else en_hub, 3)
            home_lbl = "Kokpit CSV" if lang == "pl" else "CSV Cockpit"
            hub_name = "Kalkulatory" if lang == "pl" else "Calculators"
            faq_title = "Najczęstsze pytania (FAQ)" if lang == "pl" else "Frequently Asked Questions"
            other_calcs = [c for c in CALCULATORS if c["id"] != calc["id"]]
            related_html = "\n".join(
                f'        <a class="calc-rel-card" href="../{esc(oc[lang]["slug"])}/">'
                f'<span class="calc-hub-tag">{esc(oc[lang]["card_tag"])}</span>'
                f'<strong>{esc(oc[lang]["card_title"])}</strong></a>'
                for oc in other_calcs
            )
            faq_items_html = "\n".join(
                f"""      <div class="faq-item">
        <div class="faq-q">{esc(f["q"])}</div>
        <div class="faq-a">{esc(f["a"])}</div>
      </div>"""
                for f in loc["faq"]
            )
            mubi_calc_ctx = MUBI_CONTEXT_BY_CALC.get(calc["id"]) if lang == "pl" else None
            partner_calc_html = render_mubi_callout(*mubi_calc_ctx) if mubi_calc_ctx else ""
            if not partner_calc_html:
                aff_calc_ctx = AFFILIATE_CONTEXT_BY_CALC.get(calc["id"])
                if aff_calc_ctx:
                    p_key, p_loc, p_copy = aff_calc_ctx
                    partner_calc_html = render_affiliate_callout(cfg, p_key, lang, *p_copy[lang], p_loc)

            body = f"""
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="{esc(app_href)}">{esc(home_lbl)}</a>
    <span>/</span>
    <a href="{esc(hub_href)}">{esc(hub_name)}</a>
    <span>/</span>
    <span>{esc(loc["card_tag"])}</span>
  </nav>
  <article class="art-article">
    <header class="art-header">
      <div class="art-meta-row">
        <span class="art-tag">{esc(loc["card_tag"])}</span>
        <span>{"Aktualizacja" if lang == "pl" else "Updated"}: {esc(calc["updated"])}</span>
        <span>{"Autor" if lang == "pl" else "Author"}: <strong>Wojciech Latacz</strong></span>
      </div>
      <h1 class="art-h1">{esc(loc["title"])}</h1>
      <p class="art-lead">{esc(loc["lead"])}</p>
    </header>
    <div class="prose">
{replace_calc_ad_slots(loc["body_html"], cfg, lang)}{partner_calc_html}
      <h2>{esc(faq_title)}</h2>
      <div class="landing-faq-grid">
{faq_items_html}
      </div>
      <h2>{esc("Pozostałe kalkulatory" if lang == "pl" else "More Calculators")}</h2>
      <div class="calc-rel-grid">
{related_html}
      </div>
      <div class="cta-banner" style="margin-top:26px">
        <div>
          <div class="cta-banner-title">{esc(CALC_HUB[lang]["cta_t"])}</div>
          <div class="cta-banner-sub">{esc(CALC_HUB[lang]["cta_s"])}</div>
        </div>
        <a class="dbtn" href="{esc(app_href)}" style="text-decoration:none">{esc(CALC_HUB[lang]["cta_b"])}</a>
      </div>
    </div>
  </article>
"""
            ld_list = [
                {
                    "@context": "https://schema.org",
                    "@type": "WebApplication",
                    "name": loc["title"],
                    "url": f"{base}{cur_path}",
                    "applicationCategory": "UtilitiesApplication",
                    "operatingSystem": "All",
                    "inLanguage": lang,
                    "description": loc["meta_desc"],
                    "offers": {"@type": "Offer", "price": "0", "priceCurrency": "PLN" if lang == "pl" else "EUR"},
                    "author": {"@type": "Person", "name": "Wojciech Latacz", "url": "https://latacz.online/"},
                },
                {
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": [
                        {"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}}
                        for f in loc["faq"]
                    ],
                },
                {
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": home_lbl, "item": f"{base}{'/pl/' if lang == 'pl' else '/en/'}"},
                        {"@type": "ListItem", "position": 2, "name": hub_name, "item": f"{base}{pl_hub if lang == 'pl' else en_hub}"},
                        {"@type": "ListItem", "position": 3, "name": loc["title"], "item": f"{base}{cur_path}"},
                    ],
                },
            ]
            calc_og_src = SRC_DIR / "assets" / "og" / f"calc-{lang}-{calc['id']}.png"
            calc_og_path = None
            if calc_og_src.exists():
                calc_og_dst = DIST_DIR / "assets" / "og" / calc_og_src.name
                calc_og_dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(calc_og_src, calc_og_dst)
                calc_og_path = f"/assets/og/{calc_og_src.name}"
            calc_script = f'\n<script defer src="{esc(rel_href("/assets/calc.js", 3))}?v={calc_ver}"></script>'
            html_out = render_editorial_shell(
                cfg,
                lang=lang,
                depth=3,
                title=loc["seo_title"],
                desc=loc["meta_desc"],
                canonical_path=cur_path,
                alt_pl_path=pl_path,
                alt_en_path=en_path,
                body_inner_html=body,
                json_ld=ld_list,
                include_adsense=True,
                extra_body_scripts=calc_script,
                og_image_path=calc_og_path,
            )
            write_text(DIST_DIR / cur_path.strip("/") / "index.html", html_out)
            urls.append((cur_path, pl_path, en_path))

    return urls


def build_wrapped_pages(cfg: dict) -> list[tuple[str, str, str]]:
    base = cfg["baseUrl"].rstrip("/")
    urls = []
    pl_path = wrapped_url("pl")
    en_path = wrapped_url("en")
    wrapped_js_ver = cfg.get("_wrapped_js_ver", "1")

    for lang in ("pl", "en"):
        w = WRAPPED_PAGES[lang]
        cur_path = pl_path if lang == "pl" else en_path
        app_href = rel_href("/pl/" if lang == "pl" else "/en/", 2)
        home_lbl = "Kokpit CSV" if lang == "pl" else "CSV Cockpit"
        author_name = "Wojciech Latacz"
        currency = "PLN" if lang == "pl" else "EUR"

        blocks_html = "\n".join(
            f"""      <div class="wrapped-block-card" data-accent="{esc(b["accent"])}">
        <div class="wrapped-block-head"><span class="wrapped-swatch" aria-hidden="true"></span><h3>{esc(b["title"])}</h3></div>
        <p>{esc(b["desc"])}</p>
      </div>"""
            for b in w["blocks"]
        )

        arch_html = "\n".join(
            f"""      <div class="wrapped-arch-card" data-arch="{esc(a["id"])}">
        <div class="wrapped-arch-top">
          <span class="wrapped-arch-badge">{esc(a["badge"])}</span>
          <span class="wrapped-arch-you" aria-hidden="true">{esc("✓ TWÓJ WYNIK" if lang == "pl" else "✓ YOUR MATCH")}</span>
        </div>
        <div class="wrapped-arch-rule">{esc(a["rule"])}</div>
        <p>{esc(a["desc"])}</p>
      </div>"""
            for a in w["archetypes"]
        )

        howto_html = "\n".join(f"      <li>{step}</li>" for step in w["howto_steps"])

        faq_items_html = "\n".join(
            f"""      <div class="faq-item">
        <div class="faq-q">{esc(f["q"])}</div>
        <div class="faq-a">{esc(f["a"])}</div>
      </div>"""
            for f in w["faq"]
        )

        ld_list = [
            {
                "@context": "https://schema.org",
                "@type": "WebApplication",
                "name": "[re:auto] — MyAutoStats",
                "url": f"{base}{cur_path}",
                "applicationCategory": "UtilitiesApplication",
                "operatingSystem": "All",
                "inLanguage": lang,
                "description": w["meta_desc"],
                "offers": {"@type": "Offer", "price": "0", "priceCurrency": currency},
                "author": {"@type": "Person", "name": author_name, "url": "https://latacz.online/"}
            },
            {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": f["q"],
                        "acceptedAnswer": {"@type": "Answer", "text": f["a"]}
                    }
                    for f in w["faq"]
                ]
            }
        ]

        body = f"""
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="{esc(app_href)}">{esc(home_lbl)}</a>
    <span>/</span>
    <span>[re:auto]</span>
  </nav>

  <section class="wrapped-hero">
    <div class="wrapped-hero-copy">
      <div class="wrapped-eyebrow"><span class="wr-swatches" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>{esc(w["eyebrow"])}</span></div>
      <h1 class="wrapped-h1">{esc(w["h1"])}</h1>
      <p class="wrapped-lead">{esc(w["lead"])}</p>

      <div class="wrapped-dropz" id="wrapped-dropz">
        <input type="file" id="wrapped-finput" accept=".csv,text/csv,text/plain" multiple>
        <div class="wrapped-drop-title">{esc(w["drop_title"])}</div>
        <div class="wrapped-drop-sub">{esc(w["drop_sub"])}</div>
        <div class="wrapped-drop-actions">
          <label class="wbtn-primary" for="wrapped-finput">{esc(w["btn_upload"])}</label>
          <button type="button" class="wbtn-secondary" id="wrapped-btn-demo">{esc(w["btn_demo"])}</button>
          <button type="button" class="wbtn-danger" id="wrapped-btn-clear" style="display:none">{esc(w["btn_clear"])}</button>
        </div>

        <div class="wrapped-controls">
          <div class="wrapped-ctrl-group">
            <span class="wrapped-ctrl-lbl">{esc(w["lbl_layout"])}:</span>
            <button type="button" class="wrapped-pill on" data-wrapped-layout="telemetry">{esc(w["layout_telemetry"])}</button>
            <button type="button" class="wrapped-pill" data-wrapped-layout="ticket">{esc(w["layout_ticket"])}</button>
            <button type="button" class="wrapped-pill" data-wrapped-layout="poster">{esc(w["layout_poster"])}</button>
          </div>
          <div class="wrapped-ctrl-group" id="wrapped-strip-group">
            <span class="wrapped-ctrl-lbl">{esc(w["lbl_metric"])}:</span>
            <button type="button" class="wrapped-pill on" data-wrapped-metric="liters">{esc(w["metric_liters"])}</button>
            <button type="button" class="wrapped-pill" data-wrapped-metric="km">{esc(w["metric_km"])}</button>
          </div>
          <div class="wrapped-ctrl-group">
            <span class="wrapped-ctrl-lbl">{esc(w["lbl_range"])}:</span>
            <button type="button" class="wrapped-pill on" data-wrapped-preset="year">{esc(w["range_year"])}</button>
            <button type="button" class="wrapped-pill" data-wrapped-preset="12m">{esc(w["range_12m"])}</button>
          </div>
          <div class="wrapped-ctrl-group">
            <span class="wrapped-ctrl-lbl">{esc("Format" if lang == "pl" else "Aspect")}:</span>
            <button type="button" class="wrapped-pill on" data-wrapped-aspect="feed">{esc("4:5 Feed")}</button>
            <button type="button" class="wrapped-pill" data-wrapped-aspect="story">{esc("9:16 Story")}</button>
          </div>
          <div class="wrapped-ctrl-group">
            <span class="wrapped-ctrl-lbl">{esc(w["lbl_style"])}:</span>
            <button type="button" class="wrapped-pill on" data-wrapped-theme="wrapped">{esc(w["style_wrapped"])}</button>
            <button type="button" class="wrapped-pill" data-wrapped-theme="dark">{esc(w["style_dark"])}</button>
            <button type="button" class="wrapped-pill" data-wrapped-theme="porsche">{esc(w["style_porsche"])}</button>
            <button type="button" class="wrapped-pill" data-wrapped-theme="light">{esc(w["style_light"])}</button>
          </div>
          <div class="wrapped-ctrl-group">
            <span class="wrapped-ctrl-lbl">{esc(w["lbl_units"])}:</span>
            <button type="button" class="wrapped-pill on" data-wrapped-fuel-unit="l100">l/100</button>
            <button type="button" class="wrapped-pill" data-wrapped-fuel-unit="mpg_uk">MPG UK</button>
            <button type="button" class="wrapped-pill" data-wrapped-fuel-unit="mpg_us">MPG US</button>
            <button type="button" class="wrapped-pill on" data-wrapped-dist-unit="km">km</button>
            <button type="button" class="wrapped-pill" data-wrapped-dist-unit="mi">mi</button>
          </div>
        </div>

        <div class="wrapped-status" id="wrapped-status"></div>
        <div class="wrapped-err" id="wrapped-err" role="alert"></div>
      </div>
    </div>

    <div class="wrapped-preview-col">
      <div class="wrapped-canvas-frame">
        <canvas id="wrapped-canvas" width="1080" height="1350" aria-label="{esc(w["title"])}"></canvas>
      </div>
      <div class="wrapped-export-bar">
        <button type="button" class="wbtn-primary" id="wrapped-btn-download">{esc(w["btn_download"])}</button>
        <button type="button" class="wbtn-secondary" id="wrapped-btn-copy">{esc(w["btn_copy"])}</button>
        <button type="button" class="wbtn-secondary" id="wrapped-btn-share">{esc(w["btn_share"])}</button>
        <button type="button" class="wbtn-secondary wbtn-caption" id="wrapped-btn-caption">{esc("Kopiuj opis posta (FB / Reddit / Wykop)" if lang == "pl" else "Copy post caption (FB / Reddit / X)")}</button>
      </div>
      <div class="wrapped-support-strip" id="wrapped-support-strip">
        <span class="wrapped-support-text" id="wrapped-support-text">{esc("Podoba Ci się karta? Wgraj swój CSV — projekt jest w 100% darmowy." if lang == "pl" else "Like your card? Upload your CSV — MyAutoStats is 100% free.")}</span>
        <div class="wrapped-support-actions">
          <a class="wrapped-support-btn" data-cta-loc="re-auto" href="https://buycoffee.to/autostats" target="_blank" rel="noopener noreferrer"><svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg><span id="wrapped-support-btn-txt">{esc("Wesprzyj projekt · postaw kawę" if lang == "pl" else "Support project · buy a coffee")}</span><span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>

    <p class="wrapped-privacy-note">{esc(w["privacy_note"])}</p>
  </section>

  <nav class="wrapped-jump-bar" aria-label="{esc('Sekcje strony [re:auto]' if lang == 'pl' else '[re:auto] page sections')}">
    <a class="wrapped-jump-link wrapped-jump-arch" href="#wrapped-archetypes">
      <span class="wjl-dot" style="background:var(--wr-magenta)"></span>
      <span>{esc('6 archetypów kierowcy' if lang == 'pl' else '6 Driver Archetypes')}</span>
      <span class="wjl-live" id="wrapped-live-arch"></span>
      <span class="wjl-arrow" aria-hidden="true">↓</span>
    </a>
    <a class="wrapped-jump-link" href="#wrapped-blocks">
      <span class="wjl-dot" style="background:var(--wr-cyan)"></span>
      <span>{esc('6 bloków danych na karcie' if lang == 'pl' else '6 Data Blocks on Card')}</span>
      <span class="wjl-arrow" aria-hidden="true">↓</span>
    </a>
    <a class="wrapped-jump-link" href="#wrapped-howto">
      <span class="wjl-dot" style="background:var(--wr-amber)"></span>
      <span>{esc('Jak pobrać CSV' if lang == 'pl' else 'How to Export CSV')}</span>
      <span class="wjl-arrow" aria-hidden="true">↓</span>
    </a>
  </nav>

  <section class="wrapped-section wrapped-showcase" id="wrapped-archetypes">
    <div class="wrapped-sec-eyebrow">{esc(w["arch_eyebrow"])}</div>
    <h2 class="wrapped-sec-title">{esc(w["arch_title"])}</h2>
    <p class="wrapped-sec-intro">{esc(w["arch_intro"])}</p>
    <div class="wrapped-arch-grid">
{arch_html}
    </div>
  </section>

  <section class="wrapped-section wrapped-showcase" id="wrapped-blocks">
    <div class="wrapped-sec-eyebrow">{esc(w["blocks_eyebrow"])}</div>
    <h2 class="wrapped-sec-title">{esc(w["blocks_title"])}</h2>
    <p class="wrapped-sec-intro">{esc(w["blocks_intro"])}</p>
    <div class="wrapped-blocks-grid">
{blocks_html}
    </div>
  </section>

  <section class="wrapped-section" id="wrapped-howto">
    <div class="wrapped-howto">
      <h2 class="wrapped-sec-title" style="margin-bottom:8px">{esc(w["howto_title"])}</h2>
      <ol>
{howto_html}
      </ol>
    </div>

    <div class="wrapped-cta-box">
      <div>
        <div class="wrapped-cta-title">{esc(w["cta_cockpit_title"])}</div>
        <div class="wrapped-cta-sub">{esc(w["cta_cockpit_sub"])}</div>
      </div>
      <a href="{esc(app_href)}" class="wbtn-primary" style="text-decoration:none">{esc(w["cta_cockpit_btn"])}</a>
    </div>
  </section>

  <section class="wrapped-section">
    <h2 class="wrapped-sec-title" style="margin-bottom:18px">{esc(w["faq_title"])}</h2>
    <div class="landing-faq-grid">
{faq_items_html}
    </div>
  </section>
  <div id="wrapped-toast" role="status" aria-live="polite"></div>
"""
        wrapped_og_src = SRC_DIR / "assets" / "og" / f"re-auto-{lang}.png"
        wrapped_og_path = None
        if wrapped_og_src.exists():
            wrapped_og_dst = DIST_DIR / "assets" / "og" / wrapped_og_src.name
            wrapped_og_dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(wrapped_og_src, wrapped_og_dst)
            wrapped_og_path = f"/assets/og/{wrapped_og_src.name}"
        wrapped_script_tag = f'\n<script defer src="{esc(rel_href("/assets/wrapped.js", 2))}?v={esc(wrapped_js_ver)}"></script>'
        html_out = render_editorial_shell(
            cfg,
            lang=lang,
            depth=2,
            title=w["title"],
            desc=w["meta_desc"],
            canonical_path=cur_path,
            alt_pl_path=pl_path,
            alt_en_path=en_path,
            body_inner_html=body,
            json_ld=ld_list,
            include_adsense=False,
            body_class="wrapped-page",
            extra_body_scripts=wrapped_script_tag,
            og_image_path=wrapped_og_path,
        )
        write_text(DIST_DIR / cur_path.strip("/") / "index.html", html_out)
        urls.append((cur_path, pl_path, en_path))
    return urls


def build_404_page(cfg: dict) -> None:
    csp = build_csp(cfg, is_editorial=True)
    css_ver = cfg.get("_css_ver", "1")
    fonts_ver = cfg.get("_fonts_ver", "1")
    html_out = f"""<!DOCTYPE html>
<html lang="pl" data-theme="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="{esc(csp)}">
<title>404 — Nie znaleziono strony / Page Not Found — MyAutoStats</title>
<link rel="icon" type="image/svg+xml" href="{FAVICON_DATA_URI}">
<link rel="stylesheet" href="/assets/style.css?v={esc(css_ver)}">
</head>
<body>
<header class="topbar">
  <div class="topbar-inner">
    <a href="/pl/" class="tbl" style="text-decoration:none">
      <div class="tlogo" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="22" height="22" fill="none">
          <path d="M8 27 A13 13 0 1 1 32 27" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>
          <path d="M12.5 29 V15.5 L20 23 L27.5 15.5 V29" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="30" cy="12" r="2.8" fill="#bd4a28"/>
        </svg>
      </div>
      <div class="tbl-text">
        <div class="ttitle">MyAutoStats</div>
        <div class="tsub">myautostats.com · info@myautostats.com</div>
      </div>
    </a>
    <div class="topbar-actions">
      <a href="/pl/re-auto/" class="tbtn tbtn-wrapped" style="text-decoration:none"><span>[re:auto]</span></a>
      <a href="/pl/analizy/" class="tbtn tbtn-blog" style="text-decoration:none">Blog i raporty</a>
      <a href="/pl/faq/" class="tbtn" style="text-decoration:none">FAQ</a>
      <a href="/pl/" class="tbtn primary" style="text-decoration:none">Otwórz kokpit CSV →</a>
      <button type="button" class="tbtn icon-only theme-toggle-btn" data-theme-toggle="1" aria-label="Toggle theme" title="Motyw jasny / ciemny">
        <svg class="ico ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        <svg class="ico ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      </button>
    </div>
  </div>
</header>

<main class="content-wrap">
  <section class="err404-card" aria-labelledby="err404-heading">
    <div class="err404-code">HTTP 404 · TELEMETRY ROUTE NOT FOUND</div>
    <h1 class="err404-h1" id="err404-heading">Nie znaleziono tej strony</h1>
    <p class="err404-desc">Link może być nieaktualny albo zawiera literówkę. Wróć do kokpitu analizy plików CSV lub przejrzyj raporty spalania.</p>
    <p class="err404-desc-en">This page does not exist or has been moved. Return to the CSV telemetry cockpit or browse our real-world fuel economy insights.</p>
    <div class="err404-actions">
      <a href="/pl/" class="dbtn" style="text-decoration:none">Kokpit CSV (PL) →</a>
      <a href="/en/" class="dbtn-ghost" style="text-decoration:none">CSV Cockpit (EN) →</a>
      <a href="/pl/analizy/" class="tbtn" style="text-decoration:none">Analizy i raporty (PL)</a>
      <a href="/en/insights/" class="tbtn" style="text-decoration:none">Insights (EN)</a>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="footer-top-row">
    <div class="footer-credit">Created by <strong>Wojciech Latacz</strong></div>
    <div class="footer-support-actions">
      <a class="footer-support-btn" data-cta-loc="footer" href="https://buycoffee.to/autostats" target="_blank" rel="noopener noreferrer"><svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg><span>Wesprzyj projekt · postaw kawę</span><span class="footer-ext" aria-hidden="true">↗</span></a>
    </div>
  </div>
  <div class="footer-links">
    <a href="/pl/"><span>MyAutoStats CSV</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="/pl/re-auto/"><span>[re:auto]</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="/pl/analizy/"><span>Blog i raporty</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="/pl/faq/"><span>FAQ</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="/pl/o-projekcie/"><span>O projekcie</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="/pl/kontakt/"><span>Kontakt</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="/pl/prywatnosc/"><span>Prywatność</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="/pl/regulamin/"><span>Regulamin</span></a>
    <span class="footer-sep" aria-hidden="true">•</span>
    <a href="mailto:info@myautostats.com"><span>info@myautostats.com</span></a>
  </div>
</footer>
<script defer src="/assets/theme-toggle.js?v={esc(fonts_ver)}"></script>
</body>
</html>
"""
    write_text(DIST_DIR / "404.html", html_out)


def build_sitemap_and_robots(
    cfg: dict,
    url_triples: list[tuple[str, str, str]],
    extra_paths: list[str] | None = None,
    lastmod_map: dict[str, str] | None = None,
) -> None:
    base = cfg["baseUrl"].rstrip("/")
    lmap = lastmod_map or {}
    entries = []
    for p in (extra_paths or []):
        lm = lmap.get(p)
        lm_line = f"\n    <lastmod>{esc(lm)}</lastmod>" if lm else ""
        entries.append(f"""  <url>
    <loc>{esc(base + p)}</loc>{lm_line}
  </url>""")
    for loc_path, pl_path, en_path in url_triples:
        lm = lmap.get(loc_path)
        lm_line = f"\n    <lastmod>{esc(lm)}</lastmod>" if lm else ""
        entries.append(f"""  <url>
    <loc>{esc(base + loc_path)}</loc>{lm_line}
    <xhtml:link rel="alternate" hreflang="pl" href="{esc(base + pl_path)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="{esc(base + en_path)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="{esc(base + pl_path)}"/>
  </url>""")

    sitemap = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + "\n".join(entries)
        + "\n</urlset>\n"
    )
    write_text(DIST_DIR / "sitemap.xml", sitemap)
    write_text(DIST_DIR / "robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {base}/sitemap.xml\n")


def build() -> Path:
    cfg = load_config()
    html = read_text(SRC_DIR / "index.html")

    css_pattern = re.compile(r"<!-- BUILD:CSS -->(.*?)<!-- /BUILD:CSS -->", re.DOTALL)
    js_pattern = re.compile(r"<!-- BUILD:JS -->(.*?)<!-- /BUILD:JS -->", re.DOTALL)

    css_match = css_pattern.search(html)
    js_match = js_pattern.search(html)
    if not css_match or not js_match:
        raise RuntimeError("Missing BUILD:CSS or BUILD:JS markers in src/index.html")

    css_hrefs = re.findall(r'href="([^"]+)"', css_match.group(1))
    js_srcs = re.findall(r'src="([^"]+)"', js_match.group(1))

    combined_css_raw = "\n".join(
        f"/* === {href} === */\n" + read_text(SRC_DIR / href)
        for href in css_hrefs
    )
    combined_css = minify_css(combined_css_raw)
    combined_js_raw = "\n".join(
        f"/* === {src} === */\n" + read_text(SRC_DIR / src)
        for src in js_srcs
    )
    combined_js = minify_js_safe(combined_js_raw)

    wrapped_js_srcs = [
        "js/core/utils.js",
        "js/core/csv-parser.js",
        "js/core/merge.js",
        "js/core/stitch.js",
        "js/core/year-card.js",
        "js/storage/db.js",
        "js/wrapped-page.js",
    ]
    wrapped_js_raw = "\n".join(
        f"/* === {src} === */\n" + read_text(SRC_DIR / src)
        for src in wrapped_js_srcs
    )
    wrapped_js = minify_js_safe(wrapped_js_raw)

    fonts_js = "(function(){})();\n"
    theme_toggle_js = (
        "(function(){"
        "function apply(t){var r=t==='dark'?'dark':'light';document.documentElement.setAttribute('data-theme',r);"
        "try{localStorage.setItem('myautostats_theme',r);}catch(_){}}"
        "try{var s=localStorage.getItem('myautostats_theme');if(s==='dark'||s==='light')apply(s);}catch(_){}"
        "function track(n,d){try{if(Array.isArray(window.dataLayer)){var p={event:n};if(d){for(var k in d){if(Object.prototype.hasOwnProperty.call(d,k))p[k]=d[k];}}window.dataLayer.push(p);}}catch(_){}}"
        "var pg=location.pathname||'/';"
        "document.addEventListener('click',function(e){"
        "var t=e.target;"
        "var b=t&&t.closest?t.closest('[data-theme-toggle]'):null;"
        "if(b){var cur=document.documentElement.getAttribute('data-theme');apply(cur==='dark'?'light':'dark');return;}"
        "var c=t&&t.closest?t.closest('[data-consent-settings]'):null;"
        "if(c){if(window.googlefc&&typeof window.googlefc.showRevocationMessage==='function'){window.googlefc.showRevocationMessage();}else{var isEn=(document.documentElement.lang||'pl')==='en';window.location.href=isEn?'/en/privacy/':'/pl/prywatnosc/';}return;}"
        "var a=t&&t.closest?t.closest('a[href]'):null;"
        "if(a){var h=a.getAttribute('href')||'';var lg=document.documentElement.lang||'pl';var loc=a.getAttribute('data-cta-loc')||'';"
        "var pr=a.getAttribute('data-affiliate-partner')||'';"
        "var pl=loc?{lang:lg,loc:loc}:{lang:lg};"
        "if(pr){var ap={lang:lg,partner:pr};if(loc)ap.loc=loc;track('outbound_affiliate',ap);}"
        "else if(h.indexOf('mubi.pl')!==-1){track('outbound_mubi',pl);}"
        "else if(h.indexOf('buycoffee.to')!==-1){track('outbound_coffee',pl);}"
        "else if(h.charAt(0)!=='#'&&h.indexOf('mailto:')!==0){"
        "try{var u=new URL(h,location.href);if(u.origin===location.origin){"
        "var up=u.pathname||'';"
        "if(up==='/pl/'||up==='/en/'){track('article_to_cockpit',{lang:lg,from:pg});}"
        "else if(up.indexOf('/re-auto/')!==-1&&pg!==up){track('article_to_reauto',{lang:lg,from:pg});}"
        "else if((up.indexOf('/kalkulatory/')!==-1||up.indexOf('/calculators/')!==-1)&&pg!==up){track('article_to_calc',{lang:lg,from:pg});}"
        "}}catch(_){}"
        "}}"
        "});"
        "if(document.querySelector('article,.prose')){"
        "var fired={};var tick=false;"
        "window.addEventListener('scroll',function(){"
        "if(tick)return;tick=true;"
        "requestAnimationFrame(function(){tick=false;"
        "var doc=document.documentElement;"
        "var max=(doc.scrollHeight||0)-(window.innerHeight||0);"
        "if(max<200)return;"
        "var pct=Math.round(((window.scrollY||doc.scrollTop||0)/max)*100);"
        "var marks=[25,50,75,90];"
        "for(var i=0;i<marks.length;i++){var m=marks[i];if(pct>=m&&!fired[m]){fired[m]=1;track('scroll_depth',{percent:m,lang:document.documentElement.lang||'pl',path:pg});}}"
        "});"
        "},{passive:true});"
        "}"
        "var links=document.querySelectorAll('.toc-side a[href^=\"#\"]');"
        "if(links.length&&'IntersectionObserver' in window){"
        "var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a;});"
        "var heads=[];Object.keys(map).forEach(function(id){var el=document.getElementById(id);if(el)heads.push(el);});"
        "function setActive(id){links.forEach(function(a){a.classList.toggle('is-active',a===map[id]);});}"
        "if(heads.length){setActive(heads[0].id);"
        "var io=new IntersectionObserver(function(es){"
        "es.forEach(function(en){if(en.isIntersecting)setActive(en.target.id);});"
        "},{rootMargin:'-84px 0px -65% 0px',threshold:0});"
        "heads.forEach(function(h){io.observe(h);});}"
        "}"
        "})();\n"
    )

    calc_js_srcs = [
        "js/calc/hev-breakeven.js",
        "js/calc/highway-time-cost.js",
        "js/calc/unit-trip-cost.js",
        "js/calc/tco-5yr.js",
        "js/calc/pump-error.js",
        "js/calc/winter-short-cost.js",
        "js/calc/share.js",
    ]
    calc_js_raw = "\n".join(
        f"/* === {src} === */\n" + read_text(SRC_DIR / src)
        for src in calc_js_srcs
    )
    calc_js = minify_js_safe(calc_js_raw)
    ads_init_src = SRC_DIR / "js" / "ads-init.js"
    ads_init_js = minify_js_safe(read_text(ads_init_src)) if ads_init_src.exists() else ""

    cfg["_inline_css"] = combined_css
    cfg["_css_ver"] = hashlib.sha256(combined_css.encode("utf-8")).hexdigest()[:8]
    cfg["_js_ver"] = hashlib.sha256(combined_js.encode("utf-8")).hexdigest()[:8]
    cfg["_wrapped_js_ver"] = hashlib.sha256(wrapped_js.encode("utf-8")).hexdigest()[:8]
    cfg["_fonts_ver"] = hashlib.sha256((fonts_js + theme_toggle_js).encode("utf-8")).hexdigest()[:8]
    cfg["_calc_ver"] = hashlib.sha256(calc_js.encode("utf-8")).hexdigest()[:8]
    cfg["_ads_init_ver"] = hashlib.sha256(ads_init_js.encode("utf-8")).hexdigest()[:8]

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    for stale_file in (DIST_DIR / "assets" / "redirect.js", DIST_DIR / "assets" / "blog-charts.js"):
        if stale_file.exists():
            stale_file.unlink()
    stale_blog_dir = DIST_DIR / "blog"
    if stale_blog_dir.exists():
        shutil.rmtree(stale_blog_dir)

    # 1. Shared cached static assets for multi-page server deployment
    fonts_css_path = SRC_DIR / "css" / "fonts.css"
    server_css = (minify_css(read_text(fonts_css_path)) + "\n" if fonts_css_path.exists() else "") + combined_css
    cfg["_inline_css"] = server_css
    cfg["_css_ver"] = hashlib.sha256(server_css.encode("utf-8")).hexdigest()[:8]

    write_text(DIST_DIR / "assets" / "style.css", server_css)
    write_text(DIST_DIR / "assets" / "app.js", combined_js)
    write_text(DIST_DIR / "assets" / "wrapped.js", wrapped_js)
    write_text(DIST_DIR / "assets" / "fonts.js", fonts_js)
    write_text(DIST_DIR / "assets" / "theme-toggle.js", theme_toggle_js)
    write_text(DIST_DIR / "assets" / "calc.js", calc_js)
    if ads_init_js:
        write_text(DIST_DIR / "assets" / "ads-init.js", ads_init_js)
    write_text(DIST_DIR / "assets" / "og-cover.svg", OG_COVER_SVG)
    src_og_png = SRC_DIR / "assets" / "og-cover.png"
    if src_og_png.exists():
        shutil.copy2(src_og_png, DIST_DIR / "assets" / "og-cover.png")
    write_text(DIST_DIR / ".htaccess", build_htaccess(cfg))

    src_fonts_dir = SRC_DIR / "assets" / "fonts"
    font_precache = []
    if src_fonts_dir.exists():
        dst_fonts_dir = DIST_DIR / "assets" / "fonts"
        dst_fonts_dir.mkdir(parents=True, exist_ok=True)
        for fp in sorted(src_fonts_dir.glob("*.woff2")):
            shutil.copy2(fp, dst_fonts_dir / fp.name)
            font_precache.append(f"/assets/fonts/{fp.name}")

    src_icons_dir = SRC_DIR / "assets" / "icons"
    icon_precache = []
    if src_icons_dir.exists():
        dst_icons_dir = DIST_DIR / "assets" / "icons"
        dst_icons_dir.mkdir(parents=True, exist_ok=True)
        for ip in sorted(src_icons_dir.glob("*.png")):
            shutil.copy2(ip, dst_icons_dir / ip.name)
            icon_precache.append(f"/assets/icons/{ip.name}")

    src_manifest = SRC_DIR / "manifest.webmanifest"
    if src_manifest.exists():
        shutil.copy2(src_manifest, DIST_DIR / "manifest.webmanifest")
    src_manifest_en = SRC_DIR / "manifest-en.webmanifest"
    if src_manifest_en.exists():
        shutil.copy2(src_manifest_en, DIST_DIR / "manifest-en.webmanifest")

    src_preview_dir = SRC_DIR / "assets" / "preview"
    if src_preview_dir.exists():
        dst_preview_dir = DIST_DIR / "assets" / "preview"
        dst_preview_dir.mkdir(parents=True, exist_ok=True)
        for pv in sorted(src_preview_dir.glob("*.webp")):
            shutil.copy2(pv, dst_preview_dir / pv.name)
            pv_hash = hashlib.sha256(pv.read_bytes()).hexdigest()[:8]
            if pv.stem.endswith("-pl"):
                cfg["_preview_pl_ver"] = pv_hash
            elif pv.stem.endswith("-en"):
                cfg["_preview_en_ver"] = pv_hash

    src_sw = SRC_DIR / "sw.js"
    if src_sw.exists():
        precache = [
            "/pl/",
            "/en/",
            "/pl/re-auto/",
            "/en/re-auto/",
            "/manifest.webmanifest",
            "/manifest-en.webmanifest",
            f"/assets/style.css?v={cfg['_css_ver']}",
            f"/assets/app.js?v={cfg['_js_ver']}",
            f"/assets/wrapped.js?v={cfg['_wrapped_js_ver']}",
        ] + font_precache + icon_precache
        sw_hash = hashlib.sha256(
            (read_text(src_sw) + json.dumps(precache)).encode("utf-8")
        ).hexdigest()[:10]
        sw_built = (
            read_text(src_sw)
            .replace("__CACHE_NAME__", f"myautostats-shell-{sw_hash}")
            .replace("__PRECACHE_JSON__", json.dumps(precache, ensure_ascii=False))
        )
        write_text(DIST_DIR / "sw.js", sw_built)

    src_guide_dir = SRC_DIR / "assets" / "guide"
    if src_guide_dir.exists():
        dst_guide_dir = DIST_DIR / "assets" / "guide"
        dst_guide_dir.mkdir(parents=True, exist_ok=True)
        for img_path in sorted(src_guide_dir.iterdir()):
            if img_path.is_file() and not img_path.name.startswith("."):
                shutil.copy2(img_path, dst_guide_dir / img_path.name)

    # 2. Standalone single-file offline bundle (dist/myautostats.html)
    standalone = html
    standalone = re.sub(r"<!-- BUILD:(?:SEO_HEAD|TOP_WRAPPED_LINK|TOP_BLOG_LINK|ARTICLES_PREVIEW|FOOTER_SITE_LINKS|APP_RECENT_REPORTS|PWA_HEAD|APP_PREVIEW) -->.*?<!-- /BUILD:(?:SEO_HEAD|TOP_WRAPPED_LINK|TOP_BLOG_LINK|ARTICLES_PREVIEW|FOOTER_SITE_LINKS|APP_RECENT_REPORTS|PWA_HEAD|APP_PREVIEW) -->", "", standalone, flags=re.DOTALL)
    standalone = standalone.replace("<!-- BUILD:APP_MUBI_SLOT -->", "").replace("<!-- /BUILD:APP_MUBI_SLOT -->", "")
    standalone = css_pattern.sub(lambda _: f"<style>\n{combined_css}\n</style>", standalone)
    standalone = js_pattern.sub(lambda _: f"<script>\n{combined_js}\n</script>", standalone)
    standalone_file = DIST_DIR / "myautostats.html"
    write_text(standalone_file, standalone)

    # 3. Multi-page Bilingual SEO Website (/pl/ , /en/ , /pl/re-auto/ , /en/re-auto/ , /pl/analizy/... , /en/insights/... , info pages)
    # Root / is 301-redirected to /pl/ in .htaccess; dist/index.html is only a lightweight noindex fallback stub
    # so / can never serve duplicate 200-OK content competing with /pl/ in Google Search Console.
    base = cfg["baseUrl"].rstrip("/")
    adsense_id = (cfg.get("adsenseClientId") or "").strip()
    adsense_meta_line = f'<meta name="google-adsense-account" content="{esc(adsense_id)}">\n' if adsense_id else ""
    root_redirect_stub = (
        "<!DOCTYPE html>\n"
        "<html lang=\"pl\">\n"
        "<head>\n"
        "<meta charset=\"UTF-8\">\n"
        f"{adsense_meta_line}"
        "<meta http-equiv=\"refresh\" content=\"0; url=/pl/\">\n"
        f"<link rel=\"canonical\" href=\"{esc(base)}/pl/\">\n"
        "<title>MyAutoStats — Przekierowanie…</title>\n"
        "</head>\n"
        "<body>\n"
        "<p>Redirecting to <a href=\"/pl/\">MyAutoStats (PL)</a> / <a href=\"/en/\">MyAutoStats (EN)</a>…</p>\n"
        "</body>\n"
        "</html>\n"
    )
    write_text(DIST_DIR / "index.html", root_redirect_stub)
    write_text(DIST_DIR / "pl" / "index.html", build_app_page(html, cfg, "pl", depth=1, is_root=False))
    write_text(DIST_DIR / "en" / "index.html", build_app_page(html, cfg, "en", depth=1, is_root=False))

    sitemap_triples: list[tuple[str, str, str]] = [
        ("/pl/", "/pl/", "/en/"),
        ("/en/", "/pl/", "/en/"),
    ]
    sitemap_triples.extend(build_wrapped_pages(cfg))
    sitemap_triples.extend(build_hub_pages(cfg))
    build_tag_pages(cfg)
    sitemap_triples.extend(build_article_pages(cfg))
    sitemap_triples.extend(build_about_pages(cfg))
    sitemap_triples.extend(build_contact_pages(cfg))
    sitemap_triples.extend(build_privacy_pages(cfg))
    sitemap_triples.extend(build_terms_pages(cfg))
    sitemap_triples.extend(build_faq_pages(cfg))
    sitemap_triples.extend(build_guide_pages(cfg))
    sitemap_triples.extend(build_brands_pages(cfg))
    sitemap_triples.extend(build_calculator_pages(cfg))
    build_404_page(cfg)
    latest_art_date = max((a.get("updated") or a.get("published") or "" for a in ARTICLES), default="")
    sitemap_lastmod: dict[str, str] = {}
    if latest_art_date:
        sitemap_lastmod["/pl/"] = latest_art_date
        sitemap_lastmod["/en/"] = latest_art_date
        sitemap_lastmod["/pl/analizy/"] = latest_art_date
        sitemap_lastmod["/en/insights/"] = latest_art_date
    for art in ARTICLES:
        art_lm = art.get("updated") or art.get("published") or ""
        if art_lm:
            sitemap_lastmod[f"/pl/analizy/{art['pl']['slug']}/"] = art_lm
            sitemap_lastmod[f"/en/insights/{art['en']['slug']}/"] = art_lm
    for c in CALCULATORS:
        c_lm = c.get("updated") or c.get("published") or ""
        if c_lm:
            sitemap_lastmod[calc_url("pl", c["pl"]["slug"])] = c_lm
            sitemap_lastmod[calc_url("en", c["en"]["slug"])] = c_lm
    sitemap_lastmod[calc_hub_url("pl")] = "2026-12-24"
    sitemap_lastmod[calc_hub_url("en")] = "2026-12-24"
    sitemap_lastmod[brands_url("pl")] = "2026-12-24"
    sitemap_lastmod[brands_url("en")] = "2026-12-24"
    sitemap_lastmod[guide_url("pl")] = GUIDE_PAGES["pl"]["updated"]
    sitemap_lastmod[guide_url("en")] = GUIDE_PAGES["en"]["updated"]
    sitemap_lastmod[faq_url("pl")] = "2026-12-29"
    sitemap_lastmod[faq_url("en")] = "2026-12-29"
    build_sitemap_and_robots(cfg, sitemap_triples, lastmod_map=sitemap_lastmod)
    # Generate a minimal valid 32x32 PNG-in-ICO favicon.ico so /favicon.ico returns 200 instead of 404
    import struct, zlib
    w = h = 32
    raw_rows = []
    for y in range(h):
        row = bytearray([0])
        for x in range(w):
            dx, dy = x - 15.5, y - 15.5
            r2 = dx * dx + dy * dy
            if 100 <= r2 <= 169 and dy <= 5:
                row.extend((200, 75, 40, 255))  # brick terracotta gauge arc
            elif x <= 1 or x >= 30 or y <= 1 or y >= 30:
                row.extend((181, 180, 174, 255))  # paper edge
            else:
                row.extend((28, 25, 23, 255))  # warm ink background
        raw_rows.append(bytes(row))
    def _png_chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    png_bytes = b"\x89PNG\r\n\x1a\n" + _png_chunk(b"IHDR", ihdr) + _png_chunk(b"IDAT", zlib.compress(b"".join(raw_rows), 9)) + _png_chunk(b"IEND", b"")
    ico_bytes = struct.pack("<HHH", 0, 1, 1) + struct.pack("<BBBBHHII", w, h, 0, 0, 1, 32, len(png_bytes), 22) + png_bytes
    (DIST_DIR / "favicon.ico").write_bytes(ico_bytes)
    adsense_id = (cfg.get("adsenseClientId") or "").strip()
    if adsense_id.startswith("ca-pub-"):
        pub_id = adsense_id[3:]
        write_text(DIST_DIR / "ads.txt", f"google.com, {pub_id}, DIRECT, f08c47fec0942fa0\n")

    return standalone_file


if __name__ == "__main__":
    output = build()
    print(f"Built standalone bundle: {output} ({output.stat().st_size:,} bytes)")
    print(f"Built bilingual multi-page site in: {DIST_DIR} (/pl/, /en/, /pl/analizy/, /en/insights/, sitemap.xml)")
