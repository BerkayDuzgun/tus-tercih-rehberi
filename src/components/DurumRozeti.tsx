import { SINIR, type Durum } from "@/lib/arama";

const SAYI = SINIR.toLocaleString("tr-TR");
const ROZET: Record<Exclude<Durum, null>, [string, string]> = {
  uzerinde: ["Puanınız geçen dönemin en küçük puanının üzerinde", "bg-basari-zemin text-basari"],
  sinirda: [`Sınırda (±${SAYI} puan): kesin değil`, "bg-mercan-zemin text-mercan-koyu"],
  altinda: ["Puanınız geçen dönemin en küçük puanının altında", "bg-kart-2 text-soluk"],
  bos: ["Geçen dönem bu programa yerleşen olmadı", "bg-kart-2 text-soluk"],
};

/** Girilen K/T puanının programın 2026/2 en küçük puanıyla karşılaştırması (arama, taslak, program sayfası aynı) */
export function DurumRozeti({ durum, className = "" }: { durum: Durum; className?: string }) {
  if (!durum) return null;
  return <p className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${ROZET[durum][1]} ${className}`}>{ROZET[durum][0]}</p>;
}

/** Rozetlerin yanında gösterilen uyarı: geçen dönem puanı gelecek dönemi kesinleştirmez */
export const KESIN_DEGIL = "Karşılaştırma 2026-TUS 2. Dönem en küçük puanıyla yapılır; yeni dönemde kontenjan, aday sayısı ve tercihler değişir. Sonuç kesin değildir.";
