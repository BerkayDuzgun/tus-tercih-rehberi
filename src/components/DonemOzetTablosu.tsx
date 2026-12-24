import type { DonemOzeti } from "@/lib/model";
import { donemAdi, puan, sayi } from "@/lib/bicim";

/** Dönem dönem toplamlar: her dönemin kendi satırlarından (eşleştirme gerekmez) */
export function DonemOzetTablosu({ ozetler, aciklama }: { ozetler: DonemOzeti[]; aciklama: string }) {
  return (
    <div className="yuzey overflow-hidden">
      <table className="yigin">
        <caption className="sr-only">{aciklama}</caption>
        <thead><tr><th scope="col">Dönem</th><th scope="col" className="sayi">Program</th><th scope="col" className="sayi">Kontenjan</th><th scope="col" className="sayi">Yerleşen</th><th scope="col" className="sayi">Boş</th><th scope="col" className="sayi">En düşük taban</th><th scope="col" className="sayi">Ortanca taban</th></tr></thead>
        <tbody>
          {ozetler.map((o) => (
            <tr key={o.donem}>
              <th scope="row">{donemAdi(o.donem)}</th>
              <td data-etiket="Program:" className="sayi">{sayi(o.program)}</td>
              <td data-etiket="Kontenjan:" className="sayi">{sayi(o.kontenjan)}</td>
              <td data-etiket="Yerleşen:" className="sayi">{sayi(o.yerlesen)}</td>
              <td data-etiket="Boş:" className="sayi">{sayi(o.bos)}</td>
              <td data-etiket="En düşük taban:" className="sayi">{puan(o.enDusuk)}</td>
              <td data-etiket="Ortanca taban:" className="sayi">{puan(o.ortanca)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
