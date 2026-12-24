import type React from "react";
import { ilAdi, sayi } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";
import { kurumlar } from "@/lib/veri";

const kac = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const metadata = pageMeta("TUS kurumları – Uzmanlık Yolu",
  "2026-TUS 2. Dönem kontenjan tablosunda uzmanlık eğitimi programı bulunan üniversite ve eğitim araştırma hastaneleri.", "/kurum/");

export default function Sayfa() {
  const gs = kurumlar();
  return (
    <article className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <h1 className="text-3xl font-extrabold text-petrol md:text-4xl">TUS kurumları</h1>
      <p className="mt-3 max-w-3xl">2026-TUS 2. Dönem kontenjan tablosunda programı bulunan {sayi(gs.length)} kurum, ada göre sıralı.</p>
      {/* 178 kurum: sınıfsız yalın liste (biçim globals.css .kurum-liste), sayfa 150 KB sınırının altında kalsın diye.
          Tek HTML dizgisi: React liste öğelerini tek tek hidrate etmez (ilk yükte ana iş parçacığı serbest kalır). */}
      <ul className="kurum-liste cv mt-6 grid gap-2 md:grid-cols-2" style={{ "--satir": Math.ceil(gs.length / 2) } as React.CSSProperties}
        dangerouslySetInnerHTML={{ __html: gs.map((g) => `<li><a href="/kurum/${g.slug}/"><b>${kac(g.ad)}</b><small>${kac(ilAdi(g.programlar[0]!.il))} · ${sayi(g.programlar.length)} program</small></a></li>`).join("") }} />
    </article>
  );
}
