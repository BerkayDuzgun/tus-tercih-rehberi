import Link from "next/link";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("TUS rehberi – Uzmanlık Yolu",
  "TUS puan hesabı, tercih kuralları, özel koşullar, ek yerleştirme, boş kontenjanlar ve 2027 takvimi; ÖSYM kılavuzlarına dayanan rehber yazıları.", "/rehber/");

export const REHBER = [
  ["/rehber/tus-puani-nasil-hesaplanir/", "TUS puanı nasıl hesaplanır?", "Ağırlıklar, 85 üzerinden dönüşüm formülü ve baraj."],
  ["/rehber/tus-tercih-kurallari/", "TUS tercih kuralları ve kısaltmalar", "30 tercih, kontenjan türleri, eşitlik, özel koşullar; EAH, ÜNİ, KKTC, YBU."],
  ["/rehber/tus-ozel-kosullar/", "TUS özel koşulları ve Bk. numaraları", "Kontenjan tablosundaki numaraların metinleri ve geçtiği kurumlar."],
  ["/rehber/tus-ek-yerlestirme/", "TUS ek yerleştirme", "Kimler katılır, ek tercih nasıl yapılır, ek puanlar neden ayrıdır."],
  ["/rehber/tus-bos-kalan-kontenjanlar/", "TUS'ta boş kalan kontenjanlar", "Dönem, tür, puan türü ve dala göre boş kontenjan dağılımı."],
  ["/rehber/tus-2027-takvimi/", "TUS 2027 takvimi", "1. ve 2. Dönem başvuru, sınav ve sonuç tarihleri."],
] as const;

export default function Sayfa() {
  return (
    <article className="yazi">
      <h1>TUS rehberi</h1>
      <p>Rehber yazıları ÖSYM&apos;nin başvuru ve tercih kılavuzlarına dayanır; her yazının sonunda kaynak belge ve madde numarası verilir.</p>
      <ul className="!list-none !pl-0 grid gap-3">
        {REHBER.map(([yol, ad, ozet]) => (
          <li key={yol}><Link prefetch={false} href={yol} className="yuzey block p-4 !no-underline hover:border-petrol"><span className="font-bold text-petrol">{ad}</span><span className="mt-1 block text-sm font-normal text-soluk">{ozet}</span></Link></li>
        ))}
      </ul>
    </article>
  );
}
