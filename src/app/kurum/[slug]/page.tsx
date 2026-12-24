import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { Kaynaklar } from "@/components/Kaynaklar";
import { ProgramTablosu } from "@/components/ProgramTablosu";
import { TabloNotu } from "@/components/TabloNotu";
import { ilAdi, sayi } from "@/lib/bicim";
import { kurumBasligi, kurumKisa, slugla } from "@/lib/model";
import { kirinti, kirp, pageMeta } from "@/lib/site";
import { kurumlar, tabanaGore } from "@/lib/veri";

type Params = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => kurumlar().map((d) => ({ slug: d.slug }));
const bul = async (p: Params) => { const s = (await p.params).slug; return kurumlar().find((d) => d.slug === s); };

export async function generateMetadata(p: Params): Promise<Metadata> {
  const g = await bul(p);
  if (!g) return {};
  // Başlık kısaltması ayırt edici kuyruğu korur (model.test.ts: bütün kurum başlıkları farklı)
  return pageMeta(`${kurumBasligi(g.ad, 60 - " – Uzmanlık Yolu".length)} – Uzmanlık Yolu`,
    kirp(`${g.ad}: 2026-TUS 2. Dönem'de ${sayi(g.programlar.length)} uzmanlık programı, ${sayi(g.programlar.reduce((t, x) => t + x.kontenjan, 0))} kontenjan. Dallar ve en küçük puanlar.`, 155),
    `/kurum/${g.slug}/`);
}

export default async function Sayfa(p: Params) {
  const g = await bul(p);
  if (!g) notFound();
  const il = g.programlar[0]!.il;
  const ps = tabanaGore(g.programlar);
  return (
    <article className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], [ilAdi(il), `/il/${slugla(il)}/`], [kurumKisa(g.ad), `/kurum/${g.slug}/`]])} />
      <nav aria-label="Konum" className="text-sm text-soluk"><Link prefetch={false} href="/" className="underline underline-offset-4">Ana sayfa</Link><span aria-hidden="true"> › </span><Link prefetch={false} href={`/il/${slugla(il)}/`} className="underline underline-offset-4">{ilAdi(il)}</Link></nav>
      <h1 className="mt-4 text-2xl leading-tight font-extrabold text-petrol md:text-4xl">{g.ad}</h1>
      <p className="mt-3 max-w-3xl">2026-TUS 2. Dönem kontenjan tablosunda bu kurumda <strong>{sayi(ps.length)}</strong> program ve toplam <strong>{sayi(ps.reduce((t, x) => t + x.kontenjan, 0))}</strong> kontenjan var. Sıralama 2026/2 en küçük puana göredir.</p>
      <div className="yuzey mt-6 overflow-hidden"><ProgramTablosu programlar={ps} baslik="dal" ilGoster={false} aciklama={`${g.ad} programları`} /></div>
      <TabloNotu programlar={ps} />
      <AdSlot yer="icerik" />
      <Kaynaklar />
    </article>
  );
}
