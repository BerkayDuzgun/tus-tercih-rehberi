import Link from "next/link";
import type { Program } from "@/lib/model";
import { veri } from "@/lib/veri";

/** Program tablolarının altındaki açıklama: tablodaki tür kısaltmaları (kontenjan tablosunun lejandından) ve "eşleşmedi" */
export function TabloNotu({ programlar, kurumAdlari = false }: { programlar: Program[]; kurumAdlari?: boolean }) {
  const { kisaltmalar } = veri();
  const turler = [...new Set(programlar.map((p) => p.tur))].sort((a, b) => a.localeCompare(b, "tr"));
  const eslesmeyen = programlar.some((p) => !p.gecmis[1]!.eslesti);
  return (
    <div className="mt-3 text-xs text-soluk">
      <p className="font-semibold text-metin">Tablodaki kısaltmalar (ÖSYM kontenjan tablosundan)</p>
      {kurumAdlari && <p>Sağlık Bakanlığı hastanelerinin adları “T.C. Sağlık Bakanlığı” öneki olmadan yazılmıştır.</p>}
      <dl className="mt-1 grid gap-x-3 gap-y-0.5 sm:grid-cols-[auto_1fr]">
        {turler.map((t) => (
          <div key={t} className="contents"><dt className="font-mono font-semibold">{t}</dt><dd>{kisaltmalar.tur[t] ?? "—"}</dd></div>
        ))}
      </dl>
      {eslesmeyen && (
        <p className="mt-2">“eşleşmedi”: program 2026-TUS 1. Dönem tablosunda aynı kurum, dal ve kontenjan türüyle tek bir satırda bulunamadı; bu yüzden o dönemin puanı gösterilmiyor (<Link prefetch={false} href="/hakkinda/" className="underline underline-offset-4">nasıl eşleştirildiği</Link>).</p>
      )}
    </div>
  );
}
