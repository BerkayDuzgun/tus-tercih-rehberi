/**
 * Arama indeksi biçimi (/veri/indeks.json). Tekrarlanan metinler sözlüklere alınır, satırlar dizidir.
 * Satır: [slug, kurum, il, dal, tür, puanTürü, ybu, kontenjan, yerleşen, taban, tavan, öncekiTaban]
 * - taban/tavan: 2026/2 en küçük/en büyük puan; null = belgede değer yok (yerleşen olmadı)
 * - öncekiTaban: 2026/1; null = belgede değer yok, 0 = önceki dönemle eşleştirilemedi (puanlar 45'ten küçük olamaz)
 */
export type IndeksSatiri = [string, number, number, number, number, "K" | "T", 0 | 1, number, number, number | null, number | null, number | null];
export type Indeks = {
  surum: string; donem: string; kurumlar: string[]; iller: string[]; dallar: string[]; turler: string[]; p: IndeksSatiri[];
};

export type Satir = {
  slug: string; kurum: string; il: string; dal: string; tur: string; puanTuru: "K" | "T"; ybu: boolean;
  kontenjan: number; yerlesen: number; taban: number | null; tavan: number | null;
  onceki: number | null | "eslesmedi";
};

export function coz(x: Indeks): Satir[] {
  return x.p.map(([slug, k, i, d, t, pt, y, kont, yer, taban, tavan, onceki]) => ({
    slug, kurum: x.kurumlar[k]!, il: x.iller[i]!, dal: x.dallar[d]!, tur: x.turler[t]!, puanTuru: pt, ybu: y === 1,
    kontenjan: kont, yerlesen: yer, taban, tavan, onceki: onceki === 0 ? "eslesmedi" : onceki,
  }));
}

export const INDEKS_YOLU = "/veri/indeks.json";

/** Bir kez indirilir, sayfa boyunca bellekte kalır */
let bekleyen: Promise<Satir[]> | null = null;
export function indeksiAl(base = ""): Promise<Satir[]> {
  bekleyen ??= fetch(base + INDEKS_YOLU)
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Indeks>; })
    .then(coz)
    .catch((e) => { bekleyen = null; throw e; });
  return bekleyen;
}

import type { Program } from "./model";
/** /veri/kurum/<kurum-slug>.json: bir kurumun programları (geçmişiyle) ve ilgili özel koşul metinleri */
export type KurumParcasi = { kurum: string; programlar: Program[]; ozel: Record<string, string> };

/** Program ayrıntısının kalıcı adresi (slug kontenjan tablosunun tam anahtarından kurulur) */
export const programYolu = (slug: string) => `/program/?p=${slug}`;
