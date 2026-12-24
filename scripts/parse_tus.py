"""ÖSYM TUS belgelerini (data/raw) okuyup data/json altına JSON yazar.

Okuma yöntemi: PyMuPDF tablo algılama (find_tables). Her sayfadaki 9 haneli
kod sayısı ayrıca kelime koordinatlarından sayılır; iki sayı tutmazsa betik durur.
Uydurma değer yok: "--" ya da boş hücre null olur.

Kullanım:
  py -I scripts/parse_tus.py            # tüm belgeler
  py -I scripts/parse_tus.py sonuc-2026-2 kontenjan-2026-1   # yalnızca seçilenler
"""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import re
import sys
from pathlib import Path

import pymupdf

KOK = Path(__file__).resolve().parent.parent
HAM = KOK / "data" / "raw"
CIKTI = KOK / "data" / "json"

KOD = re.compile(r"\d{9}")

KONTENJAN = {
    "2026-1": "tus2026_1_kontenjan.pdf",
    "2026-2": "tus2026_2_kontenjan.pdf",
    # Ek yerleştirme (2026/2 ek kontenjan tablosu ÖSYM'de yayımlanmadı; yalnız sonuç tablosu var)
    "2026-1-ek": "tus2026_1_ek_kontenjan.pdf",
}
SONUC = {
    "2025-1": "tus2025_1_en_kucuk_buyuk.pdf",
    "2025-2": "tus2025_2_en_kucuk_buyuk.pdf",
    "2026-1": "tus2026_1_en_kucuk_buyuk.pdf",
    "2026-2": "tus2026_2_en_kucuk_buyuk.pdf",
    "2026-1-ek": "tus2026_1_ek_en_kucuk_buyuk.pdf",
    "2026-2-ek": "tus2026_2_ek_en_kucuk_buyuk.pdf",
}
TERCIH = {
    "2026-1": "tus2026_1_tercih_kilavuzu.pdf",
    "2026-2": "tus2026_2_tercih_kilavuzu.pdf",
    "2026-1-ek": "tus2026_1_ek_tercih_kilavuzu.pdf",
}


def kaynaklar() -> dict[str, str]:
    adres = {}
    for satir in (HAM / "KAYNAKLAR.txt").read_text(encoding="utf-8").splitlines():
        if "<-" in satir:
            ad, url = (s.strip() for s in satir.split("<-", 1))
            adres[ad] = url
    return adres


def kaynak(dosya: str) -> dict:
    yol = HAM / dosya
    return {
        "dosya": dosya,
        "url": kaynaklar().get(dosya),
        "sha256": hashlib.sha256(yol.read_bytes()).hexdigest(),
    }


def donem_adi(d: str) -> str:
    """"2026-1" → "2026/1", "2026-1-ek" → "2026/1 ek" """
    y, n, *ek = d.split("-")
    return f"{y}/{n}" + (" ek" if ek else "")


def temiz(h: str | None) -> str:
    return re.sub(r"\s+", " ", h or "").strip()


def bos_mu(h: str) -> bool:
    return h in ("", "--", "-")


def tam(h: str) -> int | None:
    h = temiz(h)
    if bos_mu(h):
        return None
    if not re.fullmatch(r"\d+", h):
        raise ValueError(f"tam sayı beklenirken: {h!r}")
    return int(h)


def ondalik(h: str) -> float | None:
    h = temiz(h)
    if bos_mu(h):
        return None
    if not re.fullmatch(r"\d{2},\d{5}", h):
        raise ValueError(f"puan beklenirken: {h!r}")
    return float(h.replace(",", "."))


def metin(h: str) -> str | None:
    h = temiz(h)
    return None if h in ("", "--") else h


def satirlar(dosya: str, sutun: int):
    """Belgedeki tablo satırlarını (sayfa, hücreler) olarak döndürür; kod sayısını denetler."""
    belge = pymupdf.open(HAM / dosya)
    for no, sayfa in enumerate(belge, 1):
        kelime_kod = sum(
            1 for w in sayfa.get_text("words") if w[0] < 110 and KOD.fullmatch(w[4])
        )
        bulunan = []
        for tablo in sayfa.find_tables().tables:
            for r in tablo.extract():
                if r and r[0] and KOD.fullmatch(temiz(r[0])):
                    if len(r) != sutun:
                        raise SystemExit(f"{dosya} s.{no}: {len(r)} sütun, {sutun} bekleniyordu: {r}")
                    bulunan.append(r)
        if len(bulunan) != kelime_kod:
            raise SystemExit(
                f"{dosya} s.{no}: tabloda {len(bulunan)} satır, sayfada {kelime_kod} kod var"
            )
        for r in bulunan:
            yield no, r


def ozel_no(h: str) -> list[int]:
    h = temiz(h)
    if bos_mu(h):
        return []
    parcalar = re.split(r"[,\s;]+", h)
    if not all(re.fullmatch(r"\d+", p) for p in parcalar):
        raise ValueError(f"özel koşul hücresi: {h!r}")
    return [int(p) for p in parcalar]


