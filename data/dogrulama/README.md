# Bağımsız ikinci okuma

`ikinci_okuyucu/`: birinci okuyucunun (`scripts/parse_tus.py`) kodunu görmeden yazılmış ikinci okuyucu. pdfplumber ile karakter düzeyinde okur; satır ve sütunları tablo çizgilerinden (ızgara) kurar; `find_tables` kullanmaz. Yöntem ayrıntısı `cikti/ozet.txt` başında.

`cikti/`: 24.12.2026 çıktısı (CSV, gzip) ve özet; ek yerleştirme tabloları (2026/1 ek kontenjan ve sonuç, 2026/2 ek sonuç) 25.12.2026'da aynı kodla eklendi.

Karşılaştırma (0 fark beklenir): `npm run verify-second-reader`

Yeniden üretme (pdfplumber kurulumu bir kez: `py -3 -m pip install --user pdfplumber`):

```sh
O=data/dogrulama/yeni; mkdir -p $O
for d in 2026_1 2026_2 2026_1_ek; do py -3 -I data/dogrulama/ikinci_okuyucu/kontenjan.py tus${d}_kontenjan.pdf $O/kontenjan_$d.csv; done
for d in 2025_1 2025_2 2026_1 2026_2 2026_1_ek 2026_2_ek; do py -3 -I data/dogrulama/ikinci_okuyucu/sonuc.py tus${d}_en_kucuk_buyuk.pdf $O/sonuc_$d.csv; done
py -3 -I data/dogrulama/ikinci_okuyucu/ozet.py $O
py -I scripts/karsilastir_ikinci.py $O
```

Her dosya yaklaşık 30 saniye–1 dakika sürer. `sonuc_2026_2` 24.12.2026'da depodaki kopyadan yeniden üretildi ve saklanan çıktıyla bayt bayt aynı çıktı.
