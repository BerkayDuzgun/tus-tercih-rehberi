import { ilAdi, sayi } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";
import { kurumlar } from "@/lib/veri";

export const metadata = pageMeta("TUS kurumları – Uzmanlık Yolu",
  "2026-TUS 2. Dönem kontenjan tablosunda uzmanlık eğitimi programı bulunan üniversite ve eğitim araştırma hastaneleri.", "/kurum/");

export default function Sayfa() {
  const gs = kurumlar();
  return (
    <article className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <h1 className="text-3xl font-extrabold text-petrol md:text-4xl">TUS kurumları</h1>
      <p className="mt-3 max-w-3xl">2026-TUS 2. Dönem kontenjan tablosunda programı bulunan {sayi(gs.length)} kurum, ada göre sıralı.</p>
      {/* 178 kurum: sınıfsız yalın liste (biçim globals.css .kurum-liste), sayfa 150 KB sınırının altında kalsın diye */}
      <ul className="kurum-liste mt-6 grid gap-2 md:grid-cols-2">
        {gs.map((g) => (
          <li key={g.slug}><a href={`/kurum/${g.slug}/`}><b>{g.ad}</b><small>{ilAdi(g.programlar[0]!.il)} · {sayi(g.programlar.length)} program</small></a></li>
        ))}
      </ul>
    </article>
  );
}
