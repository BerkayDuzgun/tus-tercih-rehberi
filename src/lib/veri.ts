/**
 * Derleme anında data/json altındaki doğrulanmış ÖSYM tablolarını okur (yalnızca sunucu bileşenleri ve
 * statik rotalar kullanır; tarayıcıya giden veri /veri/indeks.json ve sayfa HTML'idir).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  DONEMLER, EK_DONEMLER, addanAlan, donemOzeti, uclar, kurumKisa, programlariKur, slugla, sonTaban,
  type Donem, type DonemOzeti, type EkDonem, type HamVeri, type KontenjanSatiri, type Program, type SonucSatiri,
} from "./model";
import type { TakvimVerisi } from "./takvim";

const KLASOR = path.join(process.cwd(), "data", "json");
function json<T>(ad: string): T {
  return JSON.parse(readFileSync(path.join(KLASOR, ad), "utf-8")) as T;
}

type Kaynak = { dosya: string; url: string; sha256: string };
type KontenjanDosyasi = { donem: string; kaynak: Kaynak; okundu: string; programlar: KontenjanSatiri[] };
type SonucDosyasi = { donem: string; kaynak: Kaynak; okundu: string; dipnot: string | null; programlar: SonucSatiri[] };
type OzelDosyasi = { donem: string; kaynak: Kaynak; kosullar: Record<string, string> };
export type Puan = {
  kaynak: string; hamPuan: string; standartPuan: string;
  agirliklar: { tipFakultesi: Record<"K" | "T" | "A", { TTBT: number | null; KTBT: number | null }>; tipDisi: { T: { TTBT: number | null; KTBT: number | null } } };
  aNotu: string; donusum: { formul: string; degiskenler: Record<string, string>; enYuksek: number; okuma: string };
  baraj: number; yayimlanmayanlar: string;
};
/** data/json/takvim.json: ÖSYM sınav takviminden; takvim.test.ts ham sayfayla karşılaştırır */
export type Takvim = TakvimVerisi & { not: string };
export type Kisaltmalar = { kaynak: string; sinif: Record<string, string>; tur: Record<string, string> };

const dosyaAdi = (d: Donem | EkDonem) => d.replace("/", "-").replace(" ", "-");

let onbellek: ReturnType<typeof kur> | null = null;

function kur() {
  const kontenjanDosya = {
    "2026/2": json<KontenjanDosyasi>("kontenjan-2026-2.json"),
    "2026/1": json<KontenjanDosyasi>("kontenjan-2026-1.json"),
  };
  const sonucDosya = Object.fromEntries(DONEMLER.map((d) => [d, json<SonucDosyasi>(`sonuc-${dosyaAdi(d)}.json`)])) as Record<Donem, SonucDosyasi>;
  const ekDosya = Object.fromEntries(EK_DONEMLER.map((d) => [d, json<SonucDosyasi>(`sonuc-${dosyaAdi(d)}.json`)])) as Record<EkDonem, SonucDosyasi>;
  const ham: HamVeri = {
    kontenjan: { "2026/2": kontenjanDosya["2026/2"].programlar, "2026/1": kontenjanDosya["2026/1"].programlar },
    sonuc: Object.fromEntries(DONEMLER.map((d) => [d, sonucDosya[d].programlar])) as Record<Donem, SonucSatiri[]>,
    ek: Object.fromEntries(EK_DONEMLER.map((d) => [d, ekDosya[d].programlar])) as Record<EkDonem, SonucSatiri[]>,
  };
  const programlar = programlariKur(ham);
  const ozel = json<OzelDosyasi>("ozel-kosullar-2026-2.json");
  return {
    programlar,
    bySlug: new Map(programlar.map((p) => [p.slug, p])),
    kaynak: {
      kontenjan: kontenjanDosya["2026/2"].kaynak,
      sonuc: Object.fromEntries(DONEMLER.map((d) => [d, sonucDosya[d].kaynak])) as Record<Donem, Kaynak>,
      ozel: ozel.kaynak,
      dipnot: sonucDosya["2026/2"].dipnot,
      ek: Object.fromEntries(EK_DONEMLER.map((d) => [d, ekDosya[d].kaynak])) as Record<EkDonem, Kaynak>,
      ekKontenjan: json<KontenjanDosyasi>("kontenjan-2026-1-ek.json").kaynak,
      ekKilavuz: json<OzelDosyasi>("ozel-kosullar-2026-1-ek.json").kaynak,
    },
    ozel: ozel.kosullar,
    ham,
    puan: json<Puan>("puan.json"),
    takvim: json<Takvim>("takvim.json"),
    kisaltmalar: json<Kisaltmalar>("kisaltmalar.json"),
  };
}

