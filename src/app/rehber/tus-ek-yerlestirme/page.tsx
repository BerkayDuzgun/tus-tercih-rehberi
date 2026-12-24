import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { sayi } from "@/lib/bicim";
import { EK_DONEMLER, type SonucSatiri } from "@/lib/model";
import { kirinti, pageMeta } from "@/lib/site";
import { belgeAdresi, veri } from "@/lib/veri";

const YOL = "/rehber/tus-ek-yerlestirme/";
export const metadata = pageMeta("TUS ek yerleştirme nasıl işler? – Uzmanlık Yolu",
  "TUS ek yerleştirmeye katılma koşulları, ek tercih kuralları, ücret ve kayıt; 2026 ek yerleştirme sayıları. ÖSYM kılavuzlarına göre.", YOL);

const toplam = (xs: SonucSatiri[], a: "kontenjan" | "yerlesen" | "bos") => xs.reduce((t, s) => t + s[a], 0);

export default function Sayfa() {
  const { ham, kaynak } = veri();
  const satirlar = EK_DONEMLER.map((d) => {
    const ek = ham.ek[d], ana = ham.sonuc[d.replace(" ek", "") as "2026/1" | "2026/2"];
    return { d, program: ek.length, kontenjan: toplam(ek, "kontenjan"), yerlesen: toplam(ek, "yerlesen"), bos: toplam(ek, "bos"), anaBos: toplam(ana, "bos"), anaProgram: ana.length };
  }).reverse();
  return (
    <article className="yazi">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], ["Rehber", "/rehber/"], ["TUS ek yerleştirme", YOL]])} />
      <h1>TUS ek yerleştirme</h1>
      <p>Bu yazı 2026-TUS 2. Dönem Başvuru Kılavuzunun 7. bölümüne (“Ek Yerleştirme”), tercih kılavuzlarındaki “Ek Yerleştirmeye İlişkin Bilgi” kutusuna ve 2026-TUS 1. Dönem Ek Tercih Kılavuzuna dayanır. Yeni dönemde kuralları o dönemin kılavuzundan doğrulayın.</p>

      <h2>Ek yerleştirme neden yapılır?</h2>
      <p>Ana yerleştirmeden sonra boş kalan kontenjanlara ÖSYM tarafından merkezi olarak ek yerleştirme yapılır. Kılavuz kontenjanların boş kalma nedenlerini üç başlıkta sayar: adayların programı tercih etmemesi, yerleştirilen adayların durumlarının atanmaya uygun olmaması ve yerleştirilen adayların süresi içinde başvurmaması (başvuru kılavuzu böl. 7). Bu yüzden ek kontenjan, ana sonuç tablosundaki “boş” sayısından fazla olabilir.</p>

      <h2>Kimler katılabilir?</h2>
      <p>Başvuru kılavuzunun 7. bölümüne göre aşağıdaki koşulların <strong>tümü</strong> aranır:</p>
      <ol>
        <li>İlgili TUS dönemine girmiş olmak,</li>
        <li>O dönemin sonucuyla <strong>hiçbir programa yerleşmemiş</strong> olmak,</li>
        <li>Yerleştirmede esas alınacak mesleki bilgi sınavı puanı 45 ve üzerinde olmak.</li>
      </ol>
      <p>Ana yerleştirmede bir programa yerleşmiş adaylar ek yerleştirmeye katılamaz. Yabancı dil yeterliliği ek yerleştirmede de aranır; sağlanmazsa yerleştirme yapılsa bile atama yapılmaz (md. 5.3).</p>

      <h2>Ek tercih nasıl yapılır?</h2>
      <ul>
        <li>Ek tercih ve yerleştirmede o dönemin başvuru kılavuzundaki ilke ve kurallar uygulanır (ek tercih kılavuzu, s. 1). Ek kılavuzda ayrı bir tercih sayısı verilmez; tercih sayısı ve sıralama kuralları ana yerleştirmedeki gibidir: en fazla 30 tercih (md. 5.7), puan eşitliğinde dalı daha üst tercihinde gösterene öncelik (md. 5.8).</li>
        <li>Yalnızca ek kontenjan tablosunda yer alan programlar tercih edilebilir. Ek tabloda her programın ek kontenjanı ve özel koşul numaraları yeniden yayımlanır; özel koşul metinleri ek tercih kılavuzunda yer alır.</li>
        <li>Tercihler süre içinde değiştirilebilir ya da tümüyle iptal edilip yeniden yapılabilir; süre bittikten sonra değişiklik yapılamaz (ek tercih kılavuzu, s. 1).</li>
        <li>Ek yerleştirme ücreti (2026 dönemlerinde 170 TL) ÖSYM&apos;nin internet sayfasındaki “Ödemeler” alanından kredi kartı ya da banka kartıyla, tercih süresince ve sürenin bitiminden sonraki ilk gün saat 23.59&apos;a kadar yatırılır. Ücreti yatırılmayan tercihler yerleştirmeye alınmaz; yatırılan ücret iade edilmez. Şehit eşi ve çocukları, gazi, gazi eşi ve çocuklarından ücret alınmaz (tercih kılavuzu bilgi kutusu; başvuru kılavuzu böl. 7).</li>
        <li>Ek yerleştirme sonuçları ÖSYM&apos;nin internet sayfasında yayımlanır; ilan tarihinden bir iş günü sonra başlayarak 10 iş günü içinde kurumda kayıt yaptırılması zorunludur. Ayrıca sonuç belgesi gönderilmez (böl. 7).</li>
      </ul>

      <h2>Ek puanlar neden ana tabanla karşılaştırılmaz?</h2>
      <p>Ek yerleştirme ayrı bir aday havuzuyla (yalnızca ana yerleştirmede yerleşemeyenler) ve yalnızca boş kalan kontenjanlarla yapılır. Bu yüzden bir programın ek yerleştirmedeki en küçük puanı, aynı programın ana yerleştirme en küçük puanından çok farklı olabilir. Program sayfalarında ek satırı, ana dönem satırının altında “Ek yerleştirme” etiketiyle ayrı gösterilir; aramadaki ve taslaktaki puan karşılaştırmaları yalnızca ana yerleştirme puanını kullanır.</p>

      <AdSlot yer="icerik" />

      <h2>2026 ek yerleştirmelerinin sayıları</h2>
      <p>ÖSYM&apos;nin ek yerleştirme en küçük ve en büyük puan tablolarından toplanmıştır (genel ve yabancı uyruklu kontenjanlar birlikte).</p>
      <div className="yuzey overflow-x-auto">
        <table className="tablo">
          <caption className="sr-only">2026 ek yerleştirme toplamları</caption>
          <thead><tr><th scope="col">Dönem</th><th scope="col" className="sayi">Program</th><th scope="col" className="sayi">Ek kontenjan</th><th scope="col" className="sayi">Yerleşen</th><th scope="col" className="sayi">Boş kalan</th><th scope="col" className="sayi">Ana yerleştirmede boş</th></tr></thead>
          <tbody>
            {satirlar.map((s) => (
              <tr key={s.d}><th scope="row" className="!bg-transparent !text-metin !text-sm">{s.d}</th><td className="sayi">{sayi(s.program)}</td><td className="sayi">{sayi(s.kontenjan)}</td><td className="sayi">{sayi(s.yerlesen)}</td><td className="sayi">{sayi(s.bos)}</td><td className="sayi">{sayi(s.anaBos)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm">Ek tablolardaki program kodları aynı dönemin ana tablolarındaki kodlarla birebir aynıdır; program sayfalarındaki ek satırları bu kodla bağlanmıştır. 2026/2 ek yerleştirmesinin kontenjan tablosu ve ek tercih kılavuzu ÖSYM&apos;de yayımlanmadığından bu dönem için yalnızca sonuç tablosu kullanılmıştır.</p>
      <p><Link prefetch={false} href="/rehber/tus-tercih-kurallari/">TUS tercih kuralları</Link> · <Link prefetch={false} href="/rehber/tus-bos-kalan-kontenjanlar/">Boş kalan kontenjanlar</Link></p>

      <h2>Kaynak</h2>
      <p>
        <a href={belgeAdresi("tus2026_2_basvuru_kilavuzu.pdf")} rel="noopener">2026-TUS 2. Dönem Başvuru Kılavuzu</a> (md. 5.3, 5.7, 5.8; böl. 7);{" "}
        <a href={kaynak.ozel.url} rel="noopener">2026-TUS 2. Dönem tercih kılavuzu</a> (“Ek Yerleştirmeye İlişkin Bilgi”);{" "}
        <a href={kaynak.ekKilavuz.url} rel="noopener">2026-TUS 1. Dönem Ek Tercih Kılavuzu</a>;{" "}
        <a href={kaynak.ekKontenjan.url} rel="noopener">2026-TUS 1. Dönem ek kontenjan tablosu</a>;{" "}
        ek yerleştirme en küçük ve en büyük puanları: <a href={kaynak.ek["2026/1 ek"].url} rel="noopener">2026/1</a>, <a href={kaynak.ek["2026/2 ek"].url} rel="noopener">2026/2</a> (ÖSYM).
      </p>
    </article>
  );
}
