import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { Kaynaklar } from "@/components/Kaynaklar";
import { ProgramTablosu } from "@/components/ProgramTablosu";
import { TabloNotu } from "@/components/TabloNotu";
import { dalAdi, ilAdi, sayi } from "@/lib/bicim";
import { kurumBasligi, kurumKisa, slugla } from "@/lib/model";
import { kirinti, kirp, pageMeta } from "@/lib/site";
import { IlgiliBaglar } from "@/components/IlgiliBaglar";
import { dallar, komsular, kurumlar, tabanaGore } from "@/lib/veri";

const kont = (ps: { kontenjan: number }[]) => ps.reduce((t, x) => t + x.kontenjan, 0);
/** Kurumdaki dallar (kurumdaki program sayısına, eşitlikte ada göre) ve her dalın bütün illerdeki program ve il sayısı */
function kurumDallari(ps: { alan: string }[]) {
  const say = new Map<string, number>();
  for (const p of ps) say.set(p.alan, (say.get(p.alan) ?? 0) + 1);
  const dal = new Map(dallar().map((d) => [d.ad, d]));
  return [...say].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr")).slice(0, 8).flatMap(([alan]) => {
    const d = dal.get(alan);
    return d ? [{ href: `/dal/${d.slug}/`, ad: dalAdi(alan), ek: `${sayi(d.programlar.length)} program, ${sayi(new Set(d.programlar.map((x) => x.il)).size)} il` }] : [];
  });
}
/** Aynı ildeki kurumlar ada göre sıralı; bu kurumun çevresindeki en çok 6 kurum */
function ildekiKurumlar(slug: string, il: string) {
  const l = kurumlar().filter((x) => x.programlar[0]!.il === il), i = l.findIndex((x) => x.slug === slug);
  if (i < 0 || l.length < 2) return [];
  return komsular(l, i, 3).map((x) => ({ href: `/kurum/${x.slug}/`, ad: x.ad, ek: `${sayi(x.programlar.length)} program, ${sayi(kont(x.programlar))} kontenjan` }));
}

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
      <IlgiliBaglar baslik="Bu kurumdaki dallar, bütün illerde" aciklama="Dal sayfasında aynı dalın bütün kurumlardaki programları ve en küçük puanları var. Sayılar 2026-TUS 2. Dönem kontenjan tablosundandır." baglar={kurumDallari(ps)} />
      <IlgiliBaglar baslik={`${ilAdi(il)} ilindeki diğer kurumlar`} aciklama="Ada göre sıralı listede bu kuruma en yakın olanlar. Sayılar 2026-TUS 2. Dönem kontenjan tablosundandır." baglar={ildekiKurumlar(g.slug, il)} />
      <Kaynaklar />
    </article>
  );
}
