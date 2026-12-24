import sys, os, re, csv
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grid import *
fname, out = sys.argv[1], sys.argv[2]
COLS = ["kod","sinif","tur","il","kurum","protokol_universite","protokol_fakulte","alan","puan_turu","genel","ybu","ozel"]
rows = []; notes = []; issues = []
with pdfplumber.open(os.path.join(RAW, fname)) as pdf:
    for pi, page in enumerate(pdf.pages):
        vx, hy = rules(page)
        xs = merge([v[0] for v in vx])
        ys = merge([h[0] for h in hy])
        if len(xs) != 13:
            txt = (page.extract_text() or "")[:120].replace("\n"," | ")
            notes.append(f"page {pi+1}: {len(xs)} vertical rules, {len(ys)} horizontal; skipped. text: {txt}")
            continue
        chars = [c for c in page.chars if c['upright']]
        nonup = [c for c in page.chars if not c['upright']]
        if nonup: notes.append(f"page {pi+1}: {len(nonup)} non-upright chars")
        # Assign chars to bands/cols
        used = set()
        for bi in range(len(ys)-1):
            y0, y1 = ys[bi], ys[bi+1]
            band = [c for c in chars if y0 <= (c['top']+c['bottom'])/2 < y1]
            if not band: continue
            cells = []
            for ci in range(12):
                x0, x1 = xs[ci], xs[ci+1]
                cc = [c for c in band if x0 <= (c['x0']+c['x1'])/2 < x1]
                cells.append(cell_text(cc, issues, f"p{pi+1} band{bi}"))
            for c in band: used.add(id(c))
            if re.fullmatch(r"\d{9}", cells[0]):
                # sanity: does code line sit inside band? also check multiple codes
                rows.append((pi+1, cells))
            else:
                notes.append(f"page {pi+1} band {bi} ({y0:.1f}-{y1:.1f}) non-data: {cells}")
        left = [c for c in chars if id(c) not in used and c['text'].strip() and xs[0] <= c['x0'] <= xs[-1] and ys[0] <= c['top'] <= ys[-1]]
        if left: notes.append(f"page {pi+1}: {len(left)} chars inside table not in any band: {''.join(c['text'] for c in left)[:80]}")
with open(out, "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f); w.writerow(COLS)
    for p, cells in rows: w.writerow(cells)
with open(out + ".log", "w", encoding="utf-8") as f:
    f.write(f"rows {len(rows)}\n")
    for n in notes: f.write("NOTE " + n + "\n")
    for n in issues: f.write("ISSUE " + n + "\n")
    for p, cells in rows: f.write(f"ROWPAGE {p} {cells[0]}\n")
print(len(rows), "rows;", len(notes), "notes;", len(issues), "issues")
