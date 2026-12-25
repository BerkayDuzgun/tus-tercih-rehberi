import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { type EtiketliAdim, SiradakiAdim } from "@/components/SiradakiAdim";
import { kirinti, pageMeta } from "@/lib/site";
import { TUR_AD, adimlar, aralikYaz, gunYaz } from "@/lib/takvim";
import { veri } from "@/lib/veri";

const YOL = "/rehber/tus-2027-takvimi/";
export const metadata = pageMeta("TUS 2027 takvimi: başvuru, sınav, sonuç – Uzmanlık Yolu",
  "2027-TUS 1. ve 2. Dönem başvuru, geç başvuru, sınav ve sonuç tarihleri; ÖSYM sınav takviminden. Sıradaki adım bugünün tarihine göre gösterilir.", YOL);

/** "2027-TUS 1. Dönem" → "1. Dönem" */
const kisa = (ad: string) => ad.replace(/^\d{4}-TUS /, "");

export default function Sayfa() {
  const { takvim } = veri();
  const liste: EtiketliAdim[] = adimlar(takvim.oturumlar).map((a) => ({ ...a, etiket: `${TUR_AD[a.tur]} (${a.oturumlar.map(kisa).join(", ")})` }));
  const ld = takvim.oturumlar.map((o) => ({
    "@context": "https://schema.org", "@type": "Event", name: o.ad, startDate: o.sinav,
    organizer: { "@type": "Organization", name: "ÖSYM", url: "https://www.osym.gov.tr" },
  }));
  return (
    <article className="yazi">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], ["Rehber", "/rehber/"], ["TUS 2027 takvimi", YOL]])} />
      <JsonLd veri={ld} />
      <h1>TUS 2027 takvimi</h1>
      <p>Tarihler ÖSYM sınav takviminden alınmıştır. ÖSYM takvimi güncelleyebilir; başvurudan önce ÖSYM&apos;nin duyurularını kontrol edin.</p>
      <SiradakiAdim liste={liste} />
      {takvim.oturumlar.map((o) => (
        <section key={o.ad}>
          <h2>{o.ad}</h2>
          <table className="yuzey w-full text-sm">
            <caption className="sr-only">{o.ad} takvimi</caption>
            <thead><tr><th scope="col" className="etiket p-2 text-left">Adım</th><th scope="col" className="etiket p-2 text-left">Tarih</th></tr></thead>
            <tbody className="divide-y divide-cizgi border-t border-cizgi">
              {liste.filter((a) => a.oturumlar.includes(o.ad)).map((a) => (
                <tr key={a.tur}><th scope="row" className="p-2 text-left font-medium">{TUR_AD[a.tur]}</th><td className={`p-2 ${a.tur === "sinav" ? "font-semibold" : ""}`}>{aralikYaz(a)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <p className="mt-6">{takvim.not} Tercih dönemini ÖSYM her dönemin tercih kılavuzuyla duyurur; kuralları <Link prefetch={false} href="/rehber/tus-tercih-kurallari/">TUS tercih kuralları</Link> yazısında özetledik.</p>
      <h2>Kaynak</h2>
      <p><a href={takvim.kaynak.url} target="_blank" rel="noopener noreferrer">{takvim.kaynak.ad}</a>, {gunYaz(takvim.kaynak.okundu, false)} tarihinde kaydedilen sürüm. Saatler Türkiye saatidir.</p>
    </article>
  );
}
