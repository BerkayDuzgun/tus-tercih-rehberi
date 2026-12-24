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
   * Veri ve araçlar yayımlanana kadar (Faz 2) sayfalar arama motorlarına kapalıdır: yalnızca yasal sayfalar ve
   * tanıtım olan bir siteyi dizine sokmak, veri gelince yeniden değerlendirme gerektirir. Veri geldiğinde true yapın.
   */
  dizinde: false,
  tema: "#0B4F6C",
};

/** Sitemap'e girecek sabit sayfalar; veriye bağlı sayfalar Faz 2'de eklenir */
export const PAGES = ["/", "/sss/", "/hakkinda/", "/iletisim/", "/gizlilik-politikasi/", "/cerez-politikasi/", "/kullanim-kosullari/"];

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
