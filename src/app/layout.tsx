import type { Metadata, Viewport } from "next";
import { Manrope, Roboto_Mono } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { JsonLd } from "@/components/JsonLd";
import { HizmetCalisani } from "@/components/HizmetCalisani";
import { CerezBandi, UstCubuk } from "@/components/Kabuk";
import { CEREZ_BETIGI, ONAY_BETIGI, REKLAM_ETKIN, REKLAM_ISTEMCI } from "@/lib/reklam";
import { SITE } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700", "800"], variable: "--font-manrope", display: "optional" });
// optional: yazı tipi ilk boyamaya yetişmezse o ziyarette boyutu ayarlı yedek yazı kalır; sonradan değişip metni yeniden boyamaz (LCP, CLS)
const mono = Roboto_Mono({ subsets: ["latin", "latin-ext"], weight: ["500", "600"], variable: "--font-roboto-mono", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.name,
  description: "TUS tercih kılavuzu kadro ve kontenjan tablolarını ve yerleştirme puanlarını süzülebilir hâle getiren bağımsız rehber.",
  applicationName: SITE.name, appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" }, formatDetection: { telephone: false },
  icons: { icon: [{ url: `${SITE.base}/favicon.svg`, type: "image/svg+xml" }, { url: `${SITE.base}/favicon-48.png`, sizes: "48x48", type: "image/png" }, { url: `${SITE.base}/favicon.ico`, sizes: "16x16 32x32 48x48" }], apple: `${SITE.base}/apple-touch-icon.png` },
  ...(SITE.dizinde ? {} : { robots: { index: false, follow: true } }),
  ...(REKLAM_ETKIN ? { other: { "google-adsense-account": REKLAM_ISTEMCI } } : {}),
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: SITE.tema };

const ALT = [["/il/", "İller"], ["/kurum/", "Kurumlar"], ["/karsilastir/", "Karşılaştır"], ["/rehber/tus-2027-takvimi/", "2027 takvimi"], ["/sss/", "Sık sorulanlar"], ["/hakkinda/", "Hakkında ve kaynaklar"], ["/iletisim/", "İletişim"], ["/gizlilik-politikasi/", "Gizlilik"],
  ["/cerez-politikasi/", "Çerezler"], ["/cerez-politikasi/#onay", "Çerez tercihleri"], ["/kullanim-kosullari/", "Kullanım koşulları"]] as const;

/**
 * Kardeş siteler (aynı ekibin bağımsız rehberleri). Yalnızca yayında olanlar gösterilir; yeni site canlıya alınınca
 * `yayinda: true` yapılır ya da derlemede NEXT_PUBLIC_KARDES_YAYINDA="ales,dus" ile açılır (.env.example).
 */
const KARDES: readonly { anahtar: string; url: string; ad: string; sinav: string; yayinda: boolean }[] = [
  { anahtar: "kpss", url: "https://kadroyolu.com.tr", ad: "Kadro Yolu", sinav: "KPSS", yayinda: true },
  { anahtar: "yks", url: "https://universiteyolu.com", ad: "Üniversite Yolu", sinav: "YKS", yayinda: true },
  { anahtar: "lgs", url: "https://liseyolu.com.tr", ad: "Lise Yolu", sinav: "LGS", yayinda: true },
  { anahtar: "ales", url: "https://lisansustuyolu.com", ad: "Lisansüstü Yolu", sinav: "ALES", yayinda: false },
  { anahtar: "dus", url: "https://disuzmanyolu.com", ad: "Diş Uzman Yolu", sinav: "DUS", yayinda: false },
];
const KARDES_ACIK = new Set((process.env.NEXT_PUBLIC_KARDES_YAYINDA ?? "").split(",").map((x) => x.trim()).filter(Boolean));
// Kısa ad (tus) ya da alan adı (uzmanlikyolu.com) kabul edilir
const KARDES_YAYINDA = KARDES.filter((k) => k.yayinda || KARDES_ACIK.has(k.anahtar) || KARDES_ACIK.has(new URL(k.url).hostname));

const kurulus = { "@type": "Organization", "@id": `${SITE.url}/#kurulus`, name: SITE.name, url: `${SITE.url}/`, logo: `${SITE.url}/icon-512.png` };
const site = { "@context": "https://schema.org", "@graph": [kurulus, { "@type": "WebSite", "@id": `${SITE.url}/#site`, name: SITE.name, url: `${SITE.url}/`, inLanguage: "tr", publisher: { "@id": kurulus["@id"] } }] };

export default function Yerlesim({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`${manrope.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: CEREZ_BETIGI + (REKLAM_ETKIN ? ONAY_BETIGI : "") }} /></head>
      <body className="font-sans">
        <a href="#icerik" className="yazdirma fixed -top-24 left-2 z-50 inline-flex min-h-11 items-center rounded-md border-2 border-petrol bg-kart px-4 font-bold text-petrol focus:top-2">İçeriğe geç</a>
        <JsonLd veri={site} />
        <UstCubuk />
        {/* JS kapalıyken yükleniyor yer tutucuları gizlenir (JS açıkken noscript çizilmez) */}
        <noscript><style>{".js-gerek{display:none!important}.js-bos{min-height:0!important}"}</style></noscript>
        <main id="icerik" tabIndex={-1} className="outline-none">{children}</main>
        <footer className="yazdirma mt-10 border-t border-cizgi bg-kart px-4 py-5 text-sm text-soluk">
          <div className="mx-auto max-w-7xl">
            <nav aria-label="Alt bilgi" className="flex flex-wrap gap-x-5">{ALT.map(([h, a]) => <Link key={h} href={h} prefetch={false} className="inline-flex min-h-11 min-w-11 items-center hover:text-petrol hover:underline">{a}</Link>)}</nav>
            <nav aria-label="Diğer rehberler" className="mt-2 flex flex-wrap items-center gap-x-5 border-t border-cizgi pt-2"><span className="etiket">Diğer rehberler</span>
              {KARDES_YAYINDA.map((k) => <a key={k.url} href={k.url} className="inline-flex min-h-11 items-center hover:text-petrol hover:underline">{k.ad}<span className="ml-1.5 font-mono text-xs">· {k.sinav}</span></a>)}</nav>
            <div className="mt-3 flex items-start gap-3 border-t border-cizgi pt-3">
              <BrandLogo tur="amblem" boyut={28} className="dark:hidden" /><BrandLogo tur="amblem" ton="koyu" boyut={28} className="hidden dark:block" />
              <p className="max-w-3xl">{SITE.name} bağımsız bir bilgi aracıdır; ÖSYM, Sağlık Bakanlığı veya eğitim kurumlarıyla resmî bağı yoktur. TUS başvuru ve tercihleri yalnızca ÖSYM&apos;nin resmî sistemleri üzerinden yapılır.</p>
            </div>
          </div>
        </footer>
        <CerezBandi />
        <HizmetCalisani />
      </body>
    </html>
  );
}
