import Link from "next/link";
import { Arama } from "@/components/Arama";
import { JsonLd } from "@/components/JsonLd";
import { sayi, tarih } from "@/lib/bicim";
import { SITE, pageMeta } from "@/lib/site";
import { dallar, iller, kurumlar, veri } from "@/lib/veri";

export const metadata = pageMeta("TUS kontenjan ve taban puanları – Uzmanlık Yolu",
  "TUS kontenjan tablosundaki programları dala, ile ve kurum türüne göre süzün; ÖSYM'nin yayımladığı en küçük ve en büyük puanları ve özel koşulları görün.", "/");

/** Arama süzgeçlerinin seçenekleri: indeksle aynı değerler, Türkçe sıralı (indeks istemcide sonradan yüklenir) */
const secenekler = (xs: string[]) => [...new Set(xs)].sort((a, b) => a.localeCompare(b, "tr"));

export default function Sayfa() {
  const v = veri();
  const kont = v.programlar.reduce((t, p) => t + p.kontenjan, 0);
  const ld = {
    "@context": "https://schema.org", "@type": "Dataset",
    name: "TUS uzmanlık öğrencisi kontenjanları ve yerleştirme puanları",
    description: "2026-TUS 2. Dönem kontenjan tablosu ile 2025/1–2026/2 dönemlerinin en küçük ve en büyük yerleştirme puanları; ÖSYM belgelerinden aktarılmıştır.",
    url: SITE.url + "/", inLanguage: "tr", isAccessibleForFree: true,
    creator: { "@id": SITE.url + "/#kurulus" },
    isBasedOn: [v.kaynak.kontenjan.url, ...Object.values(v.kaynak.sonuc).map((k) => k.url)],
    temporalCoverage: "2025/2026",
  };
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <JsonLd veri={ld} />
      <p className="font-mono text-[11px] font-semibold tracking-[0.04em] text-mercan uppercase sm:text-xs sm:tracking-[0.1em]">TUS · Tıpta Uzmanlık Eğitimi Giriş Sınavı</p>
      <h1 className="mt-2 max-w-3xl text-3xl leading-tight font-extrabold text-petrol md:text-5xl">TUS kontenjan ve taban puanları</h1>
      <p className="mt-3 max-w-3xl leading-relaxed">
        2026-TUS 2. Dönem kontenjan tablosundaki <strong className="font-mono">{sayi(v.programlar.length)}</strong> programı (<span className="font-mono">{sayi(kont)}</span> kontenjan) süzün;
        her programın 2025–2026 yerleştirmelerindeki en küçük ve en büyük puanlarını ve özel koşullarını görün. Veriler ÖSYM belgelerinden aktarıldı.
      </p>

      <div className="mt-6"><Arama dallar={secenekler(v.programlar.map((p) => p.alan))} iller={secenekler(v.programlar.map((p) => p.il))} /></div>

      <section className="mt-12 grid gap-4 md:grid-cols-3" aria-label="Göz atın">
        {[
          ["/dal/", "Uzmanlık dalları", `${sayi(dallar().length)} dalın taban puanları ve dönem karşılaştırması`],
          ["/il/", "İller", `${sayi(iller().length)} ilde kurum ve kontenjan dağılımı`],
          ["/kurum/", "Kurumlar", `${sayi(kurumlar().length)} üniversite ve eğitim araştırma hastanesi`],
        ].map(([yol, ad, aciklama]) => (
          <Link key={yol} href={yol!} className="yuzey block border-t-4 border-t-petrol p-4 hover:border-petrol">
            <span className="font-bold text-petrol">{ad}</span>
            <span className="mt-1 block text-sm text-soluk">{aciklama}</span>
          </Link>
        ))}
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="yuzey p-4">
          <h2 className="font-bold">2027 TUS tarihleri</h2>
          <p className="mt-1 text-sm">{v.takvim.oturumlar.map((o, i) => <span key={o.ad}>{i > 0 && " "}{o.ad}: başvuru {tarih(o.basvuru[0])} – {tarih(o.basvuru[1])}, sınav {tarih(o.sinav)}.</span>)}</p>
          <p className="mt-1 text-xs text-soluk">ÖSYM sınav takvimi, 24.12.2026&apos;da okundu.</p>
          <Link prefetch={false} href="/rehber/tus-2027-takvimi/" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-petrol underline underline-offset-4">2027 takvimi ve sıradaki adım</Link>
        </div>
        <div className="yuzey p-4">
          <h2 className="font-bold">Puan nasıl hesaplanır?</h2>
          <p className="mt-1 text-sm">K ve T puanının ağırlıkları, 85 üzerinden dönüşüm formülü ve netten neden kesin puan hesaplanamadığı.</p>
          <Link prefetch={false} href="/rehber/tus-puani-nasil-hesaplanir/" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-petrol underline underline-offset-4">Puan hesaplama rehberi</Link>
        </div>
      </section>
    </div>
  );
}
