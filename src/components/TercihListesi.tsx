"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { dalAdi, ilAdi, puan, sayi, tarih } from "@/lib/bicim";
import { DurumRozeti, KESIN_DEGIL } from "@/components/DurumRozeti";
import { durum } from "@/lib/arama";
import { indeksiAl, programYolu, type Satir } from "@/lib/indeks";
import { UYARI_NOTU, uyarilar } from "@/lib/uyarilar";
import { listedenCikar, listeyiYaz, tasi, TERCIH_SINIRI, useListe, usePuanlar } from "@/lib/store";

const PARAM = "l";
const BOS_HARITA = new Map<string, Satir>();
const abone = () => () => {};
/** Yazdırma tarihi yalnızca istemcide hesaplanır; sunucu çıktısı boş kalır (hydration uyumsuzluğu olmaz) */
const useBugun = () => useSyncExternalStore(abone, () => tarih(new Date().toISOString()), () => "");

/**
 * Tercih taslağı: sıralama, çıkarma, paylaşma (?l=slug,slug) ve yazdırma.
 * Taslak yalnızca bu cihazda tutulur; paylaşılan bağlantı açılınca alıcıya aktarmak isteyip istemediği sorulur.
 */
export function TercihListesi() {
  const liste = useListe();
  const puanlar = usePuanlar();
  const puanVar = puanlar.k !== null || puanlar.t !== null;
  const bugun = useBugun();
  const [yuklenen, setSatirlar] = useState<Map<string, Satir> | null>(null);
  const [hazir, setHazir] = useState(false);
  const [hata, setHata] = useState(false);
  const [paylasilan, setPaylasilan] = useState<string[] | null>(null);
  const [mesaj, setMesaj] = useState("");

  const yukle = () => { setHata(false); indeksiAl().then((xs) => setSatirlar(new Map(xs.map((s) => [s.slug, s]))), () => setHata(true)); };
  useEffect(() => {
    const ham = new URLSearchParams(location.search).get(PARAM);
    if (ham) setPaylasilan(ham.split(",").map((s) => s.trim()).filter(Boolean));
    setHazir(true);
  }, []);
  // Arama indeksi (336 KB) yalnızca taslakta ya da paylaşılan bağlantıda program varsa indirilir
  const gerek = liste.length > 0 || paylasilan !== null;
  useEffect(() => { if (gerek && !yuklenen) yukle(); }, [gerek]); // eslint-disable-line react-hooks/exhaustive-deps
  const satirlar = hazir && !gerek ? BOS_HARITA : yuklenen;

  const gecerli = useMemo(() => (satirlar ? liste.filter((s) => satirlar.has(s)) : []), [liste, satirlar]);
  const kayip = satirlar ? liste.length - gecerli.length : 0;
  const paylasimGecerli = paylasilan && satirlar ? paylasilan.filter((s) => satirlar.has(s)).slice(0, TERCIH_SINIRI) : [];

  const paylasimiKapat = () => { history.replaceState(history.state, "", location.pathname); setPaylasilan(null); };
  const kopyala = async () => {
    const url = `${location.origin}${location.pathname}?${PARAM}=${gecerli.join(",")}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: "TUS tercih taslağım", url });
      else { await navigator.clipboard.writeText(url); setMesaj("Bağlantı kopyalandı."); }
    } catch { setMesaj(`Bağlantı: ${url}`); }
  };

  if (hata) return <div className="not" role="alert">Program bilgileri yüklenemedi. <button type="button" className="dg-sade ml-2" onClick={yukle}>Yeniden dene</button></div>;
  if (!satirlar) return <p className="js-gerek min-h-[40vh] text-soluk" role="status">Taslak yükleniyor…</p>;

  const turler = new Set(gecerli.map((s) => satirlar.get(s)!.ybu));
  const uy = uyarilar(gecerli.map((s) => { const x = satirlar.get(s)!; return { ...x, dal: dalAdi(x.dal) }; }), puanlar.k, puanlar.t);
  return (
    <div>
      {gecerli.length > 0 && (
        /* Yalnız yazdırmada, sayfanın başında: site adı ve tarih (başlık, menü, düğmeler yazdırmada gizli) */
        <div className="mb-3 hidden items-end justify-between gap-4 border-b border-black pb-2 text-[10pt] print:flex">
          <BrandLogo tur="tam" ton="acik" boyut={26} />
          <p className="text-right">TUS tercih taslağı<br />Yazdırma tarihi: <span className="tabular-nums">{bugun || "—"}</span></p>
        </div>
      )}
      {paylasilan && (
        <div className="not mb-5 yazdirma" role="region" aria-label="Paylaşılan taslak">
          <p><strong>Size bir tercih taslağı paylaşıldı:</strong> {sayi(paylasimGecerli.length)} program{paylasilan.length > paylasimGecerli.length && ` (${sayi(paylasilan.length - paylasimGecerli.length)} adres güncel tabloda bulunamadı)`}.</p>
          <ol className="mt-2 list-decimal pl-5 text-sm">
            {paylasimGecerli.map((s) => { const x = satirlar.get(s)!; return <li key={s}>{dalAdi(x.dal)} – {x.kurum}</li>; })}
          </ol>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="dg-ana" disabled={!paylasimGecerli.length} onClick={() => { listeyiYaz(paylasimGecerli); paylasimiKapat(); setMesaj("Paylaşılan taslak sizin taslağınız yapıldı."); }}>
              Taslağımın yerine koy
            </button>
            <button type="button" className="dg-sade" onClick={paylasimiKapat}>Yok say</button>
          </div>
          {liste.length > 0 && <p className="mt-2 text-xs">“Taslağımın yerine koy” mevcut {sayi(liste.length)} tercihinizi siler.</p>}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 yazdirma">
        <p id="taslak-sayac" tabIndex={-1} className="outline-none"><strong className="font-mono">{sayi(gecerli.length)}</strong> / {TERCIH_SINIRI} tercih</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="dg-sade" disabled={!gecerli.length} onClick={kopyala}>Bağlantıyla paylaş</button>
          <button type="button" className="dg-sade" disabled={!gecerli.length} onClick={() => print()}>Yazdır</button>
          <Link prefetch={false} href={`/karsilastir/?p=${gecerli.slice(0, 4).join(",")}`} aria-disabled={gecerli.length < 2} className={`dg-sade ${gecerli.length < 2 ? "pointer-events-none opacity-45" : ""}`}>{gecerli.length > 4 ? "İlk 4 programı karşılaştır" : "Karşılaştır"}</Link>
        </div>
      </div>
      <p role="status" className="mt-2 text-sm text-basari yazdirma">{mesaj}</p>

      {kayip > 0 && <p className="not mt-3">Taslağınızdaki {sayi(kayip)} program güncel kontenjan tablosunda bulunamadı ve gösterilmiyor.</p>}
      {turler.size > 1 && <p className="not mt-3">Taslakta hem genel hem yabancı uyruklu (YBU) kontenjan var. Hangi kontenjan türünü tercih edebileceğiniz uyruğunuza göre belirlenir (2026-TUS başvuru kılavuzu md. 5.7).</p>}

      {gecerli.length === 0 ? (
        <div className="yuzey mt-4 p-6 text-center">
          <p>Taslağınız boş.</p>
          <Link prefetch={false} href="/" className="dg-ana mt-3">Program ara</Link>
        </div>
      ) : (
        <>
        {puanVar
          ? <p className="mt-3 text-xs text-soluk">Durum rozetleri ana sayfada girdiğiniz puana göredir. {KESIN_DEGIL}</p>
          : <p className="mt-3 text-xs text-soluk yazdirma">K veya T puanınızı <Link prefetch={false} href="/" className="underline underline-offset-4">ana sayfada</Link> girerseniz her programın yanında geçen dönemle karşılaştırma görünür.</p>}
        {uy.length > 0 && (
          <section className="mt-4" aria-labelledby="taslak-uyarilari">
            <h2 id="taslak-uyarilari" className="text-lg font-bold">Taslak uyarıları <span className="font-mono text-mercan">({sayi(uy.length)})</span></h2>
            <p className="mt-1 text-xs text-soluk">{UYARI_NOTU} <Link prefetch={false} href="/rehber/tus-tercih-kurallari/" className="inline-flex min-h-11 items-center underline underline-offset-4">Tercih kuralları</Link></p>
            <ul className="mt-2 grid gap-2">
              {uy.map((x) => (
                <li key={x.tur + x.sira.join("-")} className="yuzey border-l-4 border-l-mercan p-3 text-sm">
                  {x.mesaj}
                  <span className="mt-1 block text-xs text-soluk">Kaynak: {x.kaynak}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <ol className="taslak mt-4 grid gap-2">
          {gecerli.map((slug, i) => {
            const x = satirlar.get(slug)!;
            const ad = `${dalAdi(x.dal)} – ${x.kurum}`;
            return (
              <li key={slug} className="yuzey grid grid-cols-[auto_1fr] gap-3 p-3 md:grid-cols-[auto_1fr_auto] md:items-center">
                <span className="flex size-9 items-center justify-center rounded-md bg-petrol-acik font-mono font-bold text-petrol" aria-hidden="true">{i + 1}</span>
                <div className="min-w-0">
                  <Link prefetch={false} href={programYolu(slug)} className="inline-flex min-h-11 items-center font-bold text-petrol underline decoration-cizgi-koyu underline-offset-4"><span className="sr-only">{i + 1}. tercih: </span>{dalAdi(x.dal)}</Link>
                  <p className="text-sm">{x.kurum}</p>
                  <p className="text-xs text-soluk">{ilAdi(x.il)} · {x.tur} · {x.puanTuru} puanı · {sayi(x.kontenjan)} kontenjan{x.ybu ? " · YBU" : ""} · 2026/2 en küçük <span className="font-mono">{puan(x.taban)}</span></p>
                  <DurumRozeti durum={durum(x, puanlar.k, puanlar.t)} className="mt-1" />
                </div>
                <div className="col-span-2 flex gap-2 md:col-span-1 yazdirma">
                  <button type="button" className="dg-sade" id={`yukari-${slug}`} aria-label={`${ad}: yukarı taşı`} disabled={i === 0} onClick={() => { tasi(slug, -1); setMesaj(`${ad}: ${i}. sıraya taşındı.`); if (i === 1) requestAnimationFrame(() => document.getElementById(`asagi-${slug}`)?.focus()); }}>↑</button>
                  <button type="button" className="dg-sade" id={`asagi-${slug}`} aria-label={`${ad}: aşağı taşı`} disabled={i === gecerli.length - 1} onClick={() => { tasi(slug, 1); setMesaj(`${ad}: ${i + 2}. sıraya taşındı.`); if (i === gecerli.length - 2) requestAnimationFrame(() => document.getElementById(`yukari-${slug}`)?.focus()); }}>↓</button>
                  <button type="button" className="dg-vurgu" aria-label={`${ad}: taslaktan çıkar`} onClick={() => { listedenCikar(slug); setMesaj(`${ad} taslaktan çıkarıldı.`); document.getElementById("taslak-sayac")?.focus(); }}>Çıkar</button>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-3 hidden text-[8pt] leading-snug print:block">
          <p>Kaynak: ÖSYM 2026-TUS 2. Dönem kontenjan tablosu (kontenjan ve kontenjan türü) ve 2026-TUS 2. Dönem yerleştirme sonuçları (en küçük puan).</p>
          <p className="mt-1">Taslaktır, kesin değildir: yeni dönemde kontenjanlar, aday sayısı ve en küçük puanlar değişir. Resmî tercih yalnızca ÖSYM Aday İşlemleri Sistemi&apos;nden yapılır. Uzmanlık Yolu ÖSYM&apos;nin resmî sitesi değildir.</p>
        </div>
        </>
      )}
    </div>
  );
}
