import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Uzmanlık Yolu – TUS kadro, kontenjan ve puan rehberi",
  "TUS tercih kılavuzundaki kadro ve kontenjan tablolarını ve yerleştirme puanlarını tek ekranda süzmeniz için hazırlanan bağımsız rehber.", "/");

/**
 * Faz 0 ana sayfası: veri doğrulanana kadar araç ve sayı göstermez (Yenileme 17: uydurma veri yok).
 * Faz 2'de yerini arama ve süzgeç ekranı alır.
 */
const PLAN = [
  ["Kadro ve kontenjan arama", "Tercih kılavuzundaki programları uzmanlık dalı, kurum, il ve kadro türüne göre süzme."],
  ["Geçmiş yerleştirme puanları", "ÖSYM'nin yayımladığı en küçük ve en büyük puanları aynı programın satırında görme."],
  ["Tercih taslağı", "Seçtiğiniz programları sıralayıp yazdırma ve bağlantıyla paylaşma; bilgiler yalnızca cihazınızda kalır."],
] as const;

export default function Sayfa() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      <p className="font-mono text-[11px] font-semibold tracking-[0.04em] text-mercan uppercase sm:text-xs sm:tracking-[0.1em]">TUS · Tıpta Uzmanlık Eğitimi Giriş Sınavı</p>
      <h1 className="mt-2 max-w-3xl text-3xl leading-tight font-extrabold text-petrol md:text-5xl">TUS kadro, kontenjan ve puan rehberi</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed md:text-lg">Uzmanlık Yolu, ÖSYM&apos;nin TUS tercih kılavuzundaki kadro ve kontenjan tablolarını ve yerleştirme puanlarını tek ekranda, süzülebilir biçimde sunmak için hazırlanıyor.</p>

      <div className="not mt-6 max-w-2xl" role="status">
        <strong>Veriler hazırlanıyor.</strong> Tablolar resmî ÖSYM belgelerinden aktarılıp satır satır doğrulandıktan sonra yayımlanacak. O zamana kadar bu sitede kadro, kontenjan veya puan bilgisi gösterilmez.
      </div>

      <h2 className="mt-10 text-lg font-bold">Hazırlanan araçlar</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-3">
        {PLAN.map(([baslik, metin]) => (
          <li key={baslik} className="yuzey border-t-4 border-t-petrol p-4">
            <h3 className="font-bold text-metin">{baslik}</h3>
            <p className="mt-1 text-sm text-soluk">{metin}</p>
          </li>))}
      </ul>

      <p className="mt-8 text-sm text-soluk">Sitenin nasıl çalışacağını ve verilerin nereden geleceğini <Link href="/hakkinda/" className="font-semibold text-petrol underline underline-offset-4">hakkında sayfasında</Link> okuyabilirsiniz.</p>
      <AdSlot yer="icerik" />
    </div>
  );
}
