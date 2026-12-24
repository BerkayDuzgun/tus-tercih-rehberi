import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { dalAdi, donemAdi, sayi } from "@/lib/bicim";
import { DONEMLER, addanAlan, bosOrani, type SonucSatiri } from "@/lib/model";
import { kirinti, pageMeta } from "@/lib/site";
import { veri } from "@/lib/veri";

const YOL = "/rehber/tus-bos-kalan-kontenjanlar/";
export const metadata = pageMeta("TUS'ta boş kalan kontenjanlar – Uzmanlık Yolu",
  "TUS yerleştirmelerinde boş kalan kontenjanların dönemlere, kontenjan türüne, puan türüne ve dallara göre dağılımı; ÖSYM sonuç tablolarından.", YOL);

type Grup = { ad: string; kontenjan: number; bos: number; program: number; hicYerlesen: number };
function topla(ad: string, xs: SonucSatiri[]): Grup {
  return { ad, program: xs.length, kontenjan: xs.reduce((t, s) => t + s.kontenjan, 0), bos: xs.reduce((t, s) => t + s.bos, 0), hicYerlesen: xs.filter((s) => s.yerlesen === 0).length };
}
function grupla(xs: SonucSatiri[], k: (s: SonucSatiri) => string): Grup[] {
  const m = new Map<string, SonucSatiri[]>();
  for (const s of xs) m.set(k(s), [...(m.get(k(s)) ?? []), s]);
  return [...m].map(([a, ys]) => topla(a, ys)).sort((a, b) => b.bos - a.bos || a.ad.localeCompare(b.ad, "tr"));
}
const yuzde = (g: Grup) => { const x = bosOrani(g); return x === null ? "—" : `%${x.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`; };

function Tablo({ gruplar, ilk, aciklama }: { gruplar: Grup[]; ilk: string; aciklama: string }) {
  return (
    <div className="yuzey overflow-x-auto">
      <table className="tablo">
        <caption className="sr-only">{aciklama}</caption>
        <thead><tr><th scope="col">{ilk}</th><th scope="col" className="sayi">Program</th><th scope="col" className="sayi">Kontenjan</th><th scope="col" className="sayi">Boş</th><th scope="col" className="sayi">Boş oranı</th><th scope="col" className="sayi">Hiç yerleşen olmayan program</th></tr></thead>
        <tbody>
          {gruplar.map((g) => (
            <tr key={g.ad}><td>{g.ad}</td><td className="sayi">{sayi(g.program)}</td><td className="sayi">{sayi(g.kontenjan)}</td><td className="sayi">{sayi(g.bos)}</td><td className="sayi">{yuzde(g)}</td><td className="sayi">{sayi(g.hicYerlesen)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Sayfa() {
  const { ham, kaynak } = veri();
  const son = ham.sonuc["2026/2"];
  const kont = new Map(ham.kontenjan["2026/2"].map((k) => [k.kod, k]));
  const donemler = DONEMLER.map((d) => topla(donemAdi(d), ham.sonuc[d]));
  const tur = grupla(son, (s) => kont.get(s.kod)!.tur);
  const puanTuru = grupla(son, (s) => `${kont.get(s.kod)!.puanTuru} puanı`);
  const kTuru = grupla(son, (s) => s.kontenjanTuru);
  const dallar = grupla(son.filter((s) => s.kontenjanTuru === "Genel"), (s) => dalAdi(addanAlan(s.ad))).slice(0, 10);
  return (
    <article className="yazi">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], ["Rehber", "/rehber/"], ["Boş kalan kontenjanlar", YOL]])} />
      <h1>TUS&apos;ta boş kalan kontenjanlar</h1>
      <p>Bu sayfadaki bütün sayılar ÖSYM&apos;nin yerleştirme sonuçlarına ilişkin en küçük ve en büyük puan tablolarından toplanmıştır. “Boş”, tablodaki boş kalan kontenjan sütunudur. Tablolar <strong>boşluğun nedenini göstermez</strong>; bu yüzden aşağıda neden yorumu yapılmaz, yalnızca dağılım verilir.</p>

      <h2>Dönemlere göre</h2>
      <Tablo gruplar={donemler} ilk="Dönem" aciklama="Dönemlere göre boş kalan kontenjanlar" />
      <p className="mt-2 text-sm">Genel ve yabancı uyruklu kontenjanlar birlikte. Boş kalan kontenjanlar için ek yerleştirme yapılır; ek yerleştirmede sunulan kontenjan, kayıt yaptırmayan ya da ataması yapılamayan adayların kontenjanlarını da içerdiğinden bu sayılardan farklıdır (<Link prefetch={false} href="/rehber/tus-ek-yerlestirme/">TUS ek yerleştirme</Link>).</p>

      <h2>2026-TUS 2. Dönem: kontenjan türüne göre</h2>
      <Tablo gruplar={kTuru} ilk="Kontenjan türü" aciklama="2026/2 kontenjan türüne göre boş kalan kontenjanlar" />

      <h2>2026-TUS 2. Dönem: kurum türüne göre</h2>
      <p>Tür kısaltmaları kontenjan tablosundaki gibidir (EAH: Sağlık Bakanlığı, ÜNİ: yükseköğretim kurumu, YBU: yabancı uyruklular vb.; ayrıntı <Link prefetch={false} href="/rehber/tus-tercih-kurallari/">tercih kuralları</Link> yazısında).</p>
      <Tablo gruplar={tur} ilk="Tür" aciklama="2026/2 kurum türüne göre boş kalan kontenjanlar" />

      <AdSlot yer="icerik" />

      <h2>2026-TUS 2. Dönem: puan türüne göre</h2>
      <Tablo gruplar={puanTuru} ilk="Puan türü" aciklama="2026/2 puan türüne göre boş kalan kontenjanlar" />

      <h2>2026-TUS 2. Dönem: en çok boş kalan 10 dal (genel kontenjan)</h2>
      <Tablo gruplar={dallar} ilk="Uzmanlık dalı" aciklama="2026/2 en çok boş kontenjan kalan 10 dal" />
      <p className="mt-2 text-sm">Dalın bütün dönemleri ve programları için <Link prefetch={false} href="/dal/">uzmanlık dalları</Link> sayfasına bakabilirsiniz.</p>

      <h2>Kaynak</h2>
      <p>Yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar (ÖSYM): {DONEMLER.map((d, i) => <span key={d}>{i > 0 && ", "}<a href={kaynak.sonuc[d].url} rel="noopener">{d}</a></span>)}; tür ve puan türü: <a href={kaynak.kontenjan.url} rel="noopener">2026-TUS 2. Dönem kontenjan tablosu</a>.</p>
    </article>
  );
}
