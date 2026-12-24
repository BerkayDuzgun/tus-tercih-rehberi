import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { kirinti, pageMeta } from "@/lib/site";
import { veri } from "@/lib/veri";

const YOL = "/rehber/tus-puani-nasil-hesaplanir/";
export const metadata = pageMeta("TUS puanı nasıl hesaplanır? – Uzmanlık Yolu",
  "TUS K, T ve A puanlarının ağırlıkları, 85 üzerinden dönüşüm formülü ve doğru-yanlış sayısından neden kesin puan hesaplanamadığı; ÖSYM kılavuzundan.", YOL);

const v = (x: number | null) => (x === null ? "–" : x.toLocaleString("tr-TR"));

export default function Sayfa() {
  const { puan: p, kaynak } = veri();
  const a = p.agirliklar;
  return (
    <article className="yazi">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], ["Rehber", "/rehber/"], ["TUS puanı nasıl hesaplanır?", YOL]])} />
      <h1>TUS puanı nasıl hesaplanır?</h1>
      <p>Bu sayfa 2026-TUS 1. ve 2. Dönem Başvuru Kılavuzlarının 4.2 ve 5.5 maddelerine dayanır; iki kılavuzda da metin aynıdır. Kesin bilgi için her zaman ilgili dönemin kılavuzunu esas alın.</p>

      <h2>1. Ham puan</h2>
      <p>Mesleki Bilgi Sınavında iki test vardır: Temel Tıp Bilimleri Testi (TTBT) ve Klinik Tıp Bilimleri Testi (KTBT). Her test için ham puan, <strong>doğru sayısından yanlış sayısının dörtte biri çıkarılarak</strong> bulunur.</p>

      <h2>2. Standart puan</h2>
      <p>Her testin ham puanı, ayrı ayrı, <strong>ortalaması 50, standart sapması 10</strong> olan standart puana dönüştürülür.</p>

      <h2>3. Ağırlıklı puan</h2>
      <div className="yuzey my-3 overflow-hidden">
        <table className="tablo">
          <caption className="sr-only">Ağırlık katsayıları</caption>
          <thead><tr><th scope="col">Puan</th><th scope="col" className="sayi">TTBT standart puanı</th><th scope="col" className="sayi">KTBT standart puanı</th></tr></thead>
          <tbody>
            <tr><th scope="row" className="text-left">K (tıp fakültesi mezunu)</th><td className="sayi">{v(a.tipFakultesi.K.TTBT)}</td><td className="sayi">{v(a.tipFakultesi.K.KTBT)}</td></tr>
            <tr><th scope="row" className="text-left">T (tıp fakültesi mezunu)</th><td className="sayi">{v(a.tipFakultesi.T.TTBT)}</td><td className="sayi">{v(a.tipFakultesi.T.KTBT)}</td></tr>
            <tr><th scope="row" className="text-left">A (talep eden adaylar)</th><td className="sayi">{v(a.tipFakultesi.A.TTBT)}</td><td className="sayi">{v(a.tipFakultesi.A.KTBT)}</td></tr>
            <tr><th scope="row" className="text-left">T (tıp dışı meslek mensubu)</th><td className="sayi">{v(a.tipDisi.T.TTBT)}</td><td className="sayi">{v(a.tipDisi.T.KTBT)}</td></tr>
          </tbody>
        </table>
      </div>
      <p>{p.aNotu}.</p>

      <h2>4. 85 üzerinden sınav puanı</h2>
      <p>Ağırlıklı puanlar şu formülle en yükseği 85 olan K, T ve A puanlarına dönüştürülür:</p>
      <p className="yuzey my-3 p-4 text-center font-mono text-sm md:text-base">Sınav Puanı = 55 + 30 × [7 × (AP − X) − S] ÷ [7 × (EBAP − X) − S]</p>
      <ul>
        {Object.entries(p.donusum.degiskenler).map(([k, a]) => <li key={k}><strong className="font-mono">{k}</strong>: {a}</li>)}
      </ul>
      <p>Kılavuzda formülün çözümlü bir örneği yok. Formülün iki uç noktası doğrudan formülden çıkar:</p>
      <ul>
        <li><strong className="font-mono">AP = EBAP</strong>: pay paydaya eşit olur, oran 1&apos;dir; sınav puanı 55 + 30 × 1 = <strong>85</strong>. En yüksek puan bu yüzden 85&apos;tir.</li>
        <li><strong className="font-mono">AP = X + S ÷ 7</strong>: pay, yani 7 × (AP − X) − S, sıfır olur; sınav puanı 55 + 30 × 0 = <strong>55</strong>. Ağırlıklı puanı bunun altında kalan adayın sınav puanı 55&apos;in altına düşer.</li>
      </ul>
      <p>Bu iki nokta arasında puan doğrusal artar. Formül kılavuzda görsel olarak yer aldığından sayfa görüntüsünden aktarılmıştır.</p>

      <h2>5. Yerleştirme barajı</h2>
      <p>Programlara, ilgili puanı <strong>{p.baraj} veya daha yüksek</strong> olanlar arasından seçme yapılır; puanı {p.baraj}&apos;ten düşük olanlar o puan türüyle öğrenci alan programların yerleştirmesine katılmaz (md. 5.5). Hangi dalın hangi puanla seçtiği kontenjan tablosunda yazılıdır; programın sayfasında “Puan türü” satırında görebilirsiniz.</p>

      <h2>Neden doğru-yanlış sayısından puan hesaplamıyoruz?</h2>
      <p>{p.yayimlanmayanlar} Ortalama ve standart sapmayı tahmin ederek hesaplanan bir puan sizi yanıltabilir. Bu yüzden <Link prefetch={false} href="/">arama ekranında</Link> ÖSYM sonuç belgenizdeki K veya T puanını girmenizi istiyoruz; geçen dönemin en küçük puanıyla farkı 1 puandan azsa sonuç “sınırda, kesin değil” diye gösterilir.</p>

      <AdSlot yer="icerik" />
      <h2>Kaynak</h2>
      <p>{p.kaynak}. Dönemlerin en küçük ve en büyük puanları: <a href={kaynak.sonuc["2026/2"].url} rel="noopener">2026-TUS 2. Dönem puan tablosu (ÖSYM)</a>.</p>
    </article>
  );
}
