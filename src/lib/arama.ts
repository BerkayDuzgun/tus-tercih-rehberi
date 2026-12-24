/** Arama ve puan karşılaştırma: saf işlevler (arama.test.ts) */

/** Fark bu değerden küçükse sonuç "sınırda: kesin değil" gösterilir (puan birimi) */
export const SINIR = 1;

export type Durum = "uzerinde" | "sinirda" | "altinda" | "bos" | null;

/** Türkçe büyük/küçük harf ve aksan farkını yok sayan arama biçimi */
export function katla(s: string): string {
  return s
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

/**
 * Kullanıcının girdiği K/T puanını programın son dönem en küçük puanıyla karşılaştırır.
 * Programın puan türüne uyan puan girilmemişse null. Program puanı yoksa (yerleşen olmadı) "bos".
 */
export function durum(s: { puanTuru: "K" | "T"; taban: number | null }, k: number | null, t: number | null): Durum {
  const p = s.puanTuru === "K" ? k : t;
  if (p === null) return null;
  if (s.taban === null) return "bos";
  const fark = p - s.taban;
  if (Math.abs(fark) < SINIR) return "sinirda";
  return fark > 0 ? "uzerinde" : "altinda";
}
