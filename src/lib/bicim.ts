/** Görüntü biçimleri: puanlar belgedeki gibi virgüllü 5 basamak, eksik değer "—" */
export const TIRE = "—";

export function puan(x: number | null | undefined, basamak = 5): string {
  return x === null || x === undefined ? TIRE : x.toLocaleString("tr-TR", { minimumFractionDigits: basamak, maximumFractionDigits: basamak });
}

export function sayi(x: number | null | undefined): string {
  return x === null || x === undefined ? TIRE : x.toLocaleString("tr-TR");
}

/** "2026/2" → "2026-TUS 2. Dönem" */
export function donemAdi(d: string): string {
  const [y, n] = d.split("/");
  return `${y}-TUS ${n}. Dönem`;
}

/** "2026/2" → "2026/2" kısa gösterim için olduğu gibi; tablolarda kullanılır */
export const donemKisa = (d: string) => d;

/** Belgedeki büyük harfli dal adını cümle düzenine çevirir: "ÇOCUK SAĞLIĞI VE HASTALIKLARI" → "Çocuk Sağlığı ve Hastalıkları" */
export function dalAdi(s: string): string {
  const kucuk = new Set(["ve", "ile"]);
  return s
    .toLocaleLowerCase("tr")
    .split(" ")
    .map((w, i) => (i > 0 && kucuk.has(w) ? w : w.charAt(0).toLocaleUpperCase("tr") + w.slice(1)))
    .join(" ");
}

/** "İSTANBUL" → "İstanbul" */
/** Kontenjan tablosunda kısaltılmış ya da ayrık yazılan il adlarının resmî yazımı (yalnız gösterim; adresler değişmez) */
const IL_YAZIMI: Record<string, string> = { KKTC: "KKTC", AFYON: "Afyonkarahisar", "KAHRAMAN MARAŞ": "Kahramanmaraş" };
export function ilAdi(s: string): string {
  const ozel = IL_YAZIMI[s.toLocaleUpperCase("tr")];
  if (ozel) return ozel;
  return s.toLocaleLowerCase("tr").replace(/(^|[\s-])(\S)/g, (_, a: string, b: string) => a + b.toLocaleUpperCase("tr"));
}

/** Tarih "2027-03-27" → "27 Mart 2027" */
export function tarih(iso: string): string {
  const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });
}
