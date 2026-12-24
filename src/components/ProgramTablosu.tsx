import type React from "react";
import { kurumKisa, type Program } from "@/lib/model";
import { programYolu } from "@/lib/indeks";
import { dalAdi, ilAdi, puan, sayi } from "@/lib/bicim";

const kac = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Sunucuda çizilen program tablosu (dal, il, kurum sayfaları). baslik: satırın ana adı dal mı kurum mu.
 * Puanlar: 2026/2 yerleştirmesinin en küçük ve en büyük puanı, 2026/1 en küçük puanı; "—" belgede değer yok demektir.
 *
 * Gövde tek bir HTML dizgisi olarak basılır: büyük dallarda (150'yi aşkın satır) her satır hem HTML'de hem
 * React yükünde yer aldığından, sınıfsız yalın satırlar sayfayı 150 KB sınırının altında tutar.
 * HTML'de isteğe bağlı olan </td> ve </tr> kapanışları yazılmaz (tarayıcı ayrıştırıcısı kapatır); React yükünde her
 * "<" altı bayta kaçışlandığından bu, büyük dallarda ~20 KB kazandırır.
 * Kurum adlarından "T.C. Sağlık Bakanlığı" öneki atılır (tür sütunundaki EAH bunu zaten söyler; tablo notu açıklar).
 * Biçim ve dar ekrandaki hücre etiketleri globals.css içindeki .pt kurallarından gelir (sütun sırasına bağlı).
 */
export function ProgramTablosu({ programlar, baslik, ilGoster = true, aciklama }: {
  programlar: Program[]; baslik: "dal" | "kurum"; ilGoster?: boolean; aciklama: string;
}) {
  const govde = programlar.map((p) => {
    const g = p.gecmis[0]!, o = p.gecmis[1]!;
    const not = [p.ybu && "Yabancı uyruklu", p.puanTuru === "T" && "T puanı"].filter(Boolean).join(" · ");
    return `<tr><td><a href="${kac(programYolu(p.slug))}">${kac(baslik === "dal" ? dalAdi(p.alan) : kurumKisa(p.kurum))}</a>${not ? `<small>${not}</small>` : ""}`
      + (ilGoster ? `<td>${kac(ilAdi(p.il))}` : "")
      + `<td>${kac(p.tur)}<td>${sayi(p.kontenjan)}<td>${g.eslesti ? puan(g.enKucuk) : "—"}<td>${g.eslesti ? puan(g.enBuyuk) : "—"}`
      + `<td>${o.eslesti ? puan(o.enKucuk) : "<small>eşleşmedi</small>"}`;
  }).join("");
  // .cv: ekran dışındaki büyük tablonun stil ve yerleşim hesabı kaydırılana dek ertelenir (content-visibility)
  return (
    <div className="cv" style={{ "--satir": programlar.length } as React.CSSProperties}>
    <table className={`yigin pt ${ilGoster ? "pt-il" : ""}`}>
      <caption className="sr-only">{aciklama}</caption>
      <thead>
        <tr>
          <th scope="col">{baslik === "dal" ? "Uzmanlık dalı" : "Kurum"}</th>
          {ilGoster && <th scope="col">İl</th>}
          <th scope="col">Tür</th>
          <th scope="col" className="sayi">Kontenjan</th>
          <th scope="col" className="sayi">2026/2 en küçük</th>
          <th scope="col" className="sayi">2026/2 en büyük</th>
          <th scope="col" className="sayi">2026/1 en küçük</th>
        </tr>
      </thead>
      <tbody dangerouslySetInnerHTML={{ __html: govde }} />
    </table>
    </div>
  );
}
