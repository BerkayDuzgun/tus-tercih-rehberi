import { veri } from "@/lib/veri";
import { donemAdi, yayimTarihi } from "@/lib/bicim";
import { DONEMLER, EK_DONEMLER } from "@/lib/model";

/** Sayfanın dayandığı resmî belgeler; sayfa numarası verilirse belgedeki yeri gösterilir */
export function Kaynaklar({ sayfa, ek = false }: { sayfa?: { kontenjan?: number; sonuc?: number }; ek?: boolean }) {
  const { kaynak } = veri();
  const bag = "inline-flex min-h-11 items-center font-semibold text-petrol underline decoration-mercan/60 underline-offset-4";
  return (
    <section className="mt-10 border-t border-cizgi pt-4 text-sm text-soluk" aria-labelledby="kaynak-baslik">
      <h2 id="kaynak-baslik" className="font-bold text-metin">Kaynak</h2>
      <ul className="mt-2 grid gap-1">
        <li><a href={kaynak.kontenjan.url} className={bag} rel="noopener">2026-TUS 2. Dönem uzmanlık öğrencisi kontenjanları</a>{sayfa?.kontenjan && `, s. ${sayfa.kontenjan}`} (ÖSYM; yayım tarihi: {yayimTarihi(kaynak.kontenjan.url)})</li>
        <li><a href={kaynak.ozel.url} className={bag} rel="noopener">2026-TUS 2. Dönem tercih kılavuzu</a> (ÖSYM; yayım tarihi: {yayimTarihi(kaynak.ozel.url)})</li>
        {DONEMLER.map((d, i) => (
          <li key={d}><a href={kaynak.sonuc[d].url} className={bag} rel="noopener">{donemAdi(d)} en küçük ve en büyük puanlar</a>{i === 0 && sayfa?.sonuc && `, s. ${sayfa.sonuc}`} (ÖSYM; yayım tarihi: {yayimTarihi(kaynak.sonuc[d].url)})</li>
        ))}
        {ek && EK_DONEMLER.map((d) => (
          <li key={d}><a href={kaynak.ek[d].url} className={bag} rel="noopener">{d.replace(" ek", "")} ek yerleştirme en küçük ve en büyük puanlar</a> (ÖSYM; yayım tarihi: {yayimTarihi(kaynak.ek[d].url)}; ek satırı olan programlar için)</li>
        ))}
      </ul>
      <p className="mt-2">Yayım tarihi ÖSYM belge adresindeki tarihtir; adreste yalnız ay varsa ay yazılır. Belgeler 24.12.2026&apos;da okundu ve iki bağımsız yöntemle satır satır doğrulandı. Uzmanlık Yolu ÖSYM ile bağlantılı değildir; kesin bilgi için ÖSYM belgelerini esas alın.</p>
    </section>
  );
}
