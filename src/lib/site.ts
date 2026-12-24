import type { Metadata } from "next";
import { REKLAM_ETKIN, REKLAM_ISTEMCI } from "./reklam";

export const SITE = {
  name: "Uzmanlık Yolu",
  short: "Uzmanlık Yolu",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  base: process.env.NEXT_PUBLIC_BASE_PATH || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  /** Gerçek reklam etkinse AdSense istemci kimliği, değilse boş (yasal metinler buna göre değişir) */
  adClient: REKLAM_ETKIN ? REKLAM_ISTEMCI : "",
  /**
   * true: sayfalar dizine açık, sitemap dolu (Faz 3, koordinatör kararı). false yapılırsa bütün sayfalar noindex olur
   * ve sitemap boşalır; yayın öncesi deneme derlemeleri için.
   */
  dizinde: true,
  tema: "#0B4F6C",
};

/** Sitemap'e girecek sabit sayfalar; dal, il ve kurum sayfaları sitemap.ts'de veriden eklenir */
export const PAGES = ["/", "/dal/", "/il/", "/kurum/", "/rehber/", "/rehber/tus-puani-nasil-hesaplanir/", "/rehber/tus-tercih-kurallari/",
  "/rehber/tus-ozel-kosullar/", "/rehber/tus-ek-yerlestirme/", "/rehber/tus-bos-kalan-kontenjanlar/",
  "/rehber/tus-2027-takvimi/", "/sss/", "/hakkinda/", "/iletisim/", "/gizlilik-politikasi/", "/cerez-politikasi/", "/kullanim-kosullari/"];

// Paylaşım görseli: kimlik ortadaki 630x630 karede durur (WhatsApp küçük önizlemesi ortadan kare keser).
// Görsel değişince ?v= değerini artırın (sosyal ağ önbellekleri).
const OG_GORSEL = {
  url: `${SITE.url}/og.png?v=1`, width: 1200, height: 630, type: "image/png",
  alt: "Uzmanlık Yolu amblemi ve adı: TUS kadro, kontenjan ve puan rehberi",
};

export function pageMeta(title: string, description: string, path: string): Metadata {
  const url = SITE.url + path;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE.name, locale: "tr_TR", type: "website", images: [OG_GORSEL] },
    twitter: { card: "summary_large_image", title, description, images: [OG_GORSEL] },
  };
}

/** Metni sözcük sınırında n karaktere kırpar (başlık ≤60, açıklama ≤155 kuralı için) */
export function kirp(s: string, n: number): string {
  if (s.length <= n) return s;
  const k = s.slice(0, n - 1);
  const b = k.lastIndexOf(" ");
  return (b > n * 0.6 ? k.slice(0, b) : k).replace(/[\s,.;:–-]+$/, "") + "…";
}

/** Sayfa başlığı: "<konu> – Uzmanlık Yolu", toplam ≤60 karakter */
export const baslik = (konu: string) => `${kirp(konu, 60 - " – Uzmanlık Yolu".length)} – Uzmanlık Yolu`;

/** Ekmek kırıntısı yapısal verisi */
export function kirinti(adimlar: [string, string][]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: adimlar.map(([ad, yol], i) => ({ "@type": "ListItem", position: i + 1, name: ad, item: SITE.url + yol })),
  };
}
