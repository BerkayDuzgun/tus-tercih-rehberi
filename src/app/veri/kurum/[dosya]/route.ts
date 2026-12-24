import { kurumlar, veri } from "@/lib/veri";
import type { KurumParcasi } from "@/lib/indeks";

export const dynamic = "force-static";
export const dynamicParams = false;

/** Kurum başına ayrıntı parçası: program sayfası (/program/?p=…) yalnızca ilgili kurumun dosyasını indirir */
export function generateStaticParams() {
  return kurumlar().map((k) => ({ dosya: `${k.slug}.json` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ dosya: string }> }) {
  const { dosya } = await params;
  const k = kurumlar().find((x) => `${x.slug}.json` === dosya);
  if (!k) return new Response("bulunamadı", { status: 404 });
  const { ozel } = veri();
  const numaralar = new Set(k.programlar.flatMap((p) => p.ozel.map(String)));
  const govde: KurumParcasi = {
    kurum: k.ad,
    programlar: k.programlar,
    ozel: Object.fromEntries(Object.entries(ozel).filter(([n]) => numaralar.has(n))),
  };
  return Response.json(govde);
}
