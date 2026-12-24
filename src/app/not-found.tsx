import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sayfa bulunamadı – Uzmanlık Yolu", robots: { index: false, follow: true } };

/** 404: kısa açıklama ve sitedeki sabit sayfalara bağlantılar */
const DIZIN = [["/", "Ana sayfa: program ara"], ["/dal/", "Uzmanlık dalları"], ["/tercihlerim/", "Tercih taslağım"], ["/sss/", "Sık sorulanlar"], ["/hakkinda/", "Hakkında"], ["/iletisim/", "İletişim"]] as const;

export default function Yok() {
  return (
    <div className="yazi">
      <h1>Sayfa bulunamadı</h1>
      <p className="etiket -mt-1 font-mono">Hata 404</p>
      <p>Aradığınız adres taşınmış veya hatalı yazılmış olabilir.</p>
      <ul className="mt-4 flex list-none! flex-wrap gap-2 pl-0!">
        {DIZIN.map(([h, a]) => <li key={h}><Link prefetch={false} href={h} className="dg-sade no-underline!">{a}</Link></li>)}
      </ul>
    </div>
  );
}
