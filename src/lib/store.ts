/**
 * Yerel depolama: bütün kayıtlar "tus:" önekiyle yalnızca bu cihazda tutulur, sunucuya gönderilmez.
 * Gizli modda (localStorage yazılamazsa) değerler yalnızca bellekte yaşar.
 */
import { useSyncExternalStore } from "react";
import { ONEK } from "./reklam";

export type Onay = "kabul" | "gerekli" | "bekliyor";

const bellek = new Map<string, { ham: string | null; deger: unknown }>();
const dinleyen = new Set<() => void>();

/** Okunan kaydın biçimi doğru mu; yanlışsa varsayılan değer kullanılır */
const GECERLI: Record<string, (x: unknown) => boolean> = {
  cerez: (x) => x === "kabul" || x === "gerekli" || x === "bekliyor",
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
