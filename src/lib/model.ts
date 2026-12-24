/**
 * TUS veri modeli: ayrıştırılmış ÖSYM tablolarından (data/json) sayfa ve arama verisini kuran saf işlevler.
 * Dosya okumaz, içe aktarma yapmaz (node --test ile doğrudan sınanır; bkz. model.test.ts).
 *
 * Önemli belge bulguları (DATA_SOURCES.md):
 * - Program kodları dönemden döneme aynı programı göstermez. Kalıcı kimlik, kontenjan tablosunun tüm
 *   sütunlarından kurulan anahtardır (kurum, il, alan, tür, sınıf, puan türü, protokol, genel/YBU).
 * - 2025 dönemlerinde kontenjan tablosu yok; yalnızca program adı + kontenjan türü tek ise eşleştirilir.
 * - "--" hücresi null'dır: "belgede değer yok". 0 ya da "yerleşen yok" diye yorumlanmaz.
 */

export const DONEMLER = ["2026/2", "2026/1", "2025/2", "2025/1"] as const;
export type Donem = (typeof DONEMLER)[number];

export type KontenjanSatiri = {
  kod: string; sinif: string; tur: string; il: string; kurum: string;
  protokolUniversite: string | null; protokolFakulte: string | null; alan: string;
  puanTuru: string; genel: number | null; ybu: number | null; ozel: number[]; sayfa: number;
};
export type SonucSatiri = {
  kod: string; ad: string; kontenjanTuru: string; kontenjan: number; yerlesen: number; bos: number;
  enKucuk: number | null; enBuyuk: number | null; birlikte: boolean; sayfa: number;
};

/** Bir programın bir dönemdeki yerleştirme sonucu. eslesti=false: önceki dönemle güvenle eşleştirilemedi */
export type Gecmis =
  | { donem: Donem; eslesti: true; kontenjan: number; yerlesen: number; bos: number; enKucuk: number | null; enBuyuk: number | null; birlikte: boolean; sayfa: number }
  | { donem: Donem; eslesti: false; neden: "yok" | "belirsiz" };

/** Ek yerleştirme dönemleri. 2026/1 ek için kontenjan tablosu da var; 2026/2 ek için yalnız sonuç tablosu yayımlandı. */
export const EK_DONEMLER = ["2026/2 ek", "2026/1 ek"] as const;
export type EkDonem = (typeof EK_DONEMLER)[number];

/**
 * Ek yerleştirme sonucu. Ek kodlar aynı dönemin ana kodlarıyla birebir aynıdır (validate: 2026/1 ek'te kod ve
 * tam anahtar 901/901, 2026/2 ek'te kod + ad + tür 774/774). Ek puanlar ana yerleştirme tabanı değildir:
 * ek yerleştirmeye yalnız ana yerleştirmede hiçbir programa yerleşmemiş adaylar katılır (başvuru kılavuzu böl. 7).
 */
export type Ek = { donem: EkDonem; kontenjan: number; yerlesen: number; bos: number; enKucuk: number | null; enBuyuk: number | null; sayfa: number };

export type Program = {
  slug: string; kod: string; kurum: string; il: string; alan: string; tur: string; sinif: string;
  puanTuru: "K" | "T"; ybu: boolean; kontenjan: number;
  protokolUniversite: string | null; protokolFakulte: string | null; ozel: number[]; sayfa: number;
  /** Program adı sonuç belgesindeki gibi: "Kurum (İL)/ALAN" */
  ad: string;
  gecmis: Gecmis[];
  /** Yalnız programın ek yerleştirme tablosunda satırı olan dönemler */
  ek: Ek[];
  /**
   * Aynı dal, puan türü ve kontenjan türündeki, 2026/2 puanı oluşan programlar arasında bu programın en küçük
   * puan sırası (1 = en yüksek), program sayısı ve en küçük puanların ortancası. Programın puanı yoksa null.
   */
  dalda: { sira: number; toplam: number; ortanca: number | null } | null;
};

const TR: Record<string, string> = { ç: "c", ğ: "g", ı: "i", i: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };

