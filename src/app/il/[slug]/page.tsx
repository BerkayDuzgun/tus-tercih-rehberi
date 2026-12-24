import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { Kaynaklar } from "@/components/Kaynaklar";
import { dalAdi, ilAdi, puan, sayi } from "@/lib/bicim";
import { kurumKisa, slugla, sonTaban } from "@/lib/model";
import { baslik, kirinti, kirp, pageMeta } from "@/lib/site";
import { iller } from "@/lib/veri";

type Params = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => iller().map((d) => ({ slug: d.slug }));
const bul = async (p: Params) => { const s = (await p.params).slug; return iller().find((d) => d.slug === s); };

export async function generateMetadata(p: Params): Promise<Metadata> {
  const g = await bul(p);
  if (!g) return {};
  const kurum = new Set(g.programlar.map((x) => x.kurum)).size;
  return pageMeta(baslik(`${ilAdi(g.ad)} TUS kontenjanları`),
    kirp(`${ilAdi(g.ad)}: 2026-TUS 2. Dönem'de ${sayi(kurum)} kurumda ${sayi(g.programlar.length)} uzmanlık programı. Kurumlar, dallar ve en küçük puanlar.`, 155),
    `/il/${g.slug}/`);
}

export default async function Sayfa(p: Params) {
  const g = await bul(p);
  if (!g) notFound();
  const kurumlar = new Map<string, typeof g.programlar>();
  for (const x of g.programlar) kurumlar.set(x.kurum, [...(kurumlar.get(x.kurum) ?? []), x]);
  const dallar = new Map<string, typeof g.programlar>();
  for (const x of g.programlar) dallar.set(x.alan, [...(dallar.get(x.alan) ?? []), x]);
  const kont = g.programlar.reduce((t, x) => t + x.kontenjan, 0);
  const bag = "font-semibold text-petrol underline decoration-cizgi-koyu underline-offset-4";
  return (
    <article className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], ["İller", "/il/"], [ilAdi(g.ad), `/il/${g.slug}/`]])} />
      <nav aria-label="Konum" className="text-sm text-soluk"><Link prefetch={false} href="/" className="underline underline-offset-4">Ana sayfa</Link><span aria-hidden="true"> › </span><Link prefetch={false} href="/il/" className="underline underline-offset-4">İller</Link></nav>
      <h1 className="mt-4 text-3xl leading-tight font-extrabold text-petrol md:text-4xl">{ilAdi(g.ad)} TUS kontenjanları</h1>
      <p className="mt-3 max-w-3xl">2026-TUS 2. Dönem kontenjan tablosunda {ilAdi(g.ad)} ilinde <strong>{sayi(kurumlar.size)}</strong> kurumda <strong>{sayi(g.programlar.length)}</strong> program ve toplam <strong>{sayi(kont)}</strong> kontenjan var.</p>

      <h2 className="mt-8 text-xl font-bold">Kurumlar</h2>
      <div className="yuzey mt-3 overflow-hidden">
        <table className="yigin">
          <caption className="sr-only">{ilAdi(g.ad)} ilindeki kurumlar</caption>
          <thead><tr><th scope="col">Kurum</th><th scope="col" className="sayi">Program</th><th scope="col" className="sayi">Kontenjan</th></tr></thead>
          <tbody>
            {[...kurumlar].sort((a, b) => b[1].length - a[1].length).map(([k, ps]) => (
              <tr key={k}>
                <td className="bas"><Link prefetch={false} href={`/kurum/${slugla(kurumKisa(k))}/`} className={bag}>{k}</Link></td>
                <td data-etiket="Program:" className="sayi">{sayi(ps.length)}</td>
                <td data-etiket="Kontenjan:" className="sayi">{sayi(ps.reduce((t, x) => t + x.kontenjan, 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdSlot yer="icerik" />

      <h2 className="mt-8 text-xl font-bold">Uzmanlık dallarına göre</h2>
      <p className="mt-1 mb-3 text-sm text-soluk">En yüksek taban: ildeki genel kontenjanlı programların 2026/2 en küçük puanlarından en yükseği.</p>
      <div className="yuzey overflow-hidden">
        <table className="yigin">
          <caption className="sr-only">{ilAdi(g.ad)} ilinde uzmanlık dalları</caption>
          <thead><tr><th scope="col">Uzmanlık dalı</th><th scope="col" className="sayi">Program</th><th scope="col" className="sayi">Kontenjan</th><th scope="col" className="sayi">En yüksek taban</th></tr></thead>
          <tbody>
            {[...dallar].sort((a, b) => a[0].localeCompare(b[0], "tr")).map(([d, ps]) => {
              const t = ps.filter((x) => !x.ybu).map(sonTaban).filter((x): x is number => x !== null);
              return (
                <tr key={d}>
                  <td className="bas"><Link prefetch={false} href={`/dal/${slugla(d)}/`} className={bag}>{dalAdi(d)}</Link></td>
                  <td data-etiket="Program:" className="sayi">{sayi(ps.length)}</td>
                  <td data-etiket="Kontenjan:" className="sayi">{sayi(ps.reduce((s, x) => s + x.kontenjan, 0))}</td>
                  <td data-etiket="En yüksek taban:" className="sayi">{puan(t.length ? Math.max(...t) : null)}</td>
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
