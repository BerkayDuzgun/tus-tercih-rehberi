import { JsonLd } from "@/components/JsonLd";
import { tarih } from "@/lib/bicim";
import { kirinti, pageMeta } from "@/lib/site";
import { veri } from "@/lib/veri";

const YOL = "/rehber/tus-2027-takvimi/";
export const metadata = pageMeta("TUS 2027 takvimi: başvuru, sınav, sonuç – Uzmanlık Yolu",
  "2027-TUS 1. ve 2. Dönem başvuru, geç başvuru, sınav ve sonuç tarihleri; ÖSYM sınav takviminden.", YOL);

const saat = (s: string) => s.length > 10 ? ` saat ${s.slice(11, 16)}` : "";

export default function Sayfa() {
  const { takvim } = veri();
  return (
    <article className="yazi">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], ["Rehber", "/rehber/"], ["TUS 2027 takvimi", YOL]])} />
      <h1>TUS 2027 takvimi</h1>
      <p>Tarihler ÖSYM sınav takviminden alınmıştır. ÖSYM takvimi güncelleyebilir; başvurudan önce ÖSYM&apos;nin duyurularını kontrol edin.</p>
      {takvim.donemler.map((d) => (
        <section key={d.ad}>
          <h2>{d.ad}</h2>
          <dl className="yuzey grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-4">
            <dt className="etiket self-center">Başvuru</dt><dd>{tarih(d.basvuru[0])} – {tarih(d.basvuru[1])}</dd>
            <dt className="etiket self-center">Geç başvuru</dt><dd>{tarih(d.gecBasvuru[0])}{saat(d.gecBasvuru[0])} – {saat(d.gecBasvuru[1]).trim()}</dd>
            <dt className="etiket self-center">Sınav</dt><dd><strong>{tarih(d.sinav)}</strong></dd>
            <dt className="etiket self-center">Sonuç</dt><dd>{tarih(d.sonuc)}</dd>
          </dl>
        </section>
      ))}
      <p className="mt-6">{takvim.not}</p>
      <h2>Kaynak</h2>
      <p>{takvim.kaynak}.</p>
    </article>
  );
}