/** Türkçe metinden adres parçası: küçük harf, ASCII, tire ile ayrılmış */
export function slugla(s: string): string {
  return s
    .toLocaleLowerCase("tr")
    .replace(/[çğıiöşüâîû]/g, (h) => TR[h] ?? h)
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Adreste ve kısa gösterimde kurum adının "T.C. Sağlık Bakanlığı" öneki atılır */
export function kurumKisa(kurum: string): string {
  return kurum.replace(/^T\.C\. Sağlık Bakanlığı\s+/, "");
}

/** Başlıkta yer açmak için kısaltmalar. Önce yaygın uzun kurum adları (ayrıntıyı korur), sonra genel sözcükler */
const ANA_KISALTMA: [RegExp, string][] = [
  [/Sağlık Bilimleri Üniversitesi/g, "SBÜ"],
  [/İstanbul Üniversitesi-Cerrahpaşa/g, "İÜC"],
  [/Eğitim ve Araştırma Hastanesi/g, "EAH"],
  [/Jandarma Genel Komutanlığı/g, "Jandarma Gn. K."],
];
const EK_KISALTMA: [RegExp, string][] = [
  [/Fizik Tedavi ve Rehabilitasyon/g, "FTR"],
  [/Kalp ve Damar Cerrahisi/g, "KVC"],
  [/Göğüs Hastalıkları ve Göğüs Cerrahisi/g, "Göğüs Hst. ve Cerr."],
  [/Üniversitesi/g, "Üniv."],
  [/Hastalıkları/g, "Hst."],
  [/Tıp Fakültesi/g, "Tıp Fak."],
  [/Enstitüsü/g, "Enst."],
  [/Hastanesi/g, "Hast."],
];

/**
 * Kurum sayfası başlık konusu, en fazla `sinir` karakter (birim testi: hepsi farklı).
 * Sıra: tam ad + "TUS kontenjanları" → ana kısaltmalarla → "TUS" ile → ek kısaltmalarla →
 * son çare ortadan kırpma (ilk sözcük ve ayırt edici kuyruk kalır).
 */
export function kurumBasligi(kurum: string, sinir: number): string {
  let ad = kurumKisa(kurum);
  const uzun = () => `${ad} TUS kontenjanları`, kisa = () => `${ad} TUS`;
  if (uzun().length <= sinir) return uzun();
  for (const [d, y] of ANA_KISALTMA) ad = ad.replace(d, y);
  if (uzun().length <= sinir) return uzun();
  if (kisa().length <= sinir) return kisa();
  for (const [d, y] of EK_KISALTMA) { ad = ad.replace(d, y); if (kisa().length <= sinir) return kisa(); }
  const bas = ad.split(" ")[0]!, yer = sinir - " TUS".length - bas.length - 2;
  return `${bas} …${ad.slice(ad.length - yer)} TUS`;
}

/** Dönem içinde tekrarsız, dönemler arasında aynı programı gösteren anahtar */
export function anahtar(k: KontenjanSatiri): string {
  return JSON.stringify([k.kurum, k.il, k.alan, k.tur, k.sinif, k.puanTuru, k.protokolUniversite, k.protokolFakulte, k.genel === null]);
}

const SIRADAN_TUR = new Set(["ÜNİ", "EAH"]);

/**
 * Kalıcı adres: kurum + dal (+ olağan dışı tür, + yabancı uyruklu). Çakışma olursa puan türü, sonra protokol
 * eklenir; yine çakışırsa hata verir (sessizce yanlış sayfaya bağlamaktansa derleme dursun).
 */
export function sluglar(satirlar: KontenjanSatiri[]): string[] {
  const taban = satirlar.map((k) => {
    const p = [kurumKisa(k.kurum), k.alan];
    if (!SIRADAN_TUR.has(k.tur) && k.tur !== "YBU") p.push(k.tur);
    if (k.genel === null) p.push("yabanci uyruklu");
    return slugla(p.join(" "));
  });
  const say = (xs: string[]) => xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>());
  let sonuc = taban;
  const ekler: ((k: KontenjanSatiri) => string)[] = [
    (k) => (k.puanTuru === "T" ? "t-puani" : "k-puani"),
    (k) => slugla(k.protokolUniversite ?? "protokolsuz"),
  ];
  for (const ek of ekler) {
    const m = say(sonuc);
    if ([...m.values()].every((n) => n === 1)) break;
    sonuc = sonuc.map((s, i) => ((m.get(s) ?? 0) > 1 ? `${s}-${ek(satirlar[i]!)}` : s));
  }
  const m = say(sonuc);
  const cift = [...m].filter(([, n]) => n > 1).map(([s]) => s);
  if (cift.length) throw new Error(`Tekrarlanan program adresi: ${cift.slice(0, 3).join(", ")}`);
  return sonuc;
}

