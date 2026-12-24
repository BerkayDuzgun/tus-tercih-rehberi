import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMeta("Bağlantı yok – Uzmanlık Yolu", "İnternet bağlantısı yokken açılan sayfa.", "/cevrimdisi/"),
  robots: { index: false, follow: true },
};

/** Hizmet çalışanı, bağlantı yokken önbellekte bulunmayan bir sayfa istenince bunu gösterir */
export default function Sayfa() {
  return (
    <div className="yazi">
      <h1>İnternet bağlantısı yok</h1>
      <p>Bu sayfa şu anda açılamadı. Ana sayfa, tercih taslağınız ve daha önce açtığınız sayfalar bağlantı olmadan da görüntülenebilir; bağlantı gelince sayfayı yenileyin.</p>
      <ul className="mt-4 flex list-none! flex-wrap gap-2 pl-0!">
        <li><Link prefetch={false} href="/" className="dg-sade no-underline!">Ana sayfa</Link></li>
        <li><Link prefetch={false} href="/tercihlerim/" className="dg-sade no-underline!">Tercih taslağım</Link></li>
      </ul>
    </div>
  );
}