export function veri() {
  return (onbellek ??= kur());
}

export type Grup = { slug: string; ad: string; programlar: Program[] };

function grupla(anahtar: (p: Program) => string, ad: (p: Program) => string): Grup[] {
  const m = new Map<string, Grup>();
  for (const p of veri().programlar) {
    const k = anahtar(p);
    const g = m.get(k) ?? { slug: k, ad: ad(p), programlar: [] };
    g.programlar.push(p);
    m.set(k, g);
  }
  return [...m.values()].sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
}

/** Uzmanlık dalı başına grup; ad belgedeki büyük harfli dal adı */
export const dallar = () => grupla((p) => slugla(p.alan), (p) => p.alan);
export const iller = () => grupla((p) => slugla(p.il), (p) => p.il);
export const kurumlar = () => grupla((p) => slugla(kurumKisa(p.kurum)), (p) => p.kurum);

/** Bir süzgece uyan sonuç satırlarının dönem dönem özeti (eşleştirme gerektirmez: her dönemin kendi satırları) */
export function donemOzetleri(suz: (ad: string) => boolean): DonemOzeti[] {
  return DONEMLER.map((d) => donemOzeti(d, veri().ham.sonuc[d].filter((s) => suz(s.ad))));
}
export const dalOzetleri = (alan: string) => donemOzetleri((ad) => addanAlan(ad) === alan);
/** Dalın her dönemde en yüksek ve en düşük tabanlı 3 genel kontenjanlı programı (o dönemin kendi tablosundan) */
export const dalUclari = (alan: string) =>
  DONEMLER.map((d) => ({ donem: d, ...uclar(veri().ham.sonuc[d].filter((s) => addanAlan(s.ad) === alan)) }));

/** Komşular: sıralı listede öğeyi ortalayan 2×`yan` öğelik pencere (liste ucunda pencere kayar). Belirleyicidir; listedeki her öğe
 *  komşularından bağlantı alır */
export function komsular<T>(l: T[], i: number, yan: number): T[] {
  const bas = Math.max(0, Math.min(i - yan, l.length - 1 - 2 * yan));
  return l.slice(bas, bas + 2 * yan + 1).filter((_, j) => bas + j !== i);
}

/** En son dönem puanına göre (yüksekten düşüğe; puansızlar sonda) sıralı kopya */
export function tabanaGore(ps: Program[]): Program[] {
  return [...ps].sort((a, b) => (sonTaban(b) ?? -1) - (sonTaban(a) ?? -1) || a.kurum.localeCompare(b.kurum, "tr"));
}

/** data/raw/KAYNAKLAR.txt: "dosya.pdf <- https://..." satırlarından ÖSYM belge adresi (yoksa derleme durur) */
let kaynakListesi: Map<string, string> | null = null;
export function belgeAdresi(dosya: string): string {
  kaynakListesi ??= new Map(
    readFileSync(path.join(process.cwd(), "data", "raw", "KAYNAKLAR.txt"), "utf-8").split(/\r?\n/)
      .map((l) => l.split(" <- ")).filter((p) => p.length === 2).map(([d, u]) => [d!.trim(), u!.trim()]),
  );
  const u = kaynakListesi.get(dosya);
  if (!u) throw new Error(`KAYNAKLAR.txt içinde adres yok: ${dosya}`);
  return u;
}
