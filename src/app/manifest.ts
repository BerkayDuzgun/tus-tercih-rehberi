import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
export const dynamic = "force-static";
/** Web uygulaması bildirimi; Google Play (TWA) paketi de buradan üretilir. */
export default function manifest(): MetadataRoute.Manifest {
  const b = SITE.base;
  return {
    id: `${b}/`, name: "Uzmanlık Yolu: TUS kadro ve kontenjan rehberi", short_name: "Uzmanlık Yolu",
    description: "TUS tercih kılavuzu kadro ve kontenjan tabloları ile yerleştirme puanları için bağımsız rehber.",
    lang: "tr", dir: "ltr", start_url: `${b}/?kaynak=pwa`, scope: `${b}/`, display: "standalone",
    background_color: SITE.tema, theme_color: SITE.tema, categories: ["education", "medical"],
    icons: [
      { src: `${b}/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${b}/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${b}/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Program ara", short_name: "Ara", url: `${b}/?kaynak=pwa-kisayol`, icons: [{ src: `${b}/kisayol-ara-96.png`, sizes: "96x96", type: "image/png" }] },
      { name: "Tercih taslağım", short_name: "Taslak", url: `${b}/tercihlerim/?kaynak=pwa-kisayol`, icons: [{ src: `${b}/kisayol-tercih-96.png`, sizes: "96x96", type: "image/png" }] },
    ],
  };
}
