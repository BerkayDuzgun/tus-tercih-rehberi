import sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

def merge(vals, tol=1.0):
    vals = sorted(vals); out = []
    for v in vals:
        if out and v - out[-1][-1] <= tol: out[-1].append(v)
        else: out.append([v])
    return [sum(g)/len(g) for g in out]

def rules(page):
    vx, hy = [], []
    for r in page.rects + page.lines + page.edges if False else page.rects + page.lines:
        w = r['x1']-r['x0']; h = r['bottom']-r['top']
        if w < 2 and h > 2: vx.append(((r['x0']+r['x1'])/2, r['top'], r['bottom']))
        elif h < 2 and w > 2: hy.append(((r['top']+r['bottom'])/2, r['x0'], r['x1']))
    return vx, hy

def cell_text(chars, issues=None, tag=""):
    """chars: list of pdfplumber char dicts inside one cell. Lines by top clustering."""
    if not chars: return ""
    cs = sorted(chars, key=lambda c: (c['top'], c['x0']))
    lines = []
    for c in cs:
        if lines and abs(c['top'] - lines[-1][0]) <= 1.5:
            lines[-1][1].append(c)
        else:
            lines.append([c['top'], [c]])
    parts = []
    for a, b in zip(lines, lines[1:]):
        if b[0]-a[0] < 4 and issues is not None: issues.append(f"{tag} close-lines {a[0]:.2f} {b[0]:.2f} {''.join(c['text'] for c in a[1])!r} / {''.join(c['text'] for c in b[1])!r}")
    for top, lc in lines:
        lc.sort(key=lambda c: c['x0'])
        s = ""; prev = None
        for c in lc:
            if prev is not None and c['text'] != ' ' and prev['text'] != ' ':
                gap = c['x0'] - prev['x1']
                if gap > 0.6 * min(c['size'], prev['size']) * 0.5:  # ~>1.4pt at 4.8pt
                    s += " "
                    if issues is not None: issues.append(f"{tag} gap-space inserted gap={gap:.2f} before {c['text']!r} in line {''.join(x['text'] for x in lc)!r}")
                elif gap < -1.0:
                    if issues is not None: issues.append(f"{tag} overlap gap={gap:.2f} at {c['text']!r} in {''.join(x['text'] for x in lc)!r}")
            s += c['text']; prev = c
        parts.append(s)
    return re.sub(r"\s+", " ", " ".join(parts)).strip()
