import type { MetadataRoute } from "next";
import { PAGES, SITE } from "@/lib/site";
export const dynamic = "force-static";
// Sayfalar noindex iken (SITE.dizinde false) sitemap boştur: sitemap'te noindex adres bulunmamalı (Yenileme 16)
export default function sitemap(): MetadataRoute.Sitemap {
  return SITE.dizinde ? PAGES.map((p) => ({ url: SITE.url + p })) : [];
}
