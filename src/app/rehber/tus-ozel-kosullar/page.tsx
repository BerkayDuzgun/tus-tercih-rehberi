import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { sayi } from "@/lib/bicim";
import { kurumKisa, slugla } from "@/lib/model";
import { kirinti, pageMeta } from "@/lib/site";
import { veri } from "@/lib/veri";

const YOL = "/rehber/tus-ozel-kosullar/";
export const metadata = pageMeta("TUS özel koşulları: Bk. numaraları – Uzmanlık Yolu",
  "TUS kontenjan tablosundaki “Bk.” özel koşul numaraları ne anlama gelir, hangi kurumlarda geçer? 2026-TUS 2. Dönem tercih kılavuzundan, aynen.", YOL);

const KURUM_SINIRI = 12;

export default function Sayfa() {
  const { ham, ozel, kaynak } = veri();
  const satirlar = ham.kontenjan["2026/2"];
  const maddeler = Object.entries(ozel).map(([n, metin]) => {
    const ps = satirlar.filter((k) => k.ozel.includes(Number(n)));
    const kurumlar = [...new Set(ps.map((k) => kurumKisa(k.kurum)))].sort((a, b) => a.localeCompare(b, "tr"));
    return { n, metin, program: ps.length, kurumlar };
  });
  const kosullu = satirlar.filter((k) => k.ozel.length > 0).length;
  return (
    <article className="yazi">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], ["Rehber", "/rehber/"], ["Özel koşullar", YOL]])} />
      <h1>TUS özel koşulları ve Bk. numaraları</h1>
      <p>Kontenjan tablosunun son sütununda “Özel Koşullar ve Açıklamalar” için numaralar yer alır. Her numara, tercih kılavuzundaki “Bk. N” başlıklı açıklamaya karşılık gelir. 2026-TUS 2. Dönem kontenjan tablosundaki {sayi(satirlar.length)} programın {sayi(kosullu)} tanesinde en az bir numara vardır.</p>

      <h2>Neden önemli?</h2>
      <p>Başvuru kılavuzuna göre özel koşullar, programda eğitim yapabilmek için kurumların belirlediği, yazılı sınavla ölçülemeyen niteliklerdir. Bir programın istediği nitelikleri taşımadan o programı tercih edip yerleşen adaylar programca kabul edilmez ve yerleştirmeden doğan bütün haklarını yitirir (md. 5.7). Bazı numaralar koşul değil bilgilendirmedir (ör. eğitimin yapılacağı yer); hangisi olduğu metinden anlaşılır.</p>
      <p>Bazı kontenjanları yalnızca belirli adaylar tercih edebilir: İçişleri Bakanlığı ve Milli Savunma Bakanlığı nam ve hesabına açılan kontenjanları yalnızca kimlik bilgileri bu bakanlıklarca ÖSYM&apos;ye iletilen askeri personel (md. 5.10), MAP kontenjanlarını yalnızca kimlik bilgileri MSB&apos;ce bildirilen Misafir Askeri Personel (md. 5.11), KKTC kontenjanlarını yalnızca KKTC uyruklu doktorlar, YBU kontenjanlarını yalnızca yabancı uyruklu adaylar (md. 5.7) tercih edebilir.</p>

      <AdSlot yer="icerik" />

      <h2>2026-TUS 2. Dönem Bk. maddeleri</h2>
      <p>Metinler tercih kılavuzundan aynen alınmıştır. Program sayıları kontenjan tablosundan sayılmıştır.</p>
      {maddeler.map((m) => (
        <section key={m.n} className="yuzey mb-3 border-l-4 border-l-mercan p-4">
          <h3 className="font-bold"><span className="font-mono">Bk. {m.n}</span> <span className="font-normal text-soluk">· {sayi(m.program)} program, {sayi(m.kurumlar.length)} kurum</span></h3>
          <p className="mt-2 text-sm">{m.metin}</p>
          {m.kurumlar.length > 0 && m.kurumlar.length <= KURUM_SINIRI && (
            <p className="mt-2 mb-0 text-sm">Geçtiği kurumlar: {m.kurumlar.map((k, i) => <span key={k}>{i > 0 && ", "}<Link prefetch={false} href={`/kurum/${slugla(k)}/`}>{k}</Link></span>)}</p>
          )}
        </section>
      ))}
      <p>Bir programın hangi numaraları taşıdığı, program sayfasında metinleriyle birlikte gösterilir. Ek yerleştirmede numaralar ek kontenjan tablosunda, metinler ek tercih kılavuzunda yeniden yayımlanır (<Link prefetch={false} href="/rehber/tus-ek-yerlestirme/">TUS ek yerleştirme</Link>).</p>

      <h2>Kaynak</h2>
      <p>2026-TUS 2. Dönem Başvuru Kılavuzu, md. 5.7, 5.10, 5.11; <a href={kaynak.ozel.url} rel="noopener">2026-TUS 2. Dönem tercih kılavuzu</a>, “Özel Koşul ve Açıklamalar”; <a href={kaynak.kontenjan.url} rel="noopener">2026-TUS 2. Dönem kontenjan tablosu</a> (ÖSYM).</p>
    </article>
  );
}