def kontenjan(donem: str) -> dict:
    dosya = KONTENJAN[donem]
    programlar = []
    for sayfa, r in satirlar(dosya, 12):
        (kod, sinif, tur, il, kurum, puni, pfak, alan, puan, genel, ybu, ozel) = r
        programlar.append(
            {
                "kod": temiz(kod),
                "sinif": metin(sinif),
                "tur": metin(tur),
                "il": metin(il),
                "kurum": metin(kurum),
                "protokolUniversite": metin(puni),
                "protokolFakulte": metin(pfak),
                "alan": metin(alan),
                "puanTuru": metin(puan),
                "genel": tam(genel),
                "ybu": tam(ybu),
                "ozel": ozel_no(ozel),
                "sayfa": sayfa,
            }
        )
    return {"donem": donem_adi(donem), "kaynak": kaynak(dosya), "programlar": programlar}


def sonuc(donem: str) -> dict:
    dosya = SONUC[donem]
    programlar = []
    for sayfa, r in satirlar(dosya, 8):
        (kod, ad, ktur, kont, yer, bos, kucuk, buyuk) = r
        # Belgedeki "*" dipnotu: puanı ve tercih sırası aynı adaylar birlikte yerleştirildi.
        yer = temiz(yer)
        birlikte = yer.endswith("*")
        yer = yer.rstrip("*").strip()
        programlar.append(
            {
                "kod": temiz(kod),
                "ad": metin(ad),
                "kontenjanTuru": metin(ktur),
                "kontenjan": tam(kont),
                "yerlesen": tam(yer),
                "bos": tam(bos),
                "enKucuk": ondalik(kucuk),
                "enBuyuk": ondalik(buyuk),
                "birlikte": birlikte,
                "sayfa": sayfa,
            }
        )
    belge = pymupdf.open(HAM / dosya)
    son = temiz(belge[-1].get_text())
    dipnot = None
    m = re.search(r"\*\s*(\d+ \S+ \d{4} tarihli.*?yerleştirilmiştir\.)", son)
    if m:
        dipnot = m.group(1)
    return {
        "donem": donem_adi(donem),
        "kaynak": kaynak(dosya),
        "dipnot": dipnot,
        "programlar": programlar,
    }


def ozel_kosullar(donem: str) -> dict:
    """Tercih kılavuzundaki "Bk. N" açıklamaları. Çerçeveli EK YERLEŞTİRME kutusu,
    sayfa üst/alt bilgisi ve ilk sayfa dışarıda bırakılır."""
    dosya = TERCIH[donem]
    belge = pymupdf.open(HAM / dosya)
    satir_list: list[str] = []
    basladi = False
    for sayfa in belge:
        kutular = [
            d["rect"]
            for d in sayfa.get_drawings()
            if d["rect"].width > 200 and d["rect"].height > 40
        ]
        kelimeler = []
        for w in sayfa.get_text("words"):
            x0, y0, x1, y1, t = w[:5]
            if y0 < 60 or y0 > 775:
                continue
            if any(k.contains(pymupdf.Rect(x0, y0, x1, y1)) for k in kutular):
                continue
            kelimeler.append((round((y0 + y1) / 2), x0, t))
        kelimeler.sort()
        # aynı satırdaki kelimeleri (orta noktası 3 pt içinde) birleştir
        gruplar: list[list] = []
        for y, x, t in kelimeler:
            if gruplar and abs(gruplar[-1][0] - y) <= 3:
                gruplar[-1][1].append((x, t))
            else:
                gruplar.append([y, [(x, t)]])
        for _, ks in gruplar:
            s = " ".join(t for _, t in sorted(ks))
            if "Özel Koşul ve Açıklamalar" in s:
                basladi = True
                continue
            if basladi:
                satir_list.append(s)
    govde = " ".join(satir_list)
    parcalar = re.split(r"\bBk\. (\d+)\s*", govde)
    sonuc = {}
    for i in range(1, len(parcalar), 2):
        sonuc[parcalar[i]] = temiz(parcalar[i + 1])
    return {"donem": donem_adi(donem), "kaynak": kaynak(dosya), "kosullar": sonuc}


def yaz(ad: str, veri: dict) -> None:
    veri["okundu"] = dt.date.today().isoformat()
    CIKTI.mkdir(parents=True, exist_ok=True)
    yol = CIKTI / f"{ad}.json"
    yol.write_text(json.dumps(veri, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    n = len(veri.get("programlar", veri.get("kosullar", [])))
    print(f"{yol.relative_to(KOK)}: {n} kayıt")


def main() -> None:
    isler = {}
    for d in KONTENJAN:
        isler[f"kontenjan-{d}"] = lambda d=d: kontenjan(d)
    for d in SONUC:
        isler[f"sonuc-{d}"] = lambda d=d: sonuc(d)
    for d in TERCIH:
        isler[f"ozel-kosullar-{d}"] = lambda d=d: ozel_kosullar(d)
    secilen = sys.argv[1:] or list(isler)
    for ad in secilen:
        if ad not in isler:
            raise SystemExit(f"bilinmeyen iş: {ad}; seçenekler: {', '.join(isler)}")
        yaz(ad, isler[ad]())


if __name__ == "__main__":
    main()
