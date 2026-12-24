import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
export const dynamic = "force-static";
// Tarama açık kalır: noindex etiketinin görülebilmesi için sayfalar taranabilmelidir (SITE.dizinde)
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE.url}/sitemap.xml` }; }
