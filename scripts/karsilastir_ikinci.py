"""Bağımsız ikinci okuyucunun CSV çıktısını data/json JSON'larıyla hücre hücre karşılaştırır.

Kullanım: py -I scripts/karsilastir_ikinci.py [klasör]   (varsayılan: data/dogrulama/cikti)
İkinci okuyucu (pdfplumber, karakter düzeyi + çizgi ızgarası) data/dogrulama/ikinci_okuyucu
altındadır; çıktısı .csv ya da .csv.gz olarak okunur. Değerler belgedeki gibi metin olarak
karşılaştırılır.
"""
from __future__ import annotations

import csv
import gzip
import io
import json
import sys
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
VERI = KOK / "data" / "json"


def m(v) -> str:
    if v is None:
        return "--"
    if isinstance(v, float):
        return f"{v:.5f}".replace(".", ",")
    return str(v)


def bos_tire(v: str) -> str:
    return "--" if v == "" else v


def csv_oku(klasor: Path, ad: str) -> list[dict]:
    duz = klasor / f"{ad}.csv"
    if duz.exists():
        return list(csv.DictReader(duz.open(encoding="utf-8")))
    with gzip.open(klasor / f"{ad}.csv.gz", "rt", encoding="utf-8") as f:
        return list(csv.DictReader(io.StringIO(f.read())))


def main() -> None:
    klasor = Path(sys.argv[1]) if len(sys.argv) > 1 else KOK / "data" / "dogrulama" / "cikti"
    toplam_fark = 0
    for donem in ("2026-1", "2026-2", "2026-1-ek"):
        j = json.loads((VERI / f"kontenjan-{donem}.json").read_text(encoding="utf-8"))["programlar"]
        c = csv_oku(klasor, f"kontenjan_{donem.replace('-', '_')}")
        fark = 0
        if len(j) != len(c):
            print(f"kontenjan {donem}: satır {len(j)} / {len(c)}")
            fark += 1
        for a, b in zip(j, c):
            ciftler = {
                "kod": (a["kod"], b["kod"]),
                "sinif": (m(a["sinif"]), bos_tire(b["sinif"])),
                "tur": (m(a["tur"]), bos_tire(b["tur"])),
                "il": (m(a["il"]), bos_tire(b["il"])),
                "kurum": (m(a["kurum"]), bos_tire(b["kurum"])),
                "protokolUniversite": (m(a["protokolUniversite"]), bos_tire(b["protokol_universite"])),
                "protokolFakulte": (m(a["protokolFakulte"]), bos_tire(b["protokol_fakulte"])),
                "alan": (m(a["alan"]), bos_tire(b["alan"])),
                "puanTuru": (m(a["puanTuru"]), bos_tire(b["puan_turu"])),
                "genel": (m(a["genel"]), b["genel"]),
                "ybu": (m(a["ybu"]), b["ybu"]),
                "ozel": (",".join(map(str, a["ozel"])) or "--", ",".join(b["ozel"].replace(" ", "").split(",")) or "--"),
            }
            for ad, (x, y) in ciftler.items():
                if x != y:
                    fark += 1
                    if fark <= 15:
                        print(f"kontenjan {donem} {a['kod']} {ad}: {x!r} / {y!r}")
        print(f"kontenjan {donem}: {len(j)} satır × 12 hücre, fark {fark}")
        toplam_fark += fark
    for donem in ("2025-1", "2025-2", "2026-1", "2026-2", "2026-1-ek", "2026-2-ek"):
        j = json.loads((VERI / f"sonuc-{donem}.json").read_text(encoding="utf-8"))["programlar"]
        c = csv_oku(klasor, f"sonuc_{donem.replace('-', '_')}")
        fark = 0
        if len(j) != len(c):
            print(f"sonuc {donem}: satır {len(j)} / {len(c)}")
            fark += 1
        for a, b in zip(j, c):
            ciftler = {
                "kod": (a["kod"], b["kod"]),
                "ad": (m(a["ad"]), b["ad"]),
                "kontenjanTuru": (m(a["kontenjanTuru"]), b["kontenjan_turu"]),
                "kontenjan": (m(a["kontenjan"]), b["kontenjan"]),
                "yerlesen": (m(a["yerlesen"]) + ("*" if a["birlikte"] else ""), b["yerlesen"]),
                "bos": (m(a["bos"]), b["bos"]),
                "enKucuk": (m(a["enKucuk"]), b["en_kucuk"]),
                "enBuyuk": (m(a["enBuyuk"]), b["en_buyuk"]),
            }
            for ad, (x, y) in ciftler.items():
                if x != y:
                    fark += 1
                    if fark <= 15:
                        print(f"sonuc {donem} {a['kod']} {ad}: {x!r} / {y!r}")
        print(f"sonuc {donem}: {len(j)} satır × 8 hücre, fark {fark}")
        toplam_fark += fark
    print(f"\nTOPLAM FARK: {toplam_fark}")
    sys.exit(1 if toplam_fark else 0)


if __name__ == "__main__":
    main()
