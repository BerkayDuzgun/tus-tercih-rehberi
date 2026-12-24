import Link from "next/link";

/** 404: kısa açıklama ve sitedeki sabit sayfalara bağlantılar (Faz 2'de arama formu eklenir) */
const DIZIN = [["/", "Ana sayfa"], ["/sss/", "Sık sorulanlar"], ["/hakkinda/", "Hakkında"], ["/iletisim/", "İletişim"]] as const;

export default function Yok() {
  return (
    <div className="yazi">
      <h1>Sayfa bulunamadı</h1>
      <p className="etiket -mt-1 font-mono">Hata 404</p>
      <p>Aradığınız adres taşınmış veya hatalı yazılmış olabilir.</p>
      <ul className="mt-4 flex list-none! flex-wrap gap-2 pl-0!">
        {DIZIN.map(([h, a]) => <li key={h}><Link href={h} prefetch={false} className="dg-sade no-underline!">{a}</Link></li>)}
      </ul>
    </div>
  );
}
