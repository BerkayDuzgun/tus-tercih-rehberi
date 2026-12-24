import Link from "next/link";
import { Kaynaklar } from "@/components/Kaynaklar";
import { dalAdi, puan, sayi } from "@/lib/bicim";
import { ortanca, sonTaban } from "@/lib/model";
import { pageMeta } from "@/lib/site";
import { dallar } from "@/lib/veri";

export const metadata = pageMeta("TUS uzmanlık dalları ve taban puanları – Uzmanlık Yolu",
  "2026-TUS 2. Dönem kontenjan tablosundaki uzmanlık dalları: program sayısı, kontenjan ve en küçük puanların ortancası.", "/dal/");

export default function Sayfa() {
  const ds = dallar();
  return (
    <article className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <h1 className="text-3xl font-extrabold text-petrol md:text-4xl">TUS uzmanlık dalları</h1>
      <p className="mt-3 max-w-3xl">2026-TUS 2. Dönem kontenjan tablosundaki {sayi(ds.length)} uzmanlık dalı. Ortanca taban, genel kontenjanlı ve puanı oluşan programların 2026/2 en küçük puanlarının ortancasıdır.</p>
      <div className="yuzey mt-6 overflow-hidden">
        <table className="yigin">
          <caption className="sr-only">Uzmanlık dalları</caption>
          <thead><tr><th scope="col">Uzmanlık dalı</th><th scope="col" className="sayi">Program</th><th scope="col" className="sayi">Kontenjan</th><th scope="col" className="sayi">Ortanca taban (genel kontenjan, 2026/2)</th></tr></thead>
          <tbody>
            {ds.map((d) => {
              const genel = d.programlar.filter((p) => !p.ybu);
              const o = ortanca(genel.map(sonTaban).filter((x): x is number => x !== null));
              return (
                <tr key={d.slug}>
                  <td className="bas"><Link prefetch={false} href={`/dal/${d.slug}/`} className="inline-flex min-h-11 items-center font-semibold text-petrol underline decoration-cizgi-koyu underline-offset-4 md:min-h-0">{dalAdi(d.ad)}</Link></td>
                  <td data-etiket="Program:" className="sayi">{sayi(d.programlar.length)}</td>
                  <td data-etiket="Kontenjan:" className="sayi">{sayi(d.programlar.reduce((t, p) => t + p.kontenjan, 0))}</td>
                  <td data-etiket="Ortanca taban (genel, 2026/2):" className="sayi">{puan(o)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Kaynaklar />
    </article>
  );
}
