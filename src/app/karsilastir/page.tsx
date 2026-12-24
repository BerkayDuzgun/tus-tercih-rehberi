import { Karsilastirma } from "@/components/Karsilastirma";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("TUS programlarını karşılaştır – Uzmanlık Yolu",
  "Tercih taslağınızdaki en çok dört TUS programını kontenjan, yerleşen sayısı ve en küçük puanlarıyla yan yana karşılaştırın.", "/karsilastir/");

export default function Sayfa() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <h1 className="text-3xl font-extrabold text-petrol md:text-4xl">Programları karşılaştır</h1>
      <p className="mt-3 max-w-3xl">Değerler 2026-TUS 2. Dönem kontenjan tablosu ile 2026/1 ve 2026/2 en küçük ve en büyük puan tablolarındandır.</p>
      <div className="mt-6"><Karsilastirma /></div>
    </div>
  );
}