function gecmisSatiri(donem: Donem, s: SonucSatiri): Gecmis {
  return { donem, eslesti: true, kontenjan: s.kontenjan, yerlesen: s.yerlesen, bos: s.bos, enKucuk: s.enKucuk, enBuyuk: s.enBuyuk, birlikte: s.birlikte, sayfa: s.sayfa };
}

/** Ad + kontenjan türü yalnızca tek satırda geçiyorsa o satır; birden çoksa belirsiz */
function adIndeksi(satirlar: SonucSatiri[]) {
  const m = new Map<string, SonucSatiri[]>();
  for (const s of satirlar) {
    const a = s.ad + "\u0000" + s.kontenjanTuru;
    m.set(a, [...(m.get(a) ?? []), s]);
  }
  return m;
}

export type HamVeri = {
  kontenjan: Record<"2026/2" | "2026/1", KontenjanSatiri[]>;
  sonuc: Record<Donem, SonucSatiri[]>;
  ek: Record<EkDonem, SonucSatiri[]>;
};

function ekSatiri(donem: EkDonem, s: SonucSatiri | undefined): Ek[] {
  return s ? [{ donem, kontenjan: s.kontenjan, yerlesen: s.yerlesen, bos: s.bos, enKucuk: s.enKucuk, enBuyuk: s.enBuyuk, sayfa: s.sayfa }] : [];
}

/** 2026/2 kontenjan tablosundaki her program için geçmiş dahil sayfa modeli */
export function programlariKur(v: HamVeri): Program[] {
  const guncel = v.kontenjan["2026/2"];
  const slug = sluglar(guncel);
  const sonuc262 = new Map(v.sonuc["2026/2"].map((s) => [s.kod, s]));
  // 2026/1: aynı tam anahtar → o dönemin kodu → o dönemin sonucu
  const kod261 = new Map(v.kontenjan["2026/1"].map((k) => [anahtar(k), k.kod]));
  const sonuc261 = new Map(v.sonuc["2026/1"].map((s) => [s.kod, s]));
  // 2025: yalnızca ad + tür tekse
  const ad262 = adIndeksi(v.sonuc["2026/2"]);
  const ek262 = new Map(v.ek["2026/2 ek"].map((s) => [s.kod, s]));
  const ek261 = new Map(v.ek["2026/1 ek"].map((s) => [s.kod, s]));
  const ad25 = { "2025/2": adIndeksi(v.sonuc["2025/2"]), "2025/1": adIndeksi(v.sonuc["2025/1"]) };

  const ps: Program[] = guncel.map((k, i) => {
    const s = sonuc262.get(k.kod);
    if (!s) throw new Error(`2026/2 sonucu yok: ${k.kod}`);
    const gecmis: Gecmis[] = [gecmisSatiri("2026/2", s)];
    const eski = kod261.get(anahtar(k));
    const s261 = eski ? sonuc261.get(eski) : undefined;
    gecmis.push(s261 ? gecmisSatiri("2026/1", s261) : { donem: "2026/1", eslesti: false, neden: "yok" });
    const adAnahtari = s.ad + "\u0000" + s.kontenjanTuru;
    const tekBugun = (ad262.get(adAnahtari)?.length ?? 0) === 1;
    for (const d of ["2025/2", "2025/1"] as const) {
      const adaylar = ad25[d].get(adAnahtari) ?? [];
      if (tekBugun && adaylar.length === 1) gecmis.push(gecmisSatiri(d, adaylar[0]!));
      else gecmis.push({ donem: d, eslesti: false, neden: adaylar.length === 0 ? "yok" : "belirsiz" });
    }
    return {
      slug: slug[i]!, kod: k.kod, kurum: k.kurum, il: k.il, alan: k.alan, tur: k.tur, sinif: k.sinif,
      puanTuru: k.puanTuru === "T" ? "T" : "K", ybu: k.genel === null, kontenjan: (k.genel ?? k.ybu)!,
      protokolUniversite: k.protokolUniversite, protokolFakulte: k.protokolFakulte, ozel: k.ozel, sayfa: k.sayfa,
      ad: s.ad, gecmis,
      ek: [...ekSatiri("2026/2 ek", ek262.get(k.kod)), ...ekSatiri("2026/1 ek", s261 && eski ? ek261.get(eski) : undefined)],
      dalda: null,
    };
  });
  const grup = new Map<string, number[]>();
  for (const p of ps) {
    const t = sonTaban(p);
    if (t === null) continue;
    const a = `${p.alan}|${p.puanTuru}|${p.ybu}`;
    grup.set(a, [...(grup.get(a) ?? []), t]);
  }
  for (const p of ps) {
    const t = sonTaban(p);
    if (t === null) continue;
    const xs = grup.get(`${p.alan}|${p.puanTuru}|${p.ybu}`)!;
    p.dalda = { sira: xs.filter((x) => x > t).length + 1, toplam: xs.length, ortanca: ortanca(xs) };
  }
  return ps;
}

