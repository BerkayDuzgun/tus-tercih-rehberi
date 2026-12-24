/**
 * Yerel depolama: bütün kayıtlar "tus:" önekiyle yalnızca bu cihazda tutulur, sunucuya gönderilmez.
 * Gizli modda (localStorage yazılamazsa) değerler yalnızca bellekte yaşar.
 */
import { useSyncExternalStore } from "react";
import { ONEK } from "./reklam";

export type Onay = "kabul" | "gerekli" | "bekliyor";

import { TERCIH_SINIRI } from "./sabit";
export { TERCIH_SINIRI };

const bellek = new Map<string, { ham: string | null; deger: unknown }>();
const dinleyen = new Set<() => void>();

/** Okunan kaydın biçimi doğru mu; yanlışsa varsayılan değer kullanılır */
const GECERLI: Record<string, (x: unknown) => boolean> = {
  cerez: (x) => x === "kabul" || x === "gerekli" || x === "bekliyor",
  puan: (x) => typeof x === "object" && x !== null && ["k", "t"].every((a) => { const v = (x as Record<string, unknown>)[a]; return v === null || (typeof v === "number" && v >= 0 && v <= 100); }),
  liste: (x) => Array.isArray(x) && x.length <= TERCIH_SINIRI && x.every((s) => typeof s === "string" && /^[a-z0-9-]{1,200}$/.test(s)),
};

function oku<T>(ad: string, bos: T): T {
  let ham: string | null = null;
  try { ham = localStorage.getItem(ONEK + ad); } catch { return (bellek.get(ad)?.deger as T) ?? bos; }
  const b = bellek.get(ad);
  if (b && b.ham === ham) return b.deger as T;
  let deger = bos;
  try { if (ham !== null) { const x: unknown = JSON.parse(ham); if (GECERLI[ad]?.(x) ?? true) deger = x as T; } }
  catch { /* bozuk kayıt: varsayılan */ }
  bellek.set(ad, { ham, deger });
  return deger;
}

export function yaz<T>(ad: string, deger: T) {
  const ham = JSON.stringify(deger);
  try { localStorage.setItem(ONEK + ad, ham); } catch { /* gizli mod: yalnızca bellekte */ }
  bellek.set(ad, { ham, deger });
  dinleyen.forEach((f) => f());
}

function abone(f: () => void) {
  dinleyen.add(f);
  window.addEventListener("storage", f);
  return () => { dinleyen.delete(f); window.removeEventListener("storage", f); };
}

function kalici<T>(ad: string, bos: T) {
  return () => useSyncExternalStore(abone, () => oku(ad, bos), () => bos);
}

/** Çerez bildirimine verilen yanıt; "bekliyor" iken bant gösterilir */
export const useOnay = kalici<Onay>("cerez", "bekliyor");

const BOS: string[] = [];
/** Tercih taslağı: yalnızca program adresleri (slug) saklanır; ayrıntı her açılışta güncel indeksten okunur */
export const useListe = kalici<string[]>("liste", BOS);
const liste = () => oku<string[]>("liste", BOS);

/** Ekler; sınır doluysa false döner */
export function listeyeEkle(slug: string): boolean {
  const l = liste();
  if (l.includes(slug)) return true;
  if (l.length >= TERCIH_SINIRI) return false;
  yaz("liste", [...l, slug]);
  return true;
}
export function listedenCikar(slug: string) {
  yaz("liste", liste().filter((s) => s !== slug));
}
export function listeyiYaz(l: string[]) {
  yaz("liste", [...new Set(l)].slice(0, TERCIH_SINIRI));
}
/** Sırayı değiştirir: yon -1 yukarı, +1 aşağı */
export function tasi(slug: string, yon: -1 | 1) {
  const l = [...liste()];
  const i = l.indexOf(slug), j = i + yon;
  if (i < 0 || j < 0 || j >= l.length) return;
  [l[i], l[j]] = [l[j]!, l[i]!];
  yaz("liste", l);
}

/** Kullanıcının girdiği K ve T puanı: yalnızca bu cihazda; adrese ve sunucuya yazılmaz */
export type Puanlar = { k: number | null; t: number | null };
const PUAN_BOS: Puanlar = { k: null, t: null };
export const usePuanlar = kalici<Puanlar>("puan", PUAN_BOS);
export const puanlariYaz = (p: Puanlar) => yaz("puan", p);
