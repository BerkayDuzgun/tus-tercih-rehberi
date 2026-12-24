import { bosOrani, kurumKisa, type DonemOzeti, type Uc } from "@/lib/model";
import { donemAdi, puan, sayi } from "@/lib/bicim";

const yuzde = (x: number | null) => (x === null ? "—" : `%${x.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`);
const aralik = (a: number | null, b: number | null) => (a === null || b === null ? "—" : a === b ? puan(a) : `${puan(a)} – ${puan(b)}`);

/** Dönem dönem toplamlar: her dönemin kendi satırlarından (eşleştirme gerekmez) */
export function DonemOzetTablosu({ ozetler, aciklama }: { ozetler: DonemOzeti[]; aciklama: string }) {
  return (
    <div className="yuzey overflow-hidden">
      <table className="yigin">
        <caption className="sr-only">{aciklama}</caption>
        <thead><tr><th scope="col">Dönem</th><th scope="col" className="sayi">Program</th><th scope="col" className="sayi">Kontenjan</th><th scope="col" className="sayi">Yerleşen</th><th scope="col" className="sayi">Boş (oranı)</th><th scope="col" className="sayi">Taban aralığı</th><th scope="col" className="sayi">Ortanca taban</th></tr></thead>
        <tbody>
          {ozetler.map((o) => (
            <tr key={o.donem}>
              <th scope="row">{donemAdi(o.donem)}</th>
              <td data-etiket="Program:" className="sayi">{sayi(o.program)}</td>
              <td data-etiket="Kontenjan:" className="sayi">{sayi(o.kontenjan)}</td>
              <td data-etiket="Yerleşen:" className="sayi">{sayi(o.yerlesen)}</td>
              <td data-etiket="Boş (oranı):" className="sayi">{sayi(o.bos)} ({yuzde(bosOrani(o))})</td>
              <td data-etiket="Taban aralığı:" className="sayi !whitespace-normal">{aralik(o.enDusuk, o.tabanEnYuksek)}</td>
              <td data-etiket="Ortanca taban:" className="sayi">{puan(o.ortanca)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Sonuç belgesindeki "Kurum (İL)/DAL" adından kısa kurum + il */
const ucAdi = (ad: string) => kurumKisa(ad.slice(0, ad.lastIndexOf("/")));

/** Her dönemin en yüksek ve en düşük tabanlı programları; yorum yok, yalnız belgedeki ad ve puan */
export function UcTablosu({ uclar, aciklama }: { uclar: { donem: string; yuksek: Uc[]; dusuk: Uc[] }[]; aciklama: string }) {
  const liste = (xs: Uc[]) => xs.length ? xs.map((x) => <span key={x.ad} className="block">{ucAdi(x.ad)} <span className="font-mono">{puan(x.enKucuk)}</span></span>) : "—";
  return (
    <div className="yuzey overflow-hidden">
      <table className="yigin">
        <caption className="sr-only">{aciklama}</caption>
        <thead><tr><th scope="col">Dönem</th><th scope="col">En yüksek tabanlı 3 program</th><th scope="col">En düşük tabanlı 3 program</th></tr></thead>
        <tbody>
          {uclar.map((u) => (
            <tr key={u.donem}>
              <th scope="row">{donemAdi(u.donem)}</th>
              <td data-etiket="En yüksek taban:" className="bas">{liste(u.yuksek)}</td>
              <td data-etiket="En düşük taban:" className="bas">{liste(u.dusuk)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
