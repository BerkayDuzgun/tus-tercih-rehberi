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

const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
/**
 * ÖSYM belge adresinden yayım tarihi. Belgelerin metninde yayım tarihi yok; ÖSYM adresi şunu verir:
 * yeni biçim ".../web/2026/12/...pdf" yalnız ayı (sondaki sayı dizisi gün mü belli değil, kullanılmaz),
 * eski biçim "...minmax_ts1d21052026.pdf" tam günü (ggaayyyy). İkisi de yoksa "—".
 */
export function yayimTarihi(url: string): string {
  const yeni = url.match(/\/web\/(20\d\d)\/(\d{1,2})\//);
  if (yeni) { const ay = Number(yeni[2]); return ay >= 1 && ay <= 12 ? `${AYLAR[ay - 1]} ${yeni[1]}` : TIRE; }
  const eski = url.match(/(\d{2})(\d{2})(20\d\d)\.pdf$/);
  if (eski) { const g = Number(eski[1]), a = Number(eski[2]); if (g >= 1 && g <= 31 && a >= 1 && a <= 12) return `${eski[1]}.${eski[2]}.${eski[3]}`; }
  return TIRE;
}
