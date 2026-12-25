import type { Metadata } from "next";
import { TercihListesi } from "@/components/TercihListesi";
import { TERCIH_SINIRI } from "@/lib/sabit";
import { pageMeta } from "@/lib/site";
import { JsGerekir } from "@/components/JsGerekir";

export const metadata: Metadata = {
  ...pageMeta("TUS tercih taslağım – Uzmanlık Yolu",
  "Seçtiğiniz TUS programlarını sıralayın, yazdırın ve bağlantıyla paylaşın. Taslak yalnızca bu cihazda saklanır, hiçbir kuruma gönderilmez.", "/tercihlerim/"),
  robots: { index: false, follow: true },
};

export default function Sayfa() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-10">
      <h1 className="text-3xl font-extrabold text-petrol md:text-4xl">Tercih taslağım</h1>
      <p className="mt-3 max-w-3xl yazdirma">
        En çok {TERCIH_SINIRI} program ekleyebilirsiniz (2026-TUS başvuru kılavuzu md. 5.7: adaylar en fazla 30 tercih yapabilir). Yerleştirmede yeterli puan koşuluyla tercih sırası da önem taşır; programları en çok istediğinizden başlayarak sıralayın.
        Bu taslak yalnızca hazırlıktır: tercihler ÖSYM Aday İşlemleri Sistemi&apos;nden, tercih süresi içinde yapılır.
      </p>
      {/* Yükseklik ayrılır: taslak yüklenince alt bilgi ekranda kaymaz (CLS) */}
      <JsGerekir arac="Tercih taslağı" className="mt-6" />
      <div className="js-bos mt-6 min-h-[100svh] print:mt-3 print:min-h-0"><TercihListesi /></div>
    </div>
  );
}
