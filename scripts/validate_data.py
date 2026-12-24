"""data/json altındaki TUS JSON dosyalarını doğrular. Hata varsa çıkış kodu 1.

Denetimler:
- satır sayısı = belgede metin katmanından sayılan 9 haneli kod sayısı (find_tables'tan bağımsız)
- tekrarlanan kod 0
- sonuç: kontenjan = yerleşen + boş; yerleşen 0 iken puan yok, >0 iken iki puan da var;
  45 <= en küçük <= en büyük <= 85
- kontenjan: genel ya da YBU'dan tam biri dolu; puan türü K/T/A; özel koşul numaraları
  tercih kılavuzunda tanımlı
- aynı dönemin kontenjan ve sonuç tablosu: aynı kod kümesi, aynı kontenjan
- Türkçe karakter: bozuk karakter (U+FFFD, Ã, Ä, Å) yok
- kaynak dosyanın SHA-256'sı JSON'daki ile aynı
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

import pymupdf

KOK = Path(__file__).resolve().parent.parent
VERI = KOK / "data" / "json"
HAM = KOK / "data" / "raw"
BOZUK = re.compile("[\ufffd]|Ã|Ä|Å")
KOD_SATIRI = re.compile(r"^\s*(\d{9})\s*$", re.M)

hatalar: list[str] = []
notlar: list[str] = []


def hata(m: str) -> None:
    hatalar.append(m)


def oku(ad: str) -> dict:
    return json.loads((VERI / f"{ad}.json").read_text(encoding="utf-8"))


def belge_kodlari(dosya: str) -> list[str]:
    kodlar = []
    for sayfa in pymupdf.open(HAM / dosya):
        kodlar += KOD_SATIRI.findall(sayfa.get_text())
    return kodlar


def ortak(ad: str, veri: dict) -> None:
    k = veri["kaynak"]
    gercek = hashlib.sha256((HAM / k["dosya"]).read_bytes()).hexdigest()
    if gercek != k["sha256"]:
        hata(f"{ad}: SHA-256 tutmuyor")
    if not k.get("url"):
        hata(f"{ad}: kaynak adresi yok")
    metin = json.dumps(veri, ensure_ascii=False)
    if BOZUK.search(metin):
        hata(f"{ad}: bozuk Türkçe karakter: {BOZUK.search(metin).group(0)!r}")
    if not re.search("[ğüşıöçĞÜŞİÖÇ]", metin):
        hata(f"{ad}: hiç Türkçe karakter yok (kodlama sorunu?)")
    if "programlar" in veri:
        kodlar = [p["kod"] for p in veri["programlar"]]
        if len(kodlar) != len(set(kodlar)):
            hata(f"{ad}: tekrarlanan kod {len(kodlar) - len(set(kodlar))}")
        belge = belge_kodlari(k["dosya"])
        if belge != kodlar:
            hata(f"{ad}: satırlar belgedeki kod sırasıyla aynı değil ({len(kodlar)} / {len(belge)})")


def sonuc(donem: str) -> dict:
    ad = f"sonuc-{donem}"
    v = oku(ad)
    ortak(ad, v)
    t = {"kontenjan": 0, "yerlesen": 0, "bos": 0}
    for p in v["programlar"]:
        kod = p["kod"]
        for a in t:
            if p[a] is None:
                hata(f"{ad} {kod}: {a} boş")
            else:
                t[a] += p[a]
        if None not in (p["kontenjan"], p["yerlesen"], p["bos"]):
            if p["birlikte"]:
                # Yönetmelik md. 13/4: puanı ve tercih sırası aynı adaylar birlikte
                # yerleştirilir; yerleşen kontenjanı aşabilir, boş 0 olur.
                if not (p["bos"] == 0 and p["yerlesen"] >= p["kontenjan"]):
                    hata(f"{ad} {kod}: yıldızlı satırda beklenmeyen sayılar")
            elif p["kontenjan"] != p["yerlesen"] + p["bos"]:
                hata(f"{ad} {kod}: kontenjan {p['kontenjan']} != {p['yerlesen']}+{p['bos']}")
        kucuk, buyuk = p["enKucuk"], p["enBuyuk"]
        if p["yerlesen"] == 0 and (kucuk is not None or buyuk is not None):
            hata(f"{ad} {kod}: yerleşen 0 ama puan var")
        if p["yerlesen"] and (kucuk is None or buyuk is None):
            hata(f"{ad} {kod}: yerleşen var ama puan yok")
        if kucuk is not None and buyuk is not None:
            if not (45 <= kucuk <= buyuk <= 85):
                hata(f"{ad} {kod}: puan aralığı {kucuk}–{buyuk}")
        if p["kontenjanTuru"] not in ("Genel", "Yabancı Uyruklu"):
            hata(f"{ad} {kod}: kontenjan türü {p['kontenjanTuru']!r}")
        if not p["ad"] or "/" not in p["ad"]:
            hata(f"{ad} {kod}: program adı {p['ad']!r}")
    puanli = [p for p in v["programlar"] if p["enKucuk"] is not None]
    print(
        f"{ad}: {len(v['programlar'])} satır, kontenjan {t['kontenjan']}, yerleşen {t['yerlesen']}, "
        f"boş {t['bos']}, puanı olan {len(puanli)}, yıldızlı {sum(p['birlikte'] for p in v['programlar'])}"
        + (f", en küçük puanlar {min(p['enKucuk'] for p in puanli):.5f}–{max(p['enKucuk'] for p in puanli):.5f}" if puanli else "")
    )
    return v


def kontenjan(donem: str, ozel: set[str]) -> dict:
    ad = f"kontenjan-{donem}"
    v = oku(ad)
    ortak(ad, v)
    genel = ybu = 0
    for p in v["programlar"]:
        kod = p["kod"]
        dolu = [x for x in (p["genel"], p["ybu"]) if x is not None]
        if len(dolu) != 1:
            hata(f"{ad} {kod}: genel={p['genel']} ybu={p['ybu']}")
        genel += p["genel"] or 0
        ybu += p["ybu"] or 0
        if p["puanTuru"] not in ("K", "T", "A"):
            hata(f"{ad} {kod}: puan türü {p['puanTuru']!r}")
        for a in ("sinif", "tur", "il", "kurum", "alan"):
            if not p[a]:
                hata(f"{ad} {kod}: {a} boş")
        for n in p["ozel"]:
            if str(n) not in ozel:
                hata(f"{ad} {kod}: özel koşul {n} kılavuzda tanımlı değil")
        if bool(p["protokolUniversite"]) != bool(p["protokolFakulte"]):
            notlar.append(f"{ad} {kod}: protokol üniversite/fakülte yalnız biri dolu")
    # Kodlar dönemden döneme aynı programı göstermez; kalıcı kimlik ad tabanlıdır.
    # Bu anahtar dönem içinde tekrarsız olmalı (aynı kurum+dal EAH ve KKTC olarak iki kez açılabiliyor).
    anahtar = [
        (p["kurum"], p["il"], p["alan"], p["tur"], p["sinif"], p["puanTuru"],
         p["protokolUniversite"], p["protokolFakulte"], p["genel"] is None)
        for p in v["programlar"]
    ]
    if len(anahtar) != len(set(anahtar)):
        hata(f"{ad}: ad tabanlı program anahtarı {len(anahtar) - len(set(anahtar))} kez tekrarlanıyor")
    print(f"{ad}: {len(v['programlar'])} satır, genel {genel}, YBU {ybu}, toplam {genel + ybu}")
    return v


def main() -> None:
    sonuclar = {d: sonuc(d) for d in ("2025-1", "2025-2", "2026-1", "2026-2", "2026-1-ek", "2026-2-ek")}
    # 2026/2 ek kontenjan tablosu ÖSYM'de yayımlanmadı; yalnız sonuç tablosu denetlenir.
    for d in ("2026-1", "2026-2", "2026-1-ek"):
        oz = oku(f"ozel-kosullar-{d}")
        ortak(f"ozel-kosullar-{d}", oz)
        if not oz["kosullar"]:
            hata(f"ozel-kosullar-{d}: boş")
        for n, t in oz["kosullar"].items():
            if len(t) < 40 or "Bk." in t:
                hata(f"ozel-kosullar-{d} Bk. {n}: şüpheli metin")
        kv = kontenjan(d, set(oz["kosullar"]))
        sv = {p["kod"]: p for p in sonuclar[d]["programlar"]}
        kk = {p["kod"]: p for p in kv["programlar"]}
        if set(sv) != set(kk):
            hata(
                f"{d}: kontenjan ve sonuç kodları farklı: yalnız kontenjanda {len(set(kk) - set(sv))}, "
                f"yalnız sonuçta {len(set(sv) - set(kk))}"
            )
        fark = 0
        for kod in set(sv) & set(kk):
            p, s = kk[kod], sv[kod]
            beklenen = p["genel"] if p["genel"] is not None else p["ybu"]
            tur = "Genel" if p["genel"] is not None else "Yabancı Uyruklu"
            if s["kontenjan"] != beklenen or s["kontenjanTuru"] != tur:
                fark += 1
                if fark <= 5:
                    hata(f"{d} {kod}: kontenjan tablosu {tur} {beklenen}, sonuç {s['kontenjanTuru']} {s['kontenjan']}")
            if p["alan"] and s["ad"] and not s["ad"].endswith("/" + p["alan"]):
                hata(f"{d} {kod}: alan {p['alan']!r} sonuç adında yok: {s['ad']!r}")
        if fark > 5:
            hata(f"{d}: toplam {fark} kontenjan farkı")
    lejant = oku("kisaltmalar")
    for p in oku("kontenjan-2026-2")["programlar"]:
        if p["tur"] not in lejant["tur"] or p["sinif"] not in lejant["sinif"]:
            hata(f"kontenjan-2026-2 {p['kod']}: tür {p['tur']!r} ya da sınıf {p['sinif']!r} kısaltmalarda yok")
    # Ek tablo kendi son sayfasındaki "TANIM ve KISALTMALAR" lejantına göre denetlenir
    # (2026/1 lejantında 2026/2'de olmayan SBA ve MSB de var).
    ek = oku("kontenjan-2026-1-ek")
    son = [s.strip() for s in pymupdf.open(HAM / ek["kaynak"]["dosya"])[-1].get_text().splitlines()]
    for p in ek["programlar"]:
        def var(x: str) -> bool:
            # Lejantta kod kendi satırında; uzun adlar büyük harfle ve satır bölünmüş yazılabiliyor.
            if any(l == x or l.startswith(x + " ") for l in son):
                return True
            buyuk = lambda m: " ".join(m.replace("i", "İ").replace("ı", "I").upper().split())
            return len(x) > 3 and buyuk(x) in buyuk(" ".join(son))
        if not (var(p["tur"]) and var(p["sinif"])):
            hata(f"kontenjan-2026-1-ek {p['kod']}: tür {p['tur']!r} ya da sınıf {p['sinif']!r} belgenin lejantında yok")
    for n in notlar[:10]:
        print("not:", n)
    if hatalar:
        print(f"\nBAŞARISIZ: {len(hatalar)} hata")
        for h in hatalar[:60]:
            print(" -", h)
        sys.exit(1)
    print("\nBAŞARILI")


if __name__ == "__main__":
    main()
