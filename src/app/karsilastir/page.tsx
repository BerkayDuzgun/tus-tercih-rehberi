import type { Metadata } from "next";
import { Karsilastirma } from "@/components/Karsilastirma";
import { pageMeta } from "@/lib/site";
import { JsGerekir } from "@/components/JsGerekir";

export const metadata: Metadata = {
  ...pageMeta("TUS programlarını karşılaştır – Uzmanlık Yolu",
  "Tercih taslağınızdaki en çok dört TUS programını kontenjan, yerleşen sayısı ve en küçük puanlarıyla yan yana karşılaştırın.", "/karsilastir/"),
  robots: { index: false, follow: true },
};

export default function Sayfa() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <h1 className="text-3xl font-extrabold text-petrol md:text-4xl">Programları karşılaştır</h1>
      <p className="mt-3 max-w-3xl">Değerler 2026-TUS 2. Dönem kontenjan tablosu ile 2026/1 ve 2026/2 en küçük ve en büyük puan tablolarındandır.</p>
      {/* Yükleme ve sonuç durumları aynı en az yükseklikte: alt bilgi görünür alanda zıplamaz (CLS) */}
      <JsGerekir arac="Karşılaştırma" className="mt-6" />
      <div className="js-bos mt-6 min-h-[100svh]"><Karsilastirma /></div>
    </div>
  );
}
