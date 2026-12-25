import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { Kaynaklar } from "@/components/Kaynaklar";
import { ProgramAyrinti } from "@/components/ProgramAyrinti";
import { pageMeta } from "@/lib/site";
import { kurumlar, veri } from "@/lib/veri";
import { JsGerekir } from "@/components/JsGerekir";

/**
 * Tek şablon sayfa: program ayrıntısı ?p=<slug> ile istemcide çizilir. Program başına statik sayfa
 * üretilmez (2.941 sayfa Cloudflare Pages'in dağıtım başına 20.000 dosya sınırını aşıyordu);
 * arama motorları için dal, il ve kurum sayfaları aynı bilgiyi tablo olarak sunar. Bu şablon dizine girmez.
 */
export const metadata: Metadata = {
  ...pageMeta("Program ayrıntısı – Uzmanlık Yolu", "TUS programının kontenjanı, 2025–2026 yerleştirme puanları ve özel koşulları; ÖSYM belgelerinden.", "/program/"),
  robots: { index: false, follow: true },
};

export default function Sayfa() {
  const { kisaltmalar, kaynak } = veri();
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      {/* Yükleme, hata ve sonuç durumları aynı en az yükseklikte: Kaynaklar görünür alanda kaymaz (CLS) */}
      <JsGerekir arac="Program ayrıntısı" className="mb-4" />
      <div className="js-bos min-h-[100svh]"><ProgramAyrinti kisaltmalar={{ sinif: kisaltmalar.sinif, tur: kisaltmalar.tur }} dipnot={kaynak.dipnot} kurumlar={kurumlar().map((g) => g.slug)} /></div>
      <AdSlot yer="icerik" />
      <Kaynaklar ek />
    </div>
  );
}
