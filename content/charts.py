"""Data-driven 1200x630 SVG chart generators for the top 6 MyAutoStats reports (F1.4).

Every data point matches the exact published tables in content/articles.py.
Used both as the article hero visual (/assets/charts/<lang>-<slug>.svg) and rendered
to high-resolution PNG (/assets/og/<lang>-<slug>.png) for Open Graph & PNG downloads.
"""
from __future__ import annotations

import html

BG = "#EAE8E1"
FRAME = "#EFEDE6"
PLOT = "#F6F4EE"
INK = "#1C1917"
INK2 = "#44403C"
MUTED = "#57534E"
FAINT = "#78716C"
TERRA = "#C84B28"
OLIVE = "#5F6E2A"
AMBER = "#9A6B16"
BLUE = "#2563EB"
GRID = "rgba(28,25,23,0.12)"
SANS = "IBM Plex Sans, system-ui, -apple-system, sans-serif"
MONO = "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"


def _e(s: object) -> str:
    return html.escape(str(s), quote=True)


def _fmt(val: float, decimals: int, lang: str) -> str:
    txt = f"{val:.{decimals}f}"
    return txt.replace(".", ",") if lang == "pl" else txt


def _shell(tag: str, meta: str, title: str, subtitle: str, body_svg: str, aria: str, source_note: str) -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="{_e(aria)}">
  <rect width="1200" height="630" fill="{BG}"/>
  <rect x="28" y="28" width="1144" height="574" rx="20" fill="{FRAME}" stroke="{INK}" stroke-opacity="0.16" stroke-dasharray="6 6" stroke-width="1.5"/>
  <rect x="68" y="62" width="38" height="4" rx="2" fill="{TERRA}"/>
  <text x="118" y="69" fill="{TERRA}" font-family="{MONO}" font-size="13.5" font-weight="700" letter-spacing="1.8">{_e(tag.upper())}</text>
  <text x="1132" y="69" text-anchor="end" fill="{FAINT}" font-family="{MONO}" font-size="12.5" font-weight="500" letter-spacing="0.8">{_e(meta)}</text>
  <text x="68" y="114" fill="{INK}" font-family="{SANS}" font-size="31" font-weight="700" letter-spacing="-0.5">{_e(title)}</text>
  <text x="68" y="142" fill="{MUTED}" font-family="{SANS}" font-size="15.5" font-weight="400">{_e(subtitle)}</text>
{body_svg}
  <line x1="68" y1="550" x2="1132" y2="550" stroke="{INK}" stroke-opacity="0.12" stroke-width="1"/>
  <text x="68" y="578" fill="{INK2}" font-family="{SANS}" font-size="14" font-weight="600">Wojciech Latacz · {_e(source_note)}</text>
  <text x="1132" y="578" text-anchor="end" fill="{TERRA}" font-family="{MONO}" font-size="16.5" font-weight="700" letter-spacing="0.4">myautostats.com</text>
