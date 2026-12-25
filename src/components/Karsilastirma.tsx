"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { dalAdi, ilAdi, puan, sayi } from "@/lib/bicim";
import { indeksiAl, programYolu, type Satir } from "@/lib/indeks";
import { useListe } from "@/lib/store";

const EN_COK = 4;
const BOS_HARITA = new Map<string, Satir>();

/** En çok 4 programı yan yana gösterir. Seçim ?p=slug,slug ile adreste tutulur; boşsa taslağın ilk 4'ü önerilir */
export function Karsilastirma() {
  const liste = useListe();
  const [yuklenen, setSatirlar] = useState<Map<string, Satir> | null>(null);
  const [hazir, setHazir] = useState(false);
  const [secili, setSecili] = useState<string[] | null>(null);
  const [hata, setHata] = useState(false);

  const yukle = () => { setHata(false); indeksiAl().then((xs) => setSatirlar(new Map(xs.map((s) => [s.slug, s]))), () => setHata(true)); };
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("p");
    setSecili(p ? p.split(",").filter(Boolean).slice(0, EN_COK) : null);
    setHazir(true);
  }, []);
  // Arama indeksi (336 KB) yalnızca karşılaştırılacak ya da taslakta program varsa indirilir
  const gerek = liste.length > 0 || (secili?.length ?? 0) > 0;
  useEffect(() => { if (gerek && !yuklenen) yukle(); }, [gerek]); // eslint-disable-line react-hooks/exhaustive-deps
  const satirlar = hazir && !gerek ? BOS_HARITA : yuklenen;
  const sec = (xs: string[]) => {
    setSecili(xs);
    history.replaceState(history.state, "", xs.length ? `${location.pathname}?p=${xs.join(",")}` : location.pathname);
  };

  if (hata) return <div className="not" role="alert">Program bilgileri yüklenemedi. <button type="button" className="dg-sade ml-2" onClick={yukle}>Yeniden dene</button></div>;
  if (!satirlar) return <p className="js-gerek text-soluk" role="status">Yükleniyor…</p>;

  const gosterilen = (secili ?? liste.slice(0, EN_COK)).filter((s) => satirlar.has(s)).map((s) => satirlar.get(s)!);
  const satir = (etiket: string, f: (x: Satir) => React.ReactNode, mono = false) => (
    <tr>
      <th scope="row" className="sticky left-0 z-10 w-28 bg-kart text-xs md:w-40 md:text-sm">{etiket}</th>
      {gosterilen.map((x) => <td key={x.slug} className={mono ? "font-mono" : ""}>{f(x)}</td>)}
    </tr>
  );

  return (
    <div>
      {liste.length > 0 && (
        <fieldset className="yuzey p-4">
          <legend className="px-1 text-sm font-bold">Taslağınızdan seçin (en çok {EN_COK})</legend>
          <ul className="grid gap-1 sm:grid-cols-2">
            {liste.filter((s) => satirlar.has(s)).map((s) => {
              const x = satirlar.get(s)!;
              const isaretli = gosterilen.some((g) => g.slug === s);
              return (
                <li key={s}>
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input type="checkbox" className="size-5 shrink-0" checked={isaretli} disabled={!isaretli && gosterilen.length >= EN_COK}
                      onChange={(e) => sec(e.target.checked ? [...gosterilen.map((g) => g.slug), s] : gosterilen.map((g) => g.slug).filter((g) => g !== s))} />
                    <span>{dalAdi(x.dal)} – {x.kurum}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}

      {gosterilen.length < 2 ? (
        <p className="not mt-5">Karşılaştırmak için en az iki program seçin. Programları <Link prefetch={false} href="/" className="font-semibold underline">arama ekranından</Link> taslağınıza ekleyebilirsiniz.</p>
      ) : (
        <>
        {/* İki program dar ekrana sığar; üç-dört programda tablo yana kayar, etiket sütunu sabit kalır */}
        {gosterilen.length > 2 && <p className="mt-5 text-sm text-soluk md:hidden">{gosterilen.length} program yan yana: tabloyu sola kaydırarak diğer programları görün.</p>}
        <div className="yuzey mt-2 overflow-x-auto md:mt-5" role="region" aria-label="Karşılaştırma tablosu" tabIndex={0}>
          <table className="tablo w-full" style={gosterilen.length > 2 ? { minWidth: `${7 + gosterilen.length * 9}rem` } : undefined}>
            <caption className="sr-only">Seçilen programların karşılaştırması</caption>
            <thead>
              <tr>
                <td />
                {gosterilen.map((x) => (
                  <th key={x.slug} scope="col" className="align-top">
                    <Link prefetch={false} href={programYolu(x.slug)} className="inline-flex min-h-11 items-center underline underline-offset-4">{dalAdi(x.dal)}</Link>
                    <span className="mt-1 block font-normal text-metin">{x.kurum}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {satir("İl", (x) => ilAdi(x.il))}
              {satir("Tür", (x) => x.tur)}
              {satir("Puan türü", (x) => x.puanTuru)}
              {satir("Kontenjan (2026/2)", (x) => `${sayi(x.kontenjan)}${x.ybu ? " YBU" : ""}`, true)}
              {satir("Yerleşen (2026/2)", (x) => sayi(x.yerlesen), true)}
              {satir("En küçük puan (2026/2)", (x) => <strong>{puan(x.taban)}</strong>, true)}
              {satir("En büyük puan (2026/2)", (x) => puan(x.tavan), true)}
              {satir("En küçük puan (2026/1)", (x) => (x.onceki === "eslesmedi" ? <span className="font-sans text-xs text-soluk">eşleştirilemedi</span> : puan(x.onceki)), true)}
            </tbody>
          </table>
        </div>
        </>
      )}
      <p className="mt-3 text-xs text-soluk">“—”: belgede değer yok (yerleşen olmadı). Özel koşullar ve 2025 puanları için programın sayfasına bakın.</p>
    </div>
  );
}
