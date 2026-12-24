import Link from "next/link";
import { ilAdi, sayi } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";
import { iller } from "@/lib/veri";

export const metadata = pageMeta("İllere göre TUS kontenjanları – Uzmanlık Yolu",
  "2026-TUS 2. Dönem kontenjan tablosundaki uzmanlık eğitimi programlarının illere dağılımı: kurum, program ve kontenjan sayıları.", "/il/");

export default function Sayfa() {
  const gs = iller();
  return (
    <article className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <h1 className="text-3xl font-extrabold text-petrol md:text-4xl">İllere göre TUS kontenjanları</h1>
      <p className="mt-3 max-w-3xl">2026-TUS 2. Dönem kontenjan tablosunda program bulunan {sayi(gs.length)} il. İl adları tablodaki gibidir.</p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
        {gs.map((g) => (
          <li key={g.slug}>
            <Link prefetch={false} href={`/il/${g.slug}/`} className="yuzey flex min-h-11 items-center justify-between gap-3 px-3 py-2 hover:border-petrol">
              <span className="font-semibold text-petrol">{ilAdi(g.ad)}</span>
              <span className="font-mono text-sm text-soluk">{sayi(g.programlar.length)} program · {sayi(g.programlar.reduce((t, p) => t + p.kontenjan, 0))} kontenjan</span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
