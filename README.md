# Uzmanlık Yolu (TUS)

TUS adayları için bağımsız tercih hazırlık rehberi: ÖSYM TUS tercih kılavuzundaki kadro ve kontenjan tabloları ile yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanları süzülebilir hâle getirir. Yayın adresi: https://uzmanlikyolu.com

ÖSYM, Sağlık Bakanlığı veya eğitim kurumlarıyla resmî bağı yoktur. Tercihler yalnızca ÖSYM Aday İşlemleri Sistemi'nden yapılır.

## Durum

| Faz | İçerik | Durum |
|---|---|---|
| 0 | İskelet, ortak altyapı, kimlik, kabuk, yasal sayfalar, SSS iskeleti, manifest ve simgeler, robots/sitemap, 404, reklam yerleri | tamam |
| 1 | Veri: `data/raw/` altındaki resmî ÖSYM belgelerinden ayrıştırma, doğrulama, bağımsız ikinci okuma, `DATA_SOURCES.md` | tamam (24.12.2026; iki okuyucu arasında 0 fark) |
| 2 | Arayüz: arama/süzgeç, ayrıntı, puan hesabı, tercih listesi ve paylaşım, SEO sayfaları, rehber yazıları | tamam (24.12.2026): arama, puanla karşılaştırma, program ayrıntısı, dal/il/kurum sayfaları, taslak, karşılaştırma, 3 rehber yazısı |
| 3 | Kalite: Lighthouse, axe, CLS, taşma, JSON-LD, hidrasyon, kullanıcı akışı denetimi, çevrimdışı kullanım, Play görselleri | tamam (24.12.2026) |
| Y18 | Ek yerleştirme (2026/1 ve 2026/2 ek sonuçları, program sayfasında ayrı satır), taslak uyarıları (`src/lib/uyarilar.ts`), dal sayfasında 4 dönem özeti, 3 yeni rehber yazısı, 5 kaynaklı SSS, performans | tamam (25.12.2026) |

Sayfalar dizine açıktır ve sitemap doludur (`src/lib/site.ts` → `SITE.dizinde: true`). Program şablonu (`/program/`), tercih taslağı, karşılaştırma ve çevrimdışı sayfası kişisel ya da şablon olduğundan `noindex` kalır ve sitemap'e girmez. Derlemede `NEXT_PUBLIC_SITE_URL=https://uzmanlikyolu.com` verilmezse canonical adresler localhost olur.

Performans: ana sayfa ilk ekranı statik HTML'dir (süzgeç seçenekleri dahil); arama indeksi (`/veri/indeks.json`, 336 KB) yalnızca forma dokununca, "Tüm programları listele" ile ya da adreste süzgeç veya kayıtlı puan varsa indirilir. Program ayrıntısı indeksi hiç indirmez: kurum parçası program adresinin önekinden bulunur, daldaki sıra derlemede hesaplanır. Taslak ve karşılaştırma indeksi yalnızca içlerinde program varsa indirir. Büyük tablolar ve kurum listesi tek HTML dizgisidir (hidrasyon yükü yok) ve `content-visibility: auto` ile ekran dışındayken çizilmez. İçerik bağlantılarında önden yükleme kapalıdır.

Çevrimdışı: `src/pwa/sw.js` (derlemede `src/app/sw.js/route.ts` sürüm damgalayıp `/sw.js` yazar) ana sayfayı, taslağı, karşılaştırmayı, program şablonunu ve `/veri/indeks.json`'ı kurulumda önbelleğe alır; açılan kurum parçaları ve sayfalar da saklanır. Önbellekte olmayan sayfa için `/cevrimdisi/` gösterilir.

## Veri kuralları

- Yalnızca resmî ÖSYM belgeleri. Tahmin, örnek veya başka sitelerden derlenmiş veri kullanılmaz. Bilinmeyen değer `null` olur ve arayüzde “—” ile gösterilir.
- ÖSYM doküman sunucusundan otomatik indirme yapılmaz; belgeler elle `data/raw/` içine konur.

## Teknik

Next.js 16 (App Router, statik dışa aktarım `out/`), React 19, Tailwind CSS 4, TypeScript (strict). Yazı tipleri `next/font` ile: Manrope (gövde) ve Roboto Mono (sayılar). Yerel depolama öneki `tus:`.

```sh
npm install
npm run dev          # geliştirme
npm run build        # out/ üretir (postbuild: önden yükleme düzeltmesi, ads.txt, assetlinks.json)
npm run typecheck
npm test             # model, arama, taslak uyarısı ve 2027 takvimi (ham ÖSYM sayfasıyla) birim sınamaları
npm run test:jsonld  # derlemeden sonra: out/ içindeki bütün JSON-LD (context, BreadcrumbList, canonical, FAQPage = görünen metin, Event)
npm run parse-data   # data/raw → data/json (PyMuPDF)
npm run validate-data
npm run verify-second-reader   # bağımsız ikinci okumayla hücre hücre karşılaştırma
```

### Veri akışı

`data/raw/` (ÖSYM PDF) → `scripts/parse_tus.py` → `data/json/` (doğrulanmış tablolar, tarayıcıya gitmez) → derlemede `src/lib/veri.ts` → dal/il/kurum sayfaları, `/veri/indeks.json` ve `/veri/kurum/<kurum>.json`. Program ayrıntısı `/program/?p=<adres>`; adres kontenjan tablosunun tam anahtarından kurulur (`src/lib/model.ts`), çünkü ÖSYM program kodları dönemden döneme değişir. Ayrıntı: `DATA_SOURCES.md`.

### Ortak altyapı

`next.config.ts`, `postcss.config.mjs`, `.gitattributes`, `public/_headers`, `scripts/postbuild.mjs`, `scripts/update-data.mjs` ve `src/lib/urlDurum.ts` çalışma alanındaki `_ortak/dosyalar/` kaynağından `node _ortak/senkron.mjs` ile kopyalanır. Bu dosyaları bu repoda değiştirmeyin.

### Ortam değişkenleri

`.env.example` dosyasına bakın. Yayın derlemesinde `NEXT_PUBLIC_SITE_URL` zorunludur (canonical, Open Graph, sitemap). Reklam kimliği yalnızca ortam değişkeninden gelir; `NEXT_PUBLIC_REKLAM_ONIZLEME=1` reklam yerlerini kesikli kutularla gösterir.

## Kimlik

Klinik petrol `#0B4F6C` (ana), mercan `#C2410C` (vurgu), zemin `#F4F7F9`; yoğun tablo, 6 px köşe, gölgesiz ince çizgiler; resmî “siz” dili. Amblem: ufka doğru daralan yol ve mercan hedef noktası (`src/components/BrandLogo.tsx`, `public/favicon.svg`).