</svg>
"""


def _u_curve(lang: str) -> str:
    is_pl = lang == "pl"
    rows = [
        ("0–20", 6.28, 5.69, 6.46, False),
        ("20–30", 5.32, 4.84, 5.47, False),
        ("30–45", 4.55, 4.29, 4.68, False),
        ("45–65", 4.58, 4.44, 4.74, False),
        ("65–90", 4.71, 4.73, 4.62, True),
        ("90+", 5.44, 5.44, 5.43, False),
    ]
    px, py, pw, ph = 112, 198, 996, 286
    ymin, ymax = 3.8, 7.0
    x_at = lambda i: px + 68 + i * ((pw - 136) / (len(rows) - 1))
    y_at = lambda v: py + ph - ((v - ymin) / (ymax - ymin)) * ph

    parts = [f'  <rect x="{px - 44}" y="{py - 28}" width="{pw + 68}" height="{ph + 78}" rx="14" fill="{PLOT}" stroke="{INK}" stroke-opacity="0.10" stroke-width="1"/>']
    # Sweet spot highlight band (30-65 km/h)
    sw_x1 = x_at(2) - 42
    sw_x2 = x_at(3) + 42
    parts.append(f'  <rect x="{sw_x1:.1f}" y="{py}" width="{sw_x2 - sw_x1:.1f}" height="{ph}" rx="6" fill="{OLIVE}" fill-opacity="0.11"/>')
    parts.append(f'  <text x="{(sw_x1 + sw_x2) / 2:.1f}" y="{py - 9}" text-anchor="middle" fill="{OLIVE}" font-family="{MONO}" font-size="11.5" font-weight="700">{"OPTIMUM 30–65 km/h" if is_pl else "SWEET SPOT 30–65 km/h"}</text>')

    for gv in [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0]:
        yy = y_at(gv)
        parts.append(f'  <line x1="{px}" y1="{yy:.1f}" x2="{px + pw}" y2="{yy:.1f}" stroke="{GRID}" stroke-dasharray="4 4" stroke-width="1"/>')
        parts.append(f'  <text x="{px - 10}" y="{yy + 4:.1f}" text-anchor="end" fill="{FAINT}" font-family="{MONO}" font-size="11.5">{_fmt(gv, 1, lang)}</text>')

    # Area + line for overall, warm, cold
    def poly_pts(idx_field: int) -> str:
        return " ".join(f"{x_at(i):.1f},{y_at(r[idx_field]):.1f}" for i, r in enumerate(rows))

    parts.append(f'  <polyline points="{poly_pts(3)}" fill="none" stroke="{BLUE}" stroke-width="2.4" stroke-dasharray="6 4" stroke-linejoin="round"/>')
    parts.append(f'  <polyline points="{poly_pts(2)}" fill="none" stroke="{OLIVE}" stroke-width="2.4" stroke-dasharray="6 4" stroke-linejoin="round"/>')
    parts.append(f'  <polyline points="{poly_pts(1)}" fill="none" stroke="{TERRA}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>')

    for i, (lbl, avg, warm, cold, tiny_cold) in enumerate(rows):
        xx = x_at(i)
        yy_a, yy_w, yy_c = y_at(avg), y_at(warm), y_at(cold)
        parts.append(f'  <circle cx="{xx:.1f}" cy="{yy_c:.1f}" r="4.5" fill="{BLUE}" stroke="{PLOT}" stroke-width="1.5"/>')
        parts.append(f'  <circle cx="{xx:.1f}" cy="{yy_w:.1f}" r="4.5" fill="{OLIVE}" stroke="{PLOT}" stroke-width="1.5"/>')
        parts.append(f'  <circle cx="{xx:.1f}" cy="{yy_a:.1f}" r="6.5" fill="{TERRA}" stroke="{PLOT}" stroke-width="2"/>')
        if i == 0:
            parts.append(f'  <text x="{xx:.1f}" y="{yy_c - 11:.1f}" text-anchor="middle" fill="{BLUE}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="11.5" font-weight="600">{_fmt(cold, 2, lang)}</text>')
            parts.append(f'  <text x="{xx + 14:.1f}" y="{yy_a + 18:.1f}" text-anchor="start" fill="{TERRA}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="13" font-weight="700">{_fmt(avg, 2, lang)}</text>')
            parts.append(f'  <text x="{xx:.1f}" y="{yy_w + 19:.1f}" text-anchor="middle" fill="{OLIVE}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="11.5" font-weight="600">{_fmt(warm, 2, lang)}</text>')
        elif i == 1:
            parts.append(f'  <text x="{xx:.1f}" y="{yy_c - 11:.1f}" text-anchor="middle" fill="{BLUE}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="11.5" font-weight="600">{_fmt(cold, 2, lang)}</text>')
            parts.append(f'  <text x="{xx + 14:.1f}" y="{yy_a + 20:.1f}" text-anchor="start" fill="{TERRA}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="13" font-weight="700">{_fmt(avg, 2, lang)}</text>')
            parts.append(f'  <text x="{xx - 10:.1f}" y="{yy_w + 19:.1f}" text-anchor="end" fill="{OLIVE}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="11.5" font-weight="600">{_fmt(warm, 2, lang)}</text>')
        elif i in (2, 3):
            parts.append(f'  <text x="{xx:.1f}" y="{yy_c - 11:.1f}" text-anchor="middle" fill="{BLUE}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="11.5" font-weight="600">{_fmt(cold, 2, lang)}</text>')
            parts.append(f'  <text x="{xx + 14:.1f}" y="{yy_a + 5:.1f}" text-anchor="start" fill="{TERRA}" stroke="{PLOT}" stroke-width="4.5" paint-order="stroke" font-family="{MONO}" font-size="13" font-weight="700">{_fmt(avg, 2, lang)}</text>')
            parts.append(f'  <text x="{xx:.1f}" y="{yy_w + 20:.1f}" text-anchor="middle" fill="{OLIVE}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="11.5" font-weight="600">{_fmt(warm, 2, lang)}</text>')
        elif i == 4:
            cold_lbl = f"{_fmt(cold, 2, lang)}*" if tiny_cold else _fmt(cold, 2, lang)
            parts.append(f'  <text x="{xx:.1f}" y="{yy_w - 12:.1f}" text-anchor="middle" fill="{TERRA}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="13" font-weight="700">{_fmt(avg, 2, lang)}</text>')
            parts.append(f'  <text x="{xx:.1f}" y="{yy_c + 20:.1f}" text-anchor="middle" fill="{BLUE}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="11.5" font-weight="600">{cold_lbl}</text>')
        else:
            parts.append(f'  <text x="{xx:.1f}" y="{yy_a - 14:.1f}" text-anchor="middle" fill="{TERRA}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="13" font-weight="700">{_fmt(avg, 2, lang)}</text>')

        parts.append(f'  <text x="{xx:.1f}" y="{py + ph + 28}" text-anchor="middle" fill="{INK}" font-family="{MONO}" font-size="12.5" font-weight="700">{lbl} km/h</text>')

    # Legend inside top right of plot
    lx, ly = 720, py + 12
    parts.append(f'  <line x1="{lx}" y1="{ly}" x2="{lx + 26}" y2="{ly}" stroke="{TERRA}" stroke-width="3.6"/>')
    parts.append(f'  <text x="{lx + 34}" y="{ly + 4}" fill="{INK}" font-family="{SANS}" font-size="12.5" font-weight="600">{"Wszystkie trasy ≥5 km" if is_pl else "All trips ≥5 km"}</text>')
    parts.append(f'  <line x1="{lx}" y1="{ly + 22}" x2="{lx + 26}" y2="{ly + 22}" stroke="{OLIVE}" stroke-width="2.4" stroke-dasharray="6 4"/>')
    parts.append(f'  <text x="{lx + 34}" y="{ly + 26}" fill="{MUTED}" font-family="{SANS}" font-size="12.5">{"Ciepły silnik (≤60 min)" if is_pl else "Warm engine (≤60 min)"}</text>')
    parts.append(f'  <line x1="{lx}" y1="{ly + 44}" x2="{lx + 26}" y2="{ly + 44}" stroke="{BLUE}" stroke-width="2.4" stroke-dasharray="6 4"/>')
    parts.append(f'  <text x="{lx + 34}" y="{ly + 48}" fill="{MUTED}" font-family="{SANS}" font-size="12.5">{"Zimny start (>60 min) · *n=2" if is_pl else "Cold start (>60 min) · *n=2"}</text>')

    return _shell(
        "Krzywa U · Analiza CSV" if is_pl else "U-Curve · CSV Telemetry",
        "n = 278 tras ≥5 km · 9 509 km · l/100 km" if is_pl else "n = 278 trips ≥5 km · 9,509 km · l/100 km",
        "Spalanie hybrydy wg średniej prędkości („Krzywa U”)" if is_pl else "Hybrid Fuel Economy by Average Speed (“U-Curve”)",
        "Toyota Corolla Hybrid kombi 2024 · minimum spalania w przedziale 30–65 km/h (4,55–4,58 l/100)" if is_pl else "2024 Toyota Corolla Hybrid Touring Sports · optimum efficiency at 30–65 km/h (4.55–4.58 l/100)",
        "\n".join(parts),
        "Krzywa U spalania hybrydy wg prędkości" if is_pl else "Hybrid U-curve fuel economy by average speed",
        "MyAutoStats · realne logi CSV" if is_pl else "MyAutoStats · real CSV logs",
    )


def _winter_summer(lang: str) -> str:
    is_pl = lang == "pl"
    months = [
        ("VI'25", "Jun'25", 4.84, False, False),
        ("VII", "Jul", 4.69, False, False),
        ("VIII", "Aug", 4.53, False, False),
        ("IX", "Sep", 4.58, False, False),
        ("X", "Oct", 5.35, False, False),
        ("XI", "Nov", 5.44, True, False),
        ("XII", "Dec", 5.78, True, False),
        ("I'26", "Jan'26", 6.46, True, False),
        ("II", "Feb", 5.83, True, False),
        ("III", "Mar", 5.31, True, False),
        ("IV", "Apr", 5.38, False, False),
        ("V", "May", 4.95, False, False),
        ("VI", "Jun", 4.92, False, False),
        ("VII", "Jul", 4.90, False, False),
        ("VIII", "Aug", 4.84, False, False),
        ("IX", "Sep", 5.11, False, False),
        ("X", "Oct", 4.70, False, False),
        ("XI*", "Nov*", 5.94, True, True),
    ]
    px, py, pw, ph = 104, 198, 1004, 286
    ymin, ymax = 4.0, 6.8
    step = pw / (len(months) - 1)
    x_at = lambda i: px + i * step
    y_at = lambda v: py + ph - ((v - ymin) / (ymax - ymin)) * ph

    parts = [f'  <rect x="{px - 36}" y="{py - 28}" width="{pw + 60}" height="{ph + 78}" rx="14" fill="{PLOT}" stroke="{INK}" stroke-opacity="0.10" stroke-width="1"/>']
    # Cold season shaded band (Nov 25 - Mar 26)
    cx1 = x_at(5) - step * 0.45
    cx2 = x_at(9) + step * 0.45
    parts.append(f'  <rect x="{cx1:.1f}" y="{py}" width="{cx2 - cx1:.1f}" height="{ph}" rx="6" fill="{BLUE}" fill-opacity="0.09"/>')
    parts.append(f'  <text x="{(cx1 + cx2) / 2:.1f}" y="{py - 9}" text-anchor="middle" fill="{BLUE}" font-family="{MONO}" font-size="11.5" font-weight="700">{"SEZON CHŁODNY (XI–III)" if is_pl else "COLD SEASON (NOV–MAR)"}</text>')

    for gv in [4.0, 4.5, 5.0, 5.5, 6.0, 6.5]:
        yy = y_at(gv)
        parts.append(f'  <line x1="{px}" y1="{yy:.1f}" x2="{px + pw}" y2="{yy:.1f}" stroke="{GRID}" stroke-dasharray="4 4" stroke-width="1"/>')
        parts.append(f'  <text x="{px - 10}" y="{yy + 4:.1f}" text-anchor="end" fill="{FAINT}" font-family="{MONO}" font-size="11.5">{_fmt(gv, 1, lang)}</text>')

    # 18-month weighted avg line
    ay = y_at(5.08)
    parts.append(f'  <line x1="{px}" y1="{ay:.1f}" x2="{px + pw}" y2="{ay:.1f}" stroke="{INK2}" stroke-dasharray="7 5" stroke-width="1.5"/>')
    parts.append(f'  <text x="{px + 6}" y="{ay - 8:.1f}" text-anchor="start" fill="{INK2}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="11" font-weight="700">{"śr. 18 mies.: 5,08" if is_pl else "18-mo avg: 5.08"}</text>')

    # Area + line
    pts = " ".join(f"{x_at(i):.1f},{y_at(m[2]):.1f}" for i, m in enumerate(months))
    area = f"{x_at(0):.1f},{py + ph:.1f} {pts} {x_at(len(months) - 1):.1f},{py + ph:.1f}"
    parts.append(f'  <polygon points="{area}" fill="{TERRA}" fill-opacity="0.10"/>')
    parts.append(f'  <polyline points="{pts}" fill="none" stroke="{TERRA}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>')

    for i, (m_pl, m_en, val, is_cold, is_partial) in enumerate(months):
        xx = x_at(i)
        yy = y_at(val)
        col = BLUE if is_cold else OLIVE
        r = 7.0 if i in (2, 7) else 5.0
        parts.append(f'  <circle cx="{xx:.1f}" cy="{yy:.1f}" r="{r}" fill="{col}" stroke="{PLOT}" stroke-width="1.8"/>')
        lbl = _fmt(val, 2, lang) + ("*" if is_partial else "")
        dy = 20 if i in (0, 1, 2, 3, 11, 12, 13, 14, 16) else -11
        tx_x = xx + 14 if i == 0 else xx
        if i == 7:
            lbl_text = f"{_fmt(val, 2, lang)} MAX"
            parts.append(f'  <text x="{xx:.1f}" y="{yy - 12:.1f}" text-anchor="middle" fill="{BLUE}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="12" font-weight="700">{lbl_text}</text>')
        elif i == 2:
            lbl_text = f"{_fmt(val, 2, lang)} MIN"
            parts.append(f'  <text x="{xx:.1f}" y="{yy + 22:.1f}" text-anchor="middle" fill="{OLIVE}" stroke="{PLOT}" stroke-width="4" paint-order="stroke" font-family="{MONO}" font-size="12" font-weight="700">{lbl_text}</text>')
        else:
            parts.append(f'  <text x="{tx_x:.1f}" y="{yy + dy:.1f}" text-anchor="middle" fill="{INK2}" stroke="{PLOT}" stroke-width="3.5" paint-order="stroke" font-family="{MONO}" font-size="10.2" font-weight="600">{lbl}</text>')
        mlbl = m_pl if is_pl else m_en
        parts.append(f'  <text x="{xx:.1f}" y="{py + ph + 24}" text-anchor="middle" fill="{INK if is_cold else MUTED}" font-family="{MONO}" font-size="10.5" font-weight="{"700" if is_cold else "500"}">{mlbl}</text>')

    parts.append(f'  <text x="{px}" y="{py + ph + 44}" fill="{FAINT}" font-family="{SANS}" font-size="11.5">{"*Listopad 2026: niepełny miesiąc (1–11.11, 17 tras). Niebieski = sezon chłodny (XI–III), oliwkowy = ciepły (IV–X)." if is_pl else "*November 2026: partial month (Nov 1–11, 17 trips). Blue = cold season (Nov–Mar), olive = warm (Apr–Oct)."}</text>')

    return _shell(
        "Sezonowość · 18 miesięcy CSV" if is_pl else "Seasonality · 18 Months CSV",
        "n = 714 tras · 16 171 km · 820,8 L" if is_pl else "n = 714 trips · 16,171 km · 820.8 L",
        "Spalanie hybrydy miesiąc po miesiącu (zima vs lato)" if is_pl else "Hybrid Fuel Economy Month by Month (Winter vs. Summer)",
        "Rozpiętość między najniższym (VIII'25: 4,53) a najwyższym (I'26: 6,46) miesiącem to +42,6% (+16,0% cały sezon chłodny)" if is_pl else "Low (Aug'25: 4.53) to peak (Jan'26: 6.46) spans +42.6% (+16.0% across the cold season)",
        "\n".join(parts),
        "Miesięczne spalanie hybrydy przez 18 miesięcy" if is_pl else "Monthly hybrid fuel consumption over 18 months",
        "MyAutoStats · realne logi CSV" if is_pl else "MyAutoStats · real CSV logs",
    )


def _short_trips(lang: str) -> str:
    is_pl = lang == "pl"
    rows = [
        ("< 2 km", "< 2 km", 6.84, 8.69, 12.71, "+85,7%" if is_pl else "+85.7%"),
        ("2–5 km", "2–5 km", 5.35, 6.70, 7.87, "+47,0%" if is_pl else "+47.0%"),
        ("5–15 km", "5–15 km", 4.84, 5.29, 5.73, "+18,5%" if is_pl else "+18.5%"),
        ("15–50 km", "15–50 km", 3.99, 4.50, 4.85, "+21,6%" if is_pl else "+21.6%"),
        ("> 50 km", "> 50 km", 5.16, 5.00, 4.92, "−4,7%" if is_pl else "−4.7%"),
    ]
    px, py, pw, ph = 112, 206, 996, 276
    ymax = 14.0
    slot = pw / len(rows)
    bw = 38
    gap = 6
    y_at = lambda v: py + ph - (v / ymax) * ph

    parts = [f'  <rect x="{px - 44}" y="{py - 34}" width="{pw + 68}" height="{ph + 86}" rx="14" fill="{PLOT}" stroke="{INK}" stroke-opacity="0.10" stroke-width="1"/>']
    for gv in [0, 2, 4, 6, 8, 10, 12, 14]:
        yy = y_at(gv)
        parts.append(f'  <line x1="{px}" y1="{yy:.1f}" x2="{px + pw}" y2="{yy:.1f}" stroke="{GRID}" stroke-dasharray="4 4" stroke-width="1"/>')
        parts.append(f'  <text x="{px - 10}" y="{yy + 4:.1f}" text-anchor="end" fill="{FAINT}" font-family="{MONO}" font-size="11.5">{gv}</text>')

    for i, (l_pl, l_en, warm, avg, cold, delta) in enumerate(rows):
        cx = px + i * slot + slot / 2
        x_w = cx - (bw * 1.5 + gap)
        x_a = cx - bw * 0.5
        x_c = cx + (bw * 0.5 + gap)
        for xx, val, col in ((x_w, warm, OLIVE), (x_a, avg, AMBER), (x_c, cold, TERRA)):
            yy = y_at(val)
            bh = max(3, py + ph - yy)
            parts.append(f'  <rect x="{xx:.1f}" y="{yy:.1f}" width="{bw}" height="{bh:.1f}" rx="4" fill="{col}"/>')
            parts.append(f'  <text x="{xx + bw / 2:.1f}" y="{yy - 7:.1f}" text-anchor="middle" fill="{INK}" font-family="{MONO}" font-size="10.8" font-weight="700">{_fmt(val, 2, lang)}</text>')
        lbl = l_pl if is_pl else l_en
        parts.append(f'  <text x="{cx:.1f}" y="{py + ph + 24}" text-anchor="middle" fill="{INK}" font-family="{MONO}" font-size="13" font-weight="700">{_e(lbl)}</text>')
        dcol = OLIVE if i == 4 else TERRA
        parts.append(f'  <text x="{cx:.1f}" y="{py + ph + 42}" text-anchor="middle" fill="{dcol}" font-family="{MONO}" font-size="11" font-weight="700">{delta}</text>')

    # Legend top-right inside plot
    lx, ly = 640, py - 14
    for dx, col, txt in [
        (0, OLIVE, "Ciepły (≤30 min)" if is_pl else "Warm (≤30 min)"),
        (152, AMBER, "Średnia (n=714)" if is_pl else "Overall (n=714)"),
        (304, TERRA, "Zimny (>4 h)" if is_pl else "Cold (>4 h)"),
    ]:
        parts.append(f'  <rect x="{lx + dx}" y="{ly - 9}" width="12" height="12" rx="3" fill="{col}"/>')
        parts.append(f'  <text x="{lx + dx + 17}" y="{ly + 1}" fill="{INK2}" font-family="{SANS}" font-size="12" font-weight="600">{txt}</text>')

    return _shell(
        "Krótkie trasy · Zimny start" if is_pl else "Short Trips · Cold Start",
        "n = 714 tras · 16 171 km · l/100 km" if is_pl else "n = 714 trips · 16,171 km · l/100 km",
        "Ile kosztuje zimny silnik na krótkich odcinkach?" if is_pl else "How Much Does a Cold Engine Add on Short Trips?",
        "Poniżej 2 km zimny start dokłada +5,86 l/100 (+85,7%). Powyżej 50 km różnica całkowicie znika." if is_pl else "Under 2 km a cold start adds +5.86 l/100 (+85.7%). Past 50 km the penalty disappears.",
        "\n".join(parts),
        "Porównanie spalania na ciepłym i zimnym silniku wg długości trasy" if is_pl else "Warm vs cold engine fuel economy by trip length",
        "MyAutoStats · realne logi CSV" if is_pl else "MyAutoStats · real CSV logs",
    )


def _highway_120_140(lang: str) -> str:
    is_pl = lang == "pl"
    parts = []
    # Left Panel: 3 speed brackets with min-max whiskers
    lx, ly, lw, lh = 68, 174, 512, 344
    parts.append(f'  <rect x="{lx}" y="{ly}" width="{lw}" height="{lh}" rx="14" fill="{PLOT}" stroke="{INK}" stroke-opacity="0.10" stroke-width="1"/>')
    parts.append(f'  <text x="{lx + 22}" y="{ly + 28}" fill="{INK}" font-family="{MONO}" font-size="12" font-weight="700">{"PRZEDZIAŁY PRĘDKOŚCI (ŚR. + MIN–MAX)" if is_pl else "SPEED BRACKETS (AVG + MIN–MAX)"}</text>')

    brackets = [
        ("70–90 km/h", "n = 8 · 989 km", 4.69, 4.1, 5.3, OLIVE),
        ("90–105 km/h", "n = 13 · 2 373 km" if is_pl else "n = 13 · 2,373 km", 5.27, 4.8, 5.9, AMBER),
        ("105–114 km/h*", "n = 3 · 709 km", 5.54, 5.2, 5.9, TERRA),
    ]
    bx0, by0, bw_area, bh_area = lx + 56, ly + 62, lw - 84, 220
    ymax = 6.8
    ymin = 3.5
    by_at = lambda v: by0 + bh_area - ((v - ymin) / (ymax - ymin)) * bh_area
    for gv in [4.0, 4.5, 5.0, 5.5, 6.0, 6.5]:
        yy = by_at(gv)
        parts.append(f'  <line x1="{bx0}" y1="{yy:.1f}" x2="{bx0 + bw_area}" y2="{yy:.1f}" stroke="{GRID}" stroke-dasharray="3 3" stroke-width="1"/>')
        parts.append(f'  <text x="{bx0 - 8}" y="{yy + 4:.1f}" text-anchor="end" fill="{FAINT}" font-family="{MONO}" font-size="10.5">{_fmt(gv, 1, lang)}</text>')

    slot = bw_area / 3
    for i, (lbl, sub, avg, lo, hi, col) in enumerate(brackets):
        cx = bx0 + i * slot + slot / 2
        yy = by_at(avg)
        bh = by0 + bh_area - yy
        parts.append(f'  <rect x="{cx - 38:.1f}" y="{yy:.1f}" width="76" height="{bh:.1f}" rx="5" fill="{col}"/>')
        # Whisker for min-max range
        y_lo, y_hi = by_at(lo), by_at(hi)
        parts.append(f'  <line x1="{cx:.1f}" y1="{y_hi:.1f}" x2="{cx:.1f}" y2="{y_lo:.1f}" stroke="{INK}" stroke-width="2.2"/>')
        parts.append(f'  <line x1="{cx - 10:.1f}" y1="{y_hi:.1f}" x2="{cx + 10:.1f}" y2="{y_hi:.1f}" stroke="{INK}" stroke-width="2.2"/>')
        parts.append(f'  <line x1="{cx - 10:.1f}" y1="{y_lo:.1f}" x2="{cx + 10:.1f}" y2="{y_lo:.1f}" stroke="{INK}" stroke-width="2.2"/>')
        parts.append(f'  <text x="{cx:.1f}" y="{y_hi - 8:.1f}" text-anchor="middle" fill="{INK}" font-family="{MONO}" font-size="13" font-weight="700">{_fmt(avg, 2, lang)}</text>')
        parts.append(f'  <text x="{cx:.1f}" y="{by0 + bh_area + 20}" text-anchor="middle" fill="{INK}" font-family="{MONO}" font-size="11.2" font-weight="700">{lbl}</text>')
        parts.append(f'  <text x="{cx:.1f}" y="{by0 + bh_area + 36}" text-anchor="middle" fill="{FAINT}" font-family="{MONO}" font-size="9.8">{sub}</text>')
    parts.append(f'  <text x="{lx + 22}" y="{ly + lh - 12}" fill="{FAINT}" font-family="{SANS}" font-size="10.5">{"*tylko 3 szybkie trasy — traktuj orientacyjnie" if is_pl else "*only 3 fast trips — treat as indicative"}</text>')

    # Right Panel: 6 individual highway trips scatter (Summer vs Winter)
    rx, ry, rw, rh = 604, 174, 528, 344
    parts.append(f'  <rect x="{rx}" y="{ry}" width="{rw}" height="{rh}" rx="14" fill="{PLOT}" stroke="{INK}" stroke-opacity="0.10" stroke-width="1"/>')
    parts.append(f'  <text x="{rx + 22}" y="{ry + 28}" fill="{INK}" font-family="{MONO}" font-size="12" font-weight="700">{"6 KONKRETNYCH TRAS (LATO VS ZIMA)" if is_pl else "6 INDIVIDUAL TRIPS (SUMMER VS. WINTER)"}</text>')

    sx0, sy0, sw_area, sh_area = rx + 54, ry + 62, rw - 82, 220
    xmin, xmax = 88.0, 118.0
    symin, symax = 4.6, 6.7
    sx_at = lambda v: sx0 + ((v - xmin) / (xmax - xmin)) * sw_area
    sy_at = lambda v: sy0 + sh_area - ((v - symin) / (symax - symin)) * sh_area

    for gv in [5.0, 5.5, 6.0, 6.5]:
        yy = sy_at(gv)
        parts.append(f'  <line x1="{sx0}" y1="{yy:.1f}" x2="{sx0 + sw_area}" y2="{yy:.1f}" stroke="{GRID}" stroke-dasharray="3 3" stroke-width="1"/>')
        parts.append(f'  <text x="{sx0 - 8}" y="{yy + 4:.1f}" text-anchor="end" fill="{FAINT}" font-family="{MONO}" font-size="10.5">{_fmt(gv, 1, lang)}</text>')
    for gx in [90, 95, 100, 105, 110, 115]:
        xx = sx_at(gx)
        parts.append(f'  <line x1="{xx:.1f}" y1="{sy0}" x2="{xx:.1f}" y2="{sy0 + sh_area}" stroke="{GRID}" stroke-dasharray="3 3" stroke-width="1"/>')
        parts.append(f'  <text x="{xx:.1f}" y="{sy0 + sh_area + 18}" text-anchor="middle" fill="{FAINT}" font-family="{MONO}" font-size="10.5">{gx}</text>')
    parts.append(f'  <text x="{sx0 + sw_area / 2:.1f}" y="{sy0 + sh_area + 36}" text-anchor="middle" fill="{MUTED}" font-family="{MONO}" font-size="10.5">{"Średnia prędkość trasy (km/h)" if is_pl else "Trip average speed (km/h)"}</text>')

    trips = [
        (92.6, 5.0, "374 km", False, 14, -12, "start"),
        (106.2, 5.2, "162 km", False, -10, 18, "end"),
        (113.8, 5.4, "286 km", False, -8, -12, "end"),
        (108.8, 5.9, "260 km", False, -10, -11, "end"),
        (104.3, 6.2, "186 km", True, -10, -12, "end"),
        (107.5, 6.3, "160 km", True, 10, -12, "start"),
    ]
    for spd, fuel, dist_lbl, is_win, dx, dy, anc in trips:
        xx, yy = sx_at(spd), sy_at(fuel)
        if is_win:
            parts.append(f'  <polygon points="{xx:.1f},{yy - 8:.1f} {xx + 8:.1f},{yy:.1f} {xx:.1f},{yy + 8:.1f} {xx - 8:.1f},{yy:.1f}" fill="{BLUE}" stroke="{PLOT}" stroke-width="1.5"/>')
            tcol = BLUE
        else:
            parts.append(f'  <circle cx="{xx:.1f}" cy="{yy:.1f}" r="7.5" fill="{OLIVE}" stroke="{PLOT}" stroke-width="1.5"/>')
            tcol = OLIVE
        parts.append(f'  <text x="{xx + dx:.1f}" y="{yy + dy:.1f}" text-anchor="{anc}" fill="{tcol}" font-family="{MONO}" font-size="10.5" font-weight="700">{_fmt(fuel, 1, lang)} ({dist_lbl})</text>')

    # Legend inside bottom-left of right panel
    parts.append(f'  <circle cx="{rx + 28}" cy="{ry + rh - 16}" r="5" fill="{OLIVE}"/>')
    parts.append(f'  <text x="{rx + 38}" y="{ry + rh - 12}" fill="{INK2}" font-family="{SANS}" font-size="11">{"Lato" if is_pl else "Summer"}</text>')
    parts.append(f'  <polygon points="{rx + 96},{ry + rh - 21} {rx + 101},{ry + rh - 16} {rx + 96},{ry + rh - 11} {rx + 91},{ry + rh - 16}" fill="{BLUE}"/>')
    parts.append(f'  <text x="{rx + 106}" y="{ry + rh - 12}" fill="{INK2}" font-family="{SANS}" font-size="11">{"Zima (25.12.2025)" if is_pl else "Winter (Dec 25, 2025)"}</text>')

    return _shell(
        "Autostrada · 120 vs 140" if is_pl else "Highway · 120 vs 140 km/h",
        "24 trasy ekspresowe · 4 071 km · l/100 km" if is_pl else "24 highway trips · 4,071 km · l/100 km",
        "Spalanie na trasie szybkiej i autostradzie wg średniej prędkości" if is_pl else "Highway & Motorway Fuel Economy by Average Speed",
        "Wzrost z 70–90 do 105–114 km/h podnosi spalanie z 4,69 do 5,54 l/100 — a zima na A/S dokłada kolejne +0,8 l/100" if is_pl else "Moving from 70–90 to 105–114 km/h lifts burn from 4.69 to 5.54 l/100 — winter adds another +0.8 l/100",
        "\n".join(parts),
        "Spalanie Toyota Corolla Hybrid na autostradzie wg prędkości" if is_pl else "Toyota Corolla Hybrid highway fuel consumption by speed",
        "MyAutoStats · realne logi CSV" if is_pl else "MyAutoStats · real CSV logs",
    )


def _hybrid_vs_gas(lang: str) -> str:
    is_pl = lang == "pl"
    parts = []
    # Left: Grouped bars Hybrid vs Petrol Auto
    lx, ly, lw, lh = 68, 174, 592, 344
    parts.append(f'  <rect x="{lx}" y="{ly}" width="{lw}" height="{lh}" rx="14" fill="{PLOT}" stroke="{INK}" stroke-opacity="0.10" stroke-width="1"/>')
    parts.append(f'  <text x="{lx + 24}" y="{ly + 28}" fill="{INK}" font-family="{MONO}" font-size="12" font-weight="700">{"SPALANIE: HYBRYDA VS BENZYNA AUTOMAT (L/100 KM)" if is_pl else "FUEL BURN: HYBRID VS. PETROL AUTO (L/100 KM)"}</text>')

    profiles = [
        ("A. Miasto" if is_pl else "A. City", "70/20/10", 6.0, 8.5, "−2,5" if is_pl else "−2.5"),
        ("B. Mieszany" if is_pl else "B. Mixed", "25/45/30", 5.4, 7.0, "−1,6" if is_pl else "−1.6"),
        ("C. Trasy S/A" if is_pl else "C. Highway", "10/20/70", 5.5, 6.6, "−1,1" if is_pl else "−1.1"),
    ]
    bx0, by0, bw_area, bh_area = lx + 56, ly + 64, lw - 84, 212
    ymax = 10.0
    by_at = lambda v: by0 + bh_area - (v / ymax) * bh_area
    for gv in [0, 2, 4, 6, 8, 10]:
        yy = by_at(gv)
        parts.append(f'  <line x1="{bx0}" y1="{yy:.1f}" x2="{bx0 + bw_area}" y2="{yy:.1f}" stroke="{GRID}" stroke-dasharray="3 3" stroke-width="1"/>')
        parts.append(f'  <text x="{bx0 - 8}" y="{yy + 4:.1f}" text-anchor="end" fill="{FAINT}" font-family="{MONO}" font-size="11">{gv}</text>')

    slot = bw_area / 3
    bw = 46
    for i, (lbl, mix, hev, ice, diff) in enumerate(profiles):
        cx = bx0 + i * slot + slot / 2
        yh, yi = by_at(hev), by_at(ice)
        parts.append(f'  <rect x="{cx - bw - 4:.1f}" y="{yh:.1f}" width="{bw}" height="{by0 + bh_area - yh:.1f}" rx="5" fill="{OLIVE}"/>')
        parts.append(f'  <rect x="{cx + 4:.1f}" y="{yi:.1f}" width="{bw}" height="{by0 + bh_area - yi:.1f}" rx="5" fill="{TERRA}"/>')
        parts.append(f'  <text x="{cx - bw / 2 - 4:.1f}" y="{yh - 8:.1f}" text-anchor="middle" fill="{OLIVE}" font-family="{MONO}" font-size="13.5" font-weight="700">{_fmt(hev, 1, lang)}</text>')
        parts.append(f'  <text x="{cx + bw / 2 + 4:.1f}" y="{yi - 8:.1f}" text-anchor="middle" fill="{TERRA}" font-family="{MONO}" font-size="13.5" font-weight="700">{_fmt(ice, 1, lang)}</text>')
        parts.append(f'  <text x="{cx:.1f}" y="{by0 + bh_area + 22}" text-anchor="middle" fill="{INK}" font-family="{SANS}" font-size="13" font-weight="700">{lbl}</text>')
        parts.append(f'  <text x="{cx:.1f}" y="{by0 + bh_area + 40}" text-anchor="middle" fill="{FAINT}" font-family="{MONO}" font-size="10.8">{mix} · {diff} l/100</text>')

    parts.append(f'  <rect x="{lx + 24}" y="{ly + lh - 22}" width="12" height="12" rx="3" fill="{OLIVE}"/>')
    parts.append(f'  <text x="{lx + 42}" y="{ly + lh - 12}" fill="{INK2}" font-family="{SANS}" font-size="12" font-weight="600">{"Hybryda (HEV)" if is_pl else "Hybrid (HEV)"}</text>')
    parts.append(f'  <rect x="{lx + 150}" y="{ly + lh - 22}" width="12" height="12" rx="3" fill="{TERRA}"/>')
    parts.append(f'  <text x="{lx + 168}" y="{ly + lh - 12}" fill="{INK2}" font-family="{SANS}" font-size="12" font-weight="600">{"Benzyna automat" if is_pl else "Petrol automatic"}</text>')

    # Right: Break-even km for 10,000 PLN (~€2,300) premium at 6.20 PLN/L
    rx, ry, rw, rh = 684, 174, 448, 344
    parts.append(f'  <rect x="{rx}" y="{ry}" width="{rw}" height="{rh}" rx="14" fill="{PLOT}" stroke="{INK}" stroke-opacity="0.10" stroke-width="1"/>')
    parts.append(f'  <text x="{rx + 24}" y="{ry + 28}" fill="{INK}" font-family="{MONO}" font-size="12" font-weight="700">{"DYSTANS ZWROTU (DOPŁATA 10 000 ZŁ)" if is_pl else "BREAK-EVEN DISTANCE (10K PLN GAP)"}</text>')
    parts.append(f'  <text x="{rx + 24}" y="{ry + 48}" fill="{FAINT}" font-family="{SANS}" font-size="11.5">{"przy cenie paliwa 6,20 zł/l · samo paliwo" if is_pl else "at 6.20 PLN/L fuel price · fuel savings only"}</text>')

    be_rows = [
        ("A. Miasto" if is_pl else "A. City", 64.5, OLIVE, "15,50 zł / 100 km" if is_pl else "15.50 PLN / 100 km"),
        ("B. Mieszany" if is_pl else "B. Mixed", 100.8, AMBER, "9,92 zł / 100 km" if is_pl else "9.92 PLN / 100 km"),
        ("C. Trasy S/A" if is_pl else "C. Highway", 146.6, TERRA, "6,82 zł / 100 km" if is_pl else "6.82 PLN / 100 km"),
    ]
    bar_max = 160.0
    max_w = rw - 52
    for i, (lbl, k_km, col, save_txt) in enumerate(be_rows):
        yy = ry + 86 + i * 78
        w = (k_km / bar_max) * max_w
        parts.append(f'  <text x="{rx + 24}" y="{yy}" fill="{INK}" font-family="{SANS}" font-size="13.5" font-weight="700">{lbl}</text>')
        parts.append(f'  <text x="{rx + rw - 24}" y="{yy}" text-anchor="end" fill="{col}" font-family="{MONO}" font-size="13.5" font-weight="700">{_fmt(k_km, 1, lang)} {"tys. km" if is_pl else "k km"}</text>')
        parts.append(f'  <rect x="{rx + 24}" y="{yy + 10}" width="{max_w}" height="24" rx="5" fill="{INK}" fill-opacity="0.07"/>')
        parts.append(f'  <rect x="{rx + 24}" y="{yy + 10}" width="{w:.1f}" height="24" rx="5" fill="{col}"/>')
        parts.append(f'  <text x="{rx + 24}" y="{yy + 51}" fill="{MUTED}" font-family="{MONO}" font-size="11">{"Zysk: " if is_pl else "Saves: "}{save_txt}</text>')

    return _shell(
        "Koszty paliwa · Punkt zwrotu" if is_pl else "Fuel Costs · Break-Even",
        "cena ref.: 6,20 zł/l · +5% zapas na dystrybutor" if is_pl else "ref. price: 6.20 PLN/L · +5% pump margin",
        "Hybryda vs benzyna automat: realne spalanie i zwrot dopłaty" if is_pl else "Hybrid vs. Petrol Auto: Real Fuel Burn & Break-Even",
        "W mieście hybryda oszczędza 2,5 l/100 (zwrot ~64,5 tys. km); na trasach szybkich różnica spada do 1,1 l/100 (~146,6 tys. km)" if is_pl else "In the city hybrids save 2.5 l/100 (~64.5k km break-even); on highways the gap shrinks to 1.1 l/100 (~146.6k km)",
        "\n".join(parts),
        "Porównanie spalania i punktu zwrotu hybrydy vs benzyny" if is_pl else "Hybrid vs petrol fuel economy and break-even comparison",
        "MyAutoStats · model na realnych logach" if is_pl else "MyAutoStats · real-log model",
    )


def _facebook_under_4(lang: str) -> str:
    is_pl = lang == "pl"
    rows = [
        ("≤3,5" if is_pl else "≤3.5", 2.8, 1.1),
        ("3,6–3,9" if is_pl else "3.6–3.9", 5.1, 5.4),
        ("4,0–4,9" if is_pl else "4.0–4.9", 30.4, 36.4),
        ("5,0–5,9" if is_pl else "5.0–5.9", 29.2, 44.6),
        ("6,0–6,9" if is_pl else "6.0–6.9", 14.6, 9.0),
        ("7,0–7,9" if is_pl else "7.0–7.9", 5.9, 1.1),
        ("≥8,0" if is_pl else "≥8.0", 12.0, 2.3),
    ]
    px, py, pw, ph = 104, 206, 1004, 276
    ymax = 50.0
    slot = pw / len(rows)
    bw = 38
    gap = 6
    y_at = lambda v: py + ph - (v / ymax) * ph

    parts = [f'  <rect x="{px - 36}" y="{py - 34}" width="{pw + 60}" height="{ph + 86}" rx="14" fill="{PLOT}" stroke="{INK}" stroke-opacity="0.10" stroke-width="1"/>']
    # Highlight 4.0-5.9 real core (81.0% km)
    hx1 = px + 2 * slot + 4
    hx2 = px + 4 * slot - 4
    parts.append(f'  <rect x="{hx1:.1f}" y="{py}" width="{hx2 - hx1:.1f}" height="{ph}" rx="6" fill="{OLIVE}" fill-opacity="0.10"/>')
    parts.append(f'  <text x="{(hx1 + hx2) / 2:.1f}" y="{py - 11}" text-anchor="middle" fill="{OLIVE}" font-family="{MONO}" font-size="11.5" font-weight="700">{"81,0% KILOMETRÓW" if is_pl else "81.0% OF ALL KM"}</text>')

    for gv in [0, 10, 20, 30, 40, 50]:
        yy = y_at(gv)
        parts.append(f'  <line x1="{px}" y1="{yy:.1f}" x2="{px + pw}" y2="{yy:.1f}" stroke="{GRID}" stroke-dasharray="4 4" stroke-width="1"/>')
        parts.append(f'  <text x="{px - 10}" y="{yy + 4:.1f}" text-anchor="end" fill="{FAINT}" font-family="{MONO}" font-size="11.5">{gv}%</text>')

    for i, (lbl, trips_pct, km_pct) in enumerate(rows):
        cx = px + i * slot + slot / 2
        xt = cx - bw - gap / 2
        xk = cx + gap / 2
        yt, yk = y_at(trips_pct), y_at(km_pct)
        parts.append(f'  <rect x="{xt:.1f}" y="{yt:.1f}" width="{bw}" height="{max(3, py + ph - yt):.1f}" rx="4" fill="{AMBER}"/>')
        parts.append(f'  <rect x="{xk:.1f}" y="{yk:.1f}" width="{bw}" height="{max(3, py + ph - yk):.1f}" rx="4" fill="{TERRA if i == 0 else OLIVE}"/>')
        parts.append(f'  <text x="{xt + bw / 2:.1f}" y="{yt - 7:.1f}" text-anchor="middle" fill="{AMBER}" font-family="{MONO}" font-size="10.8" font-weight="700">{_fmt(trips_pct, 1, lang)}%</text>')
        parts.append(f'  <text x="{xk + bw / 2:.1f}" y="{yk - 7:.1f}" text-anchor="middle" fill="{TERRA if i == 0 else OLIVE}" font-family="{MONO}" font-size="10.8" font-weight="700">{_fmt(km_pct, 1, lang)}%</text>')
        parts.append(f'  <text x="{cx:.1f}" y="{py + ph + 24}" text-anchor="middle" fill="{INK}" font-family="{MONO}" font-size="12.5" font-weight="700">{lbl}</text>')
        if i == 0:
            parts.append(f'  <text x="{cx:.1f}" y="{py + ph + 42}" text-anchor="middle" fill="{TERRA}" font-family="{MONO}" font-size="10.2" font-weight="700">{"„screeny FB”" if is_pl else "“FB shots”"}</text>')
        elif i == 6:
            parts.append(f'  <text x="{cx:.1f}" y="{py + ph + 42}" text-anchor="middle" fill="{FAINT}" font-family="{MONO}" font-size="10.2">{"krótkie zimne" if is_pl else "short cold"}</text>')

    lx, ly = 696, py - 14
    parts.append(f'  <rect x="{lx}" y="{ly - 9}" width="12" height="12" rx="3" fill="{AMBER}"/>')
    parts.append(f'  <text x="{lx + 18}" y="{ly + 1}" fill="{INK2}" font-family="{SANS}" font-size="12" font-weight="600">{"% liczby tras" if is_pl else "% of trips"}</text>')
    parts.append(f'  <rect x="{lx + 132}" y="{ly - 9}" width="12" height="12" rx="3" fill="{OLIVE}"/>')
    parts.append(f'  <text x="{lx + 150}" y="{ly + 1}" fill="{INK2}" font-family="{SANS}" font-size="12" font-weight="600">{"% dystansu (km)" if is_pl else "% of distance (km)"}</text>')

    return _shell(
        "Mit vs Rzeczywistość · CSV" if is_pl else "Myth vs. Reality · CSV",
        "n = 391 tras ≥3 km · 9 965 km · 510,9 L" if is_pl else "n = 391 trips ≥3 km · 9,965 km · 510.9 L",
        "„3,5 l/100 na Facebooku” vs realny rozkład tras w roku" if is_pl else "“3.5 l/100 on Facebook” vs. Full-Year Real Distribution",
        "Wyniki ≤3,5 l/100 to zaledwie 1,1% dystansu (2,8% tras ≥3 km); aż 81,0% km mieści się w przedziale 4,0–5,9 l/100" if is_pl else "Sub-3.5 l/100 screenshots are just 1.1% of km (2.8% of trips ≥3 km); 81.0% of all km fall in 4.0–5.9 l/100",
        "\n".join(parts),
        "Rozkład spalania hybrydy w procentach tras i dystansu" if is_pl else "Hybrid fuel consumption distribution by trips and distance",
        "MyAutoStats · realne logi CSV" if is_pl else "MyAutoStats · real CSV logs",
    )


CHART_BUILDERS = {
    "przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv": _u_curve,
    "spalanie-hybrydy-zima-vs-lato": _winter_summer,
    "krotkie-trasy-zimny-silnik-spalanie-hybrydy": _short_trips,
    "spalanie-toyota-corolla-hybrid-autostrada-120-vs-140": _highway_120_140,
    "hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu": _hybrid_vs_gas,
    "spalanie-hybrydy-ponizej-4-litrow-facebook-vs-rzeczywistosc-csv": _facebook_under_4,
}


def render_top_chart_svg(slug_pl: str, lang: str) -> str | None:
    fn = CHART_BUILDERS.get(slug_pl)
    if fn is None:
        return None
    return fn(lang)