/**
 * Program adresinden kurum parçasının adı: kurum adresleri arasında programın adresine "-" sınırında önek
 * olanların en uzunu (program adresi kurum adresiyle başlar; bkz. sluglar). Birim testi her program için doğrular.
 */
export function kurumAdayi(programSlug: string, kurumSluglari: readonly string[]): string[] {
  return kurumSluglari.filter((k) => programSlug.startsWith(k + "-")).sort((a, b) => b.length - a.length);
}

/** Sonuç belgesindeki program adından dal: son "/" işaretinden sonrası */
export function addanAlan(ad: string): string {
  return ad.slice(ad.lastIndexOf("/") + 1);
}

export type DonemOzeti = {
  donem: Donem; program: number; kontenjan: number; yerlesen: number; bos: number;
  puanli: number; enDusuk: number | null; enYuksek: number | null; ortanca: number | null;
  /** En küçük puanların (tabanların) en yükseği; enDusuk ile birlikte taban aralığı */
  tabanEnYuksek: number | null;
};

export function ortanca(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const o = Math.floor(s.length / 2);
  return s.length % 2 ? s[o]! : (s[o - 1]! + s[o]!) / 2;
}

/** Bir dönemin sonuç satırlarından özet (dal, il ya da kurum için önceden süzülmüş satırlar) */
export function donemOzeti(donem: Donem, satirlar: SonucSatiri[]): DonemOzeti {
  const puan = satirlar.map((s) => s.enKucuk).filter((x): x is number => x !== null);
  const buyuk = satirlar.map((s) => s.enBuyuk).filter((x): x is number => x !== null);
  return {
    donem, program: satirlar.length,
    kontenjan: satirlar.reduce((t, s) => t + s.kontenjan, 0),
    yerlesen: satirlar.reduce((t, s) => t + s.yerlesen, 0),
    bos: satirlar.reduce((t, s) => t + s.bos, 0),
    puanli: puan.length,
    enDusuk: puan.length ? Math.min(...puan) : null,
    enYuksek: buyuk.length ? Math.max(...buyuk) : null,
    ortanca: ortanca(puan),
    tabanEnYuksek: puan.length ? Math.max(...puan) : null,
  };
}

/** Boş kalan kontenjanın kontenjana oranı (yüzde); kontenjan 0 ise null */
export function bosOrani(o: Pick<DonemOzeti, "kontenjan" | "bos">): number | null {
  return o.kontenjan > 0 ? (100 * o.bos) / o.kontenjan : null;
}

export type Uc = { ad: string; enKucuk: number };
/**
 * Bir dönemin satırlarından en yüksek ve en düşük en küçük puanlı programlar (yalnız genel kontenjan, puanı
 * oluşanlar). Program 6'dan azsa listeler çakışmaz: düşük listesi yüksek listesinde olmayanlardan alınır.
 */
export function uclar(satirlar: SonucSatiri[], n = 3): { yuksek: Uc[]; dusuk: Uc[] } {
  const s = satirlar
    .filter((x) => x.kontenjanTuru === "Genel" && x.enKucuk !== null)
    .map((x) => ({ ad: x.ad, enKucuk: x.enKucuk! }))
    .sort((a, b) => b.enKucuk - a.enKucuk || a.ad.localeCompare(b.ad, "tr"));
  const yuksek = s.slice(0, n);
  return { yuksek, dusuk: s.slice(Math.max(n, s.length - n)).reverse() };
}

/** En son dönemin (2026/2) en küçük puanı; yoksa null */
export function sonTaban(p: Program): number | null {
  const g = p.gecmis[0];
  return g && g.eslesti ? g.enKucuk : null;
}
