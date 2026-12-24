import type { MetadataRoute } from "next";
import { PAGES, SITE } from "@/lib/site";
import { dallar, iller, kurumlar } from "@/lib/veri";
export const dynamic = "force-static";
// Sayfalar noindex iken (SITE.dizinde false) sitemap boştur: sitemap'te noindex adres bulunmamalı (Yenileme 16).
// Program şablonu (/program/?p=) ve kişisel sayfalar (tercihlerim, karşılaştır) dizine girmez.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE.dizinde) return [];
  const veriden = [...dallar().map((d) => `/dal/${d.slug}/`), ...iller().map((d) => `/il/${d.slug}/`), ...kurumlar().map((d) => `/kurum/${d.slug}/`)];
  return [...PAGES, ...veriden].map((p) => ({ url: SITE.url + p, lastModified: "2026-12-24" }));
}
