"use client";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AdSlot } from "@/components/AdSlot";
import { DurumRozeti } from "@/components/DurumRozeti";
import { ListeDugmesi } from "@/components/ListeDugmesi";
import { dalAdi, ilAdi, puan as puanYaz, sayi } from "@/lib/bicim";
import { indeksiAl, programYolu, type Satir } from "@/lib/indeks";
import { liste, useAramaKisayolu, useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import { BARAJ, EN_YUKSEK_PUAN } from "@/lib/sabit";
import { puanlariYaz, usePuanlar } from "@/lib/store";
import { SINIR, durum, katla, type Durum } from "@/lib/arama";
import { JsGerekir } from "@/components/JsGerekir";

type Sira = "taban-azalan" | "taban-artan" | "kontenjan" | "ad";
type D = { q: string; dal: string[]; il: string[]; tur: string; kont: "genel" | "ybu"; gizle: boolean; sira: Sira };
const VARSAYILAN: D = { q: "", dal: [], il: [], tur: "", kont: "genel", gizle: false, sira: "taban-azalan" };
const SIRALAR: Record<Sira, string> = { "taban-azalan": "En küçük puan (yüksekten)", "taban-artan": "En küçük puan (düşükten)", kontenjan: "Kontenjan (çoktan)", ad: "Kurum adı" };
const TURLER: Record<string, string> = { "": "Tümü", uni: "Üniversite (ÜNİ)", eah: "Sağlık Bakanlığı (EAH)", diger: "Diğer (KKTC, MAP, ADL…)" };

const KOD: UrlKodlayici<D> = {
  yaz: (d) => ({
    q: d.q.trim() || undefined, dal: d.dal, il: d.il, tur: d.tur || undefined, kont: d.kont === "ybu" ? "ybu" : undefined,
    gizle: d.gizle ? "1" : undefined, sira: d.sira === VARSAYILAN.sira ? undefined : d.sira,
  }),
  oku: (p, v) => {
    const s = p.get("sira") as Sira | null;
    return {
      q: p.get("q") ?? v.q, dal: liste(p, "dal"), il: liste(p, "il"), tur: TURLER[p.get("tur") ?? ""] ? (p.get("tur") ?? "") : "",
      kont: p.get("kont") === "ybu" ? "ybu" : "genel", gizle: p.get("gizle") === "1",
      sira: s && s in SIRALAR ? s : v.sira,
    };
  },
};

const ADIM = 30;
function SIRADAN(n: number) { return n.toLocaleString("tr-TR"); }

/**
 * Ana sayfa araması. İlk ekran sunucuda çizilir (dal ve il seçenekleri dahil); 336 KB'lık arama indeksi
 * ancak kullanıcı forma dokununca, "Tüm programları listele" deyince ya da adreste süzgeç veya kayıtlı puan
 * varsa indirilir. Böylece ilk yükte yalnızca bu bileşenin kodu çalışır (Yenileme 18, performans).
 */
export function Arama({ dallar, iller }: { dallar: string[]; iller: string[] }) {
  const [d, setD, hazir] = useUrlDurum(VARSAYILAN, KOD);
  const puanlar = usePuanlar();
  const puanVar = puanlar.k !== null || puanlar.t !== null;
  const [istek, setIstek] = useState(false);
  const [satirlar, setSatirlar] = useState<Satir[] | null>(null);
  const [hata, setHata] = useState(false);
  const [kac, setKac] = useState(ADIM);
  const kutu = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const panelId = useId();
  // Mobilde süzgeçler ve sıralama kapalı başlar: ilk sonuç kartı arama kutusunun hemen altında kalsın (Yenileme 19)
  const [suzgecAcik, setSuzgecAcik] = useState(false);
  useAramaKisayolu(kutu);

  const yukle = () => { setHata(false); indeksiAl().then(setSatirlar, () => setHata(true)); };
  useEffect(() => { if (puanVar || location.search.length > 1) setIstek(true); }, [puanVar]);
  useEffect(() => { if (istek) yukle(); }, [istek]);
  const baslat = () => { if (!istek) setIstek(true); };
  useEffect(() => setKac(ADIM), [d]);

  const secenek = { dal: dallar, il: iller };

  const sonuc = useMemo(() => {
    if (!satirlar) return [];
    const parca = katla(d.q).split(/\s+/).filter(Boolean);
    const xs = satirlar.filter((s) => {
      if (s.ybu !== (d.kont === "ybu")) return false;
      if (d.dal.length && !d.dal.includes(s.dal)) return false;
      if (d.il.length && !d.il.includes(s.il)) return false;
      if (d.tur === "uni" && s.tur !== "ÜNİ") return false;
      if (d.tur === "eah" && s.tur !== "EAH") return false;
      if (d.tur === "diger" && (s.tur === "ÜNİ" || s.tur === "EAH")) return false;
      if (parca.length) { const h = katla(`${s.kurum} ${s.il} ${s.dal} ${s.tur}`); if (!parca.every((p) => h.includes(p))) return false; }
      if (d.gizle && durum(s, puanlar.k, puanlar.t) === "altinda") return false;
      return true;
    });
    const t = (s: Satir) => s.taban ?? -1;
    const sirala: Record<Sira, (a: Satir, b: Satir) => number> = {
      "taban-azalan": (a, b) => t(b) - t(a),
      "taban-artan": (a, b) => (a.taban ?? 999) - (b.taban ?? 999),
      kontenjan: (a, b) => b.kontenjan - a.kontenjan,
      ad: (a, b) => a.kurum.localeCompare(b.kurum, "tr") || a.dal.localeCompare(b.dal, "tr"),
    };
    // Puan girildiyse, puanı girilmemiş türdeki (karşılaştırılamayan) programlar sona gelir (Yenileme 19 akış bulgusu)
    const eksik = (s: Satir) => (puanVar && durum(s, puanlar.k, puanlar.t) === null ? 1 : 0);
    return xs.sort((a, b) => eksik(a) - eksik(b) || sirala[d.sira](a, b) || a.kurum.localeCompare(b.kurum, "tr"));
  }, [satirlar, d, puanlar, puanVar]);

  const guncelle = (x: Partial<D>) => setD((o) => ({ ...o, ...x }));
  const puanAlani = (ad: "k" | "t", etiket: string) => (
    <PuanAlani etiket={etiket} deger={puanlar[ad]} degistir={(n) => puanlariYaz({ ...puanlar, [ad]: n })} />
  );
  const suzgecSayisi = d.dal.length + d.il.length + (d.tur ? 1 : 0) + (d.kont === "ybu" ? 1 : 0);

  return (
    <div onFocusCapture={baslat} onPointerDownCapture={baslat}>
      <form ref={form} role="search" aria-label="Program arama" className="yuzey grid gap-4 p-4 md:p-5" onSubmit={(e) => e.preventDefault()}>
        <label className="grid gap-1">
          <span className="etiket">Kurum, il ya da uzmanlık dalı</span>
          <input ref={kutu} type="search" className="alan" placeholder="ör. Kardiyoloji Ankara" value={d.q} onChange={(e) => {
            // Dar ekranda yazmaya başlayınca formu ekranın üstüne al: sonuçlar klavyenin üstünde görünür
            if (!d.q && e.target.value && innerWidth < 768 && form.current) scrollTo({ top: form.current.getBoundingClientRect().top + scrollY - 8, behavior: "smooth" });
            guncelle({ q: e.target.value });
          }} enterKeyHint="search" />
        </label>
        <fieldset className="grid grid-cols-2 items-start gap-3">
          <legend className="mb-2 text-sm font-bold">Puanınız <span className="font-normal text-soluk">(isteğe bağlı<span className="hidden sm:inline">, ÖSYM sonuç belgenizdeki puan</span>; yalnızca bu cihazda saklanır)</span></legend>
          {puanAlani("k", "K puanı (klinik bilimler)")}
          {puanAlani("t", "T puanı (temel bilimler)")}
        </fieldset>
        <button type="button" className="dg-sade justify-between md:hidden" aria-expanded={suzgecAcik} aria-controls={panelId} onClick={() => setSuzgecAcik((x) => !x)}>
          <span>Süzgeçler ve sıralama{suzgecSayisi > 0 && <span className="font-normal text-soluk"> · {suzgecSayisi} etkin</span>}</span>
          <span aria-hidden className={`transition-transform ${suzgecAcik ? "rotate-180" : ""}`}>▾</span>
        </button>
        <div id={panelId} className={`${suzgecAcik ? "grid" : "hidden"} gap-4 md:grid`}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="grid gap-1">
            <span className="etiket">Uzmanlık dalı</span>
            <select className="alan" value={d.dal[0] ?? ""} onChange={(e) => guncelle({ dal: e.target.value ? [e.target.value] : [] })}>
              <option value="">Tüm dallar</option>
              {secenek.dal.map((x) => <option key={x} value={x}>{dalAdi(x)}</option>)}
            </select>
          </label>
          <label className="grid gap-1">
            <span className="etiket">İl</span>
            <select className="alan" value={d.il[0] ?? ""} onChange={(e) => guncelle({ il: e.target.value ? [e.target.value] : [] })}>
              <option value="">Tüm iller</option>
              {secenek.il.map((x) => <option key={x} value={x}>{ilAdi(x)}</option>)}
            </select>
          </label>
          <label className="grid gap-1">
            <span className="etiket">Kurum türü</span>
            <select className="alan" value={d.tur} onChange={(e) => guncelle({ tur: e.target.value })}>
              {Object.entries(TURLER).map(([v, a]) => <option key={v} value={v}>{a}</option>)}
            </select>
          </label>
          <label className="grid gap-1">
            <span className="etiket">Kontenjan türü</span>
            <select className="alan" value={d.kont} onChange={(e) => guncelle({ kont: e.target.value === "ybu" ? "ybu" : "genel" })}>
              <option value="genel">Genel</option>
              <option value="ybu">Yabancı uyruklu (YBU)</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1">
            <span className="etiket">Sıralama</span>
            <select className="alan" value={d.sira} onChange={(e) => guncelle({ sira: e.target.value as Sira })}>
              {Object.entries(SIRALAR).map(([v, a]) => <option key={v} value={v}>{a}</option>)}
            </select>
          </label>
          <label className={`flex min-h-11 items-center gap-2 text-sm ${puanVar ? "" : "text-soluk"}`}>
            <input type="checkbox" className="size-5" checked={d.gizle} disabled={!puanVar} onChange={(e) => guncelle({ gizle: e.target.checked })} />
            Puanımın altında kalanları gizle
          </label>
          {(suzgecSayisi > 0 || d.q || puanVar) && (
            <button type="button" className="dg-sade" onClick={() => { setD(VARSAYILAN); puanlariYaz({ k: null, t: null }); }}>Temizle</button>
          )}
        </div>
        </div>
        {puanVar && (
          <p className="not">
            Karşılaştırma, programın <strong>2026-TUS 2. Dönem</strong> en küçük puanıyla yapılır; yeni dönemde kontenjan, aday sayısı ve tercihler değişir.
            Fark {SIRADAN(SINIR)} puandan küçükse sonuç “sınırda, kesin değil” diye gösterilir. Bu site doğru-yanlış sayısından puan hesaplamaz: ÖSYM dönemin ortalama ve standart sapmasını yayımlamıyor.
          </p>
        )}
      </form>

      <div className="mt-5 min-h-[60vh]" aria-busy={!satirlar}>
        {hata ? (
          <div className="not" role="alert">Program listesi yüklenemedi. <button type="button" className="dg-sade ml-2" onClick={yukle}>Yeniden dene</button></div>
        ) : !istek ? (
          <div className="yuzey p-5">
            <p>Kurum, il ya da uzmanlık dalı yazarak veya süzgeç seçerek aramaya başlayın. Sonuçlar 2026/2 en küçük puana göre sıralanır.</p>
            <button type="button" className="js-gerek dg-ana mt-3" onClick={baslat}>Tüm programları listele</button>
            <JsGerekir arac="Program arama" className="mt-3" />
          </div>
        ) : !satirlar || !hazir ? (
          <p className="js-gerek text-soluk" role="status">Programlar yükleniyor…</p>
        ) : (
          <>
            <p role="status" className="mb-3 text-sm"><strong className="font-mono">{sayi(sonuc.length)}</strong> {d.kont === "ybu" ? "yabancı uyruklu kontenjanlı" : "genel kontenjanlı"} program bulundu{sonuc.length > kac ? `; ilk ${sayi(kac)} gösteriliyor` : ""}.{d.kont === "genel" && <span className="hidden text-soluk md:inline"> Yabancı uyruklu kontenjanlar için “Kontenjan türü” süzgecini değiştirin.</span>}</p>
            <ol className="grid gap-2">
              {sonuc.slice(0, kac).map((s, i) => <SonucSatiri key={s.slug} s={s} durum={durum(s, puanlar.k, puanlar.t)} sira={i} eksikPuan={puanVar && (s.puanTuru === "K" ? puanlar.k : puanlar.t) === null} />)}
            </ol>
            {sonuc.length > kac && (
              <button type="button" className="dg-sade mt-4 w-full" onClick={() => setKac((k) => k + ADIM)}>
                {sayi(Math.min(ADIM, sonuc.length - kac))} program daha göster
              </button>
            )}
            {sonuc.length === 0 && <p className="not">Süzgeçlere uyan program yok. Arama sözcüğünü kısaltmayı ya da süzgeçleri temizlemeyi deneyin.</p>}
            <AdSlot yer="sonuc" />
          </>
        )}
      </div>
    </div>
  );
}

/** Herkesin tercih edemeyeceği kontenjan türleri; metinler kontenjan tablosunun kısaltmalar sayfasından (2026/2 s. 103) */
const KISITLI: Record<string, string> = {
  KKTC: "Yalnızca KKTC uyruklu doktorlar tercih edebilir.",
  BNDH: "BNDH: KKTC uyruklu doktorlar için ayrılmış kontenjan (Dr. Burhan Nalbantoğlu Devlet Hastanesi).",
  YBU: "Yalnızca yabancı uyruklu adaylar tercih edebilir; uyruğundan biri T.C. olanlar tercih edemez.",
  MAP: "Misafir askerî personel için ayrılmış kontenjan.",
};

function SonucSatiri({ s, durum: dr, sira, eksikPuan }: { s: Satir; durum: Durum; sira: number; eksikPuan: boolean }) {
  const ad = `${s.kurum} ${dalAdi(s.dal)}`;
  return (
    <li className="yuzey grid gap-3 p-3 md:grid-cols-[1fr_auto] md:items-center md:p-4" data-sira={sira}>
      <div className="min-w-0">
        <Link prefetch={false} href={programYolu(s.slug)} className="inline-flex min-h-11 items-center font-bold text-petrol underline decoration-cizgi-koyu underline-offset-4 hover:decoration-mercan">{dalAdi(s.dal)}</Link>
        <p className="mt-0.5 text-sm">{s.kurum}</p>
        <p className="mt-1 text-xs text-soluk">{ilAdi(s.il)} · {s.tur} · {s.puanTuru} puanı · <span className="font-mono">{sayi(s.kontenjan)}</span> kontenjan</p>
        {(KISITLI[s.tur] ?? (s.ybu ? KISITLI.YBU : undefined)) && <p className="mt-1 text-xs font-semibold text-mercan">{KISITLI[s.tur] ?? KISITLI.YBU}</p>}
        {eksikPuan && <p className="mt-1 text-xs text-soluk">Bu program {s.puanTuru} puanıyla öğrenci alır; karşılaştırma için {s.puanTuru} puanınızı girin.</p>}
        <DurumRozeti durum={dr} className="mt-2" />
      </div>
      <div className="flex items-center justify-between gap-3 md:flex-col md:items-end">
        <p className="text-right">
          <span className="block text-xs text-soluk">2026/2 en küçük</span>
          <span className="font-mono text-lg font-bold">{puanYaz(s.taban)}</span>
        </p>
        <ListeDugmesi slug={s.slug} ad={ad} kucuk />
      </div>
    </li>
  );
}

/** Puan kutusu: yazılan metin yerelde tutulur (virgül/nokta ile ondalık yazılabilsin), geçerli sayı depoya yazılır */
function PuanAlani({ etiket, deger, degistir }: { etiket: string; deger: number | null; degistir: (n: number | null) => void }) {
  const [metin, setMetin] = useState(deger === null ? "" : String(deger).replace(".", ","));
  const [hatali, setHatali] = useState(false);
  const id = useId();
  const n = coz(metin);
  const barajAlti = !hatali && n !== null && n < BARAJ;
  useEffect(() => {
    // Başka yerden (Temizle, başka sekme) değişirse kutuyu eşitle
    setMetin((m) => { const n = coz(m); return n === deger ? m : deger === null ? "" : String(deger).replace(".", ","); });
  }, [deger]);
  return (
    <label className="grid gap-1">
      <span className="etiket">{etiket}</span>
      <input
        type="text" inputMode="decimal" autoComplete="off" placeholder="ör. 62,5" className="alan font-mono"
        value={metin} aria-invalid={hatali || undefined} aria-describedby={hatali || barajAlti ? id : undefined}
        onChange={(e) => {
          const m = e.target.value;
          setMetin(m);
          const n = coz(m);
          const gecerli = m.trim() === "" || (n !== null && n >= 0 && n <= EN_YUKSEK_PUAN);
          setHatali(!gecerli);
          degistir(gecerli ? n : null);
        }}
      />
      {hatali && <span id={id} className="text-xs text-mercan">0 ile {EN_YUKSEK_PUAN} arasında bir puan yazın; TUS puanı en fazla {EN_YUKSEK_PUAN}&apos;tir (ör. 62,48).</span>}
      {barajAlti && <span id={id} className="text-xs text-mercan">Puanınız {BARAJ} barajının altında: bu puan türüyle öğrenci alan programların yerleştirmesine katılamazsınız (kılavuz md. 5.5).</span>}
    </label>
  );
}
function coz(m: string): number | null {
  const t = m.trim().replace(",", ".");
  if (!/^\d{1,3}(\.\d{0,5})?$/.test(t)) return null;
  return Number(t);
}
