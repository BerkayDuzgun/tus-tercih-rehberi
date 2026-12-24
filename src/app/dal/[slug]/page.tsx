import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { DonemOzetTablosu, UcTablosu } from "@/components/DonemOzetTablosu";
import { JsonLd } from "@/components/JsonLd";
import { Kaynaklar } from "@/components/Kaynaklar";
import { ProgramTablosu } from "@/components/ProgramTablosu";
import { TabloNotu } from "@/components/TabloNotu";
import { dalAdi, sayi } from "@/lib/bicim";
import { baslik, kirinti, kirp, pageMeta } from "@/lib/site";
import { dalOzetleri, dalUclari, dallar, tabanaGore } from "@/lib/veri";

type Params = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => dallar().map((d) => ({ slug: d.slug }));
const bul = async (p: Params) => { const s = (await p.params).slug; return dallar().find((d) => d.slug === s); };

export async function generateMetadata(p: Params): Promise<Metadata> {
  const d = await bul(p);
  if (!d) return {};
  const kont = d.programlar.reduce((t, x) => t + x.kontenjan, 0);
  return pageMeta(baslik(`${dalAdi(d.ad)} TUS taban puanları`),
    kirp(`TUS ${dalAdi(d.ad)}: 2026-TUS 2. Dönem'de ${sayi(d.programlar.length)} programda ${sayi(kont)} kontenjan. Programların en küçük ve en büyük puanları, 2025-2026 dönem karşılaştırması.`, 155),
    `/dal/${d.slug}/`);
}

export default async function Sayfa(p: Params) {
  const d = await bul(p);
  if (!d) notFound();
  const genel = tabanaGore(d.programlar.filter((x) => !x.ybu));
  const ybu = tabanaGore(d.programlar.filter((x) => x.ybu));
  const kont = genel.reduce((t, x) => t + x.kontenjan, 0);
  const turler = [...new Set(d.programlar.map((x) => x.puanTuru))];
  return (
    <article className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], ["Uzmanlık dalları", "/dal/"], [dalAdi(d.ad), `/dal/${d.slug}/`]])} />
      <nav aria-label="Konum" className="text-sm text-soluk"><Link prefetch={false} href="/" className="underline underline-offset-4">Ana sayfa</Link><span aria-hidden="true"> › </span><Link prefetch={false} href="/dal/" className="underline underline-offset-4">Uzmanlık dalları</Link></nav>
      <p className="mt-4 font-mono text-xs font-semibold tracking-[0.06em] text-mercan uppercase">Uzmanlık dalı · {turler.join(", ")} puanı</p>
      <h1 className="mt-1 text-3xl leading-tight font-extrabold text-petrol md:text-4xl">{dalAdi(d.ad)} TUS taban puanları ve kontenjanları</h1>
      <p className="mt-3 max-w-3xl">
        2026-TUS 2. Dönem kontenjan tablosunda {dalAdi(d.ad)} dalında <strong>{sayi(genel.length)}</strong> programda <strong>{sayi(kont)}</strong> genel kontenjan
        {ybu.length > 0 && <>, ayrıca {sayi(ybu.length)} programda {sayi(ybu.reduce((t, x) => t + x.kontenjan, 0))} yabancı uyruklu kontenjanı</>} var.
        Yerleştirme {turler.map((t) => `${t} puanıyla`).join(" ve ")} yapılır.
      </p>

      <h2 className="mt-8 text-xl font-bold">Dönemlere göre (genel ve yabancı uyruklu birlikte)</h2>
      <p className="mt-1 mb-3 text-sm text-soluk">Her dönem kendi yerleştirme tablosundan. “Taban” programın en küçük puanıdır; taban aralığı ve ortanca yalnızca puanı oluşan programlardan hesaplanır. Boş oranı: boş kalan kontenjanın kontenjana oranı.</p>
      <DonemOzetTablosu ozetler={dalOzetleri(d.ad)} aciklama={`${dalAdi(d.ad)} dalının dönem toplamları`} />
      <h3 className="mt-6 font-bold">En yüksek ve en düşük tabanlı programlar (genel kontenjan)</h3>
      <p className="mt-1 mb-3 text-sm text-soluk">Her dönemin kendi tablosundaki program adlarıyla; kodlar dönemden döneme değiştiğinden aynı adın aynı program olduğu varsayılmaz.</p>
      <UcTablosu uclar={dalUclari(d.ad)} aciklama={`${dalAdi(d.ad)} dalında dönemlere göre en yüksek ve en düşük tabanlı programlar`} />

      <h2 className="mt-8 text-xl font-bold">Programlar (genel kontenjan)</h2>
      <p className="mt-1 mb-3 text-sm text-soluk">2026/2 en küçük puana göre yüksekten düşüğe. Programa tıklayarak geçmiş puanları ve özel koşulları görebilirsiniz.</p>
      <div className="yuzey overflow-hidden"><ProgramTablosu programlar={genel} baslik="kurum" aciklama={`${dalAdi(d.ad)} genel kontenjanlı programlar`} /></div>
      <AdSlot yer="icerik" />
      {ybu.length > 0 && (<>
        <h2 className="mt-8 text-xl font-bold">Yabancı uyruklu kontenjanları</h2>
        <div className="yuzey mt-3 overflow-hidden"><ProgramTablosu programlar={ybu} baslik="kurum" aciklama={`${dalAdi(d.ad)} yabancı uyruklu kontenjanları`} /></div>
      </>)}
      <TabloNotu programlar={d.programlar} kurumAdlari />
      <Kaynaklar />
    </article>
  );
}
