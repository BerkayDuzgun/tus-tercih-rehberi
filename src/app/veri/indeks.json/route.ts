import { veri } from "@/lib/veri";
import { sonTaban } from "@/lib/model";
import type { Indeks, IndeksSatiri } from "@/lib/indeks";

export const dynamic = "force-static";

/** Ana arama, tercih listesi ve karşılaştırma için hafif indeks (sayfa başına ayrıntı HTML'de) */
export function GET() {
  const { programlar } = veri();
  const sozluk = () => { const l: string[] = []; const m = new Map<string, number>(); return { l, i: (s: string) => m.get(s) ?? (m.set(s, l.push(s) - 1), l.length - 1) }; };
  const k = sozluk(), il = sozluk(), d = sozluk(), t = sozluk();
  const p: IndeksSatiri[] = programlar.map((x) => {
    const g = x.gecmis[0]!, o = x.gecmis[1]!;
    return [
      x.slug, k.i(x.kurum), il.i(x.il), d.i(x.alan), t.i(x.tur), x.puanTuru, x.ybu ? 1 : 0, x.kontenjan,
      g.eslesti ? g.yerlesen : 0, sonTaban(x), g.eslesti ? g.enBuyuk : null, o.eslesti ? o.enKucuk : 0,
    ];
  });
  const govde: Indeks = { surum: "2026-12-24", donem: "2026/2", kurumlar: k.l, iller: il.l, dallar: d.l, turler: t.l, p };
  return Response.json(govde);
}
