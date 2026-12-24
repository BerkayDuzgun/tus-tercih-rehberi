"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DurumRozeti, KESIN_DEGIL } from "@/components/DurumRozeti";
import { ListeDugmesi } from "@/components/ListeDugmesi";
import { durum as puanDurumu } from "@/lib/arama";
import { usePuanlar } from "@/lib/store";
import { dalAdi, donemAdi, ilAdi, puan, sayi } from "@/lib/bicim";
import { indeksiAl, programYolu, type KurumParcasi, type Satir } from "@/lib/indeks";
import { kurumKisa, ortanca, slugla, sonTaban, type Program } from "@/lib/model";

type Kisaltmalar = { sinif: Record<string, string>; tur: Record<string, string> };
type Durum = { tur: "yukleniyor" } | { tur: "yok" } | { tur: "hata" } | { tur: "hazir"; p: Program; parca: KurumParcasi; dal: Satir[] };

const parcalar = new Map<string, Promise<KurumParcasi>>();
function parcaAl(slug: string) {
  if (!parcalar.has(slug)) {
    parcalar.set(slug, fetch(`/veri/kurum/${slug}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<KurumParcasi>; })
      .catch((e) => { parcalar.delete(slug); throw e; }));
  }
  return parcalar.get(slug)!;
}

/**
 * Program ayrıntısı. Adres /program/?p=<slug>; slug kontenjan tablosunun tam anahtarından kurulur ve
 * dönemden döneme değişen program kodundan bağımsızdır. Veri: arama indeksi + kurumun ayrıntı parçası.
 */
export function ProgramAyrinti({ kisaltmalar, dipnot }: { kisaltmalar: Kisaltmalar; dipnot: string | null }) {
  const [d, setD] = useState<Durum>({ tur: "yukleniyor" });
  const [slug, setSlug] = useState<string | null>(null);
  const [deneme, setDeneme] = useState(0);
  const puanlar = usePuanlar();

  useEffect(() => {
    const oku = () => {
      const p = new URLSearchParams(location.search).get("p");
      setSlug(p);
      if (!p) setD({ tur: "yok" });
    };
    oku();
    window.addEventListener("popstate", oku);
    return () => window.removeEventListener("popstate", oku);
  }, []);

  useEffect(() => {
    if (slug === null) return;
    let iptal = false;
    setD({ tur: "yukleniyor" });
    (async () => {
      try {
        const xs = await indeksiAl();
        const s = xs.find((x) => x.slug === slug);
        if (!s) { if (!iptal) setD({ tur: "yok" }); return; }
        const parca = await parcaAl(slugla(kurumKisa(s.kurum)));
        const p = parca.programlar.find((x) => x.slug === slug);
        if (iptal) return;
        if (!p) { setD({ tur: "yok" }); return; }
        setD({ tur: "hazir", p, parca, dal: xs.filter((x) => x.dal === s.dal && x.puanTuru === s.puanTuru && x.ybu === s.ybu) });
      } catch { if (!iptal) setD({ tur: "hata" }); }
    })();
    return () => { iptal = true; };
  }, [slug, deneme]);

  useEffect(() => {
    if (d.tur === "hazir") document.title = `${dalAdi(d.p.alan)} – ${kurumKisa(d.p.kurum)} – Uzmanlık Yolu`;
    else if (d.tur === "yok") document.title = "Program bulunamadı – Uzmanlık Yolu";
  }, [d]);

  if (d.tur === "yukleniyor") return (
    <div>
      <h1 className="sr-only">Program ayrıntısı</h1>
      <p className="py-10 text-soluk" role="status">Program bilgileri yükleniyor…</p>
    </div>
  );
  if (d.tur === "hata") return (
    <div className="my-10">
      <h1 className="text-2xl font-extrabold text-petrol">Program ayrıntısı</h1>
      <div className="not mt-3" role="alert">Program bilgileri yüklenemedi. <button type="button" className="dg-sade ml-2" onClick={() => setDeneme((n) => n + 1)}>Yeniden dene</button></div>
    </div>
  );
  if (d.tur === "yok") return (
    <div className="my-10">
      <h1 className="text-2xl font-extrabold text-petrol">Program bulunamadı</h1>
      <p className="mt-2">Bu adres güncel kontenjan tablosundaki bir programa karşılık gelmiyor. Program kaldırılmış ya da bilgileri değişmiş olabilir.</p>
      <Link href="/" className="dg-ana mt-4">Program ara</Link>
    </div>
  );

  const { p, parca, dal } = d;
  const t = sonTaban(p);
  const dalPuanlari = dal.map((x) => x.taban).filter((x): x is number => x !== null);
  const sira = t === null ? null : dalPuanlari.filter((x) => x > t).length + 1;
  const kurumda = parca.programlar.filter((x) => x.slug !== p.slug);
  const dalSlug = slugla(p.alan), kurumSlug = slugla(kurumKisa(p.kurum));
  const birlikte = p.gecmis.some((g) => g.eslesti && g.birlikte);
  const ad = `${kurumKisa(p.kurum)} ${dalAdi(p.alan)}`;
  const g0 = p.gecmis[0]!;

  return (
    <article>
      <nav aria-label="Konum" className="text-sm text-soluk">
        <Link href="/" className="underline underline-offset-4">Ana sayfa</Link>
        <span aria-hidden="true"> › </span>
        <Link href={`/dal/${dalSlug}/`} className="underline underline-offset-4">{dalAdi(p.alan)}</Link>
        <span aria-hidden="true"> › </span>
        <Link href={`/kurum/${kurumSlug}/`} className="underline underline-offset-4">{kurumKisa(p.kurum)}</Link>
      </nav>
      <p className="mt-4 font-mono text-xs font-semibold tracking-[0.06em] text-mercan uppercase">{dalAdi(p.alan)} · {ilAdi(p.il)}</p>
      <h1 className="mt-1 text-2xl leading-tight font-extrabold text-petrol md:text-4xl">{p.kurum}</h1>
      <p className="mt-2 text-lg font-bold">{dalAdi(p.alan)}{p.ybu ? " (yabancı uyruklu kontenjanı)" : ""}</p>
      {(() => {
        const dr = puanDurumu({ puanTuru: p.puanTuru, taban: t }, puanlar.k, puanlar.t);
        return dr && <div className="mt-3"><DurumRozeti durum={dr} /><p className="mt-1 text-xs text-soluk">{KESIN_DEGIL}</p></div>;
      })()}

      <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
        <dl className="yuzey grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-4 text-sm">
          <dt className="etiket self-center">Kontenjan</dt>
          <dd><span className="font-mono text-lg font-bold">{sayi(p.kontenjan)}</span> {p.ybu ? "yabancı uyruklu (YBU)" : "genel"} · 2026-TUS 2. Dönem</dd>
          <dt className="etiket">Puan türü</dt>
          <dd>{p.puanTuru} puanı <span className="text-soluk">({p.puanTuru === "K" ? "0,4 × TTBT + 0,6 × KTBT" : "0,6 × TTBT + 0,4 × KTBT"} ağırlıklı)</span></dd>
          <dt className="etiket">Tür</dt>
          <dd>{p.tur}{kisaltmalar.tur[p.tur] && kisaltmalar.tur[p.tur] !== p.tur && <span className="text-soluk"> · {kisaltmalar.tur[p.tur]}</span>}</dd>
          <dt className="etiket">Sınıf</dt>
          <dd>{p.sinif}{kisaltmalar.sinif[p.sinif] && <span className="text-soluk"> · {kisaltmalar.sinif[p.sinif]}</span>}</dd>
          <dt className="etiket">İl</dt>
          <dd><Link href={`/il/${slugla(p.il)}/`} className="text-petrol underline underline-offset-4">{ilAdi(p.il)}</Link></dd>
          {p.protokolUniversite && (<>
            <dt className="etiket">Birlikte kullanım</dt>
            <dd>{p.protokolUniversite}{p.protokolFakulte && ` – ${p.protokolFakulte}`}</dd>
          </>)}
          <dt className="etiket">Program kodu</dt>
          <dd><span className="font-mono">{p.kod}</span> <span className="text-soluk">(2026/2; kodlar dönemden döneme değişir)</span></dd>
        </dl>
        <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-stretch">
          <ListeDugmesi slug={p.slug} ad={ad} />
          <Link href="/tercihlerim/" className="dg-sade">Taslağı aç</Link>
        </div>
      </div>

      <section className="mt-8" aria-labelledby="sonuclar">
        <h2 id="sonuclar" className="text-xl font-bold">Yerleştirme sonuçları</h2>
        <p className="mt-1 text-sm text-soluk">ÖSYM&apos;nin en küçük ve en büyük puan tablolarından. 2026/1, kurum, il, dal, tür, sınıf, puan türü, protokol ve kontenjan türü aynı olan programla; 2025 dönemleri program adı ve kontenjan türü yalnızca bir satırda geçiyorsa eşleştirildi.</p>
        <div className="yuzey mt-3 overflow-hidden">
          <table className="yigin">
            <caption className="sr-only">Dönemlere göre kontenjan, yerleşen, boş kalan ve puanlar</caption>
            <thead><tr><th scope="col">Dönem</th><th scope="col" className="sayi">Kontenjan</th><th scope="col" className="sayi">Yerleşen</th><th scope="col" className="sayi">Boş</th><th scope="col" className="sayi">En küçük</th><th scope="col" className="sayi">En büyük</th></tr></thead>
            <tbody>
              {p.gecmis.map((g) => (
                <tr key={g.donem}>
                  <th scope="row">{donemAdi(g.donem)}</th>
                  {g.eslesti ? (<>
                    <td data-etiket="Kontenjan:" className="sayi">{sayi(g.kontenjan)}</td>
                    <td data-etiket="Yerleşen:" className="sayi">{sayi(g.yerlesen)}{g.birlikte && <sup>*</sup>}</td>
                    <td data-etiket="Boş:" className="sayi">{sayi(g.bos)}</td>
                    <td data-etiket="En küçük:" className="sayi font-bold">{puan(g.enKucuk)}</td>
                    <td data-etiket="En büyük:" className="sayi">{puan(g.enBuyuk)}</td>
                  </>) : (
                    <td colSpan={5} className="bas text-soluk">{g.neden === "belirsiz" ? "Aynı adla birden çok program olduğundan önceki dönemle eşleştirilemedi." : "Önceki dönemle eşleştirilemedi (bu dönemde yoktu ya da bilgileri değişti)."}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-soluk">“—”: belgede değer yok (bu programa yerleşen olmadı). Puanlar ilgili dönemindir; sonraki dönemde kontenjan ve aday sayısı değişir, kesin tahmin yerine geçmez.</p>
        {birlikte && <p className="mt-1 text-xs text-soluk">* {dipnot ?? "Puanı ve tercih sırası aynı adaylar birlikte yerleştirildi."}</p>}
        <p className="mt-1 text-xs text-soluk">Belgedeki yeri: kontenjan tablosu s. {p.sayfa}{g0.eslesti && `, 2026/2 puan tablosu s. ${g0.sayfa}`}.</p>
      </section>

      {sira !== null && (
        <section className="mt-8" aria-labelledby="dalda">
          <h2 id="dalda" className="text-xl font-bold">{dalAdi(p.alan)} dalında yeri</h2>
          <p className="mt-2">
            2026-TUS 2. Dönem&apos;de bu dalda {p.puanTuru} puanıyla, {p.ybu ? "yabancı uyruklu" : "genel"} kontenjanla yerleştirme yapan ve puanı oluşan {sayi(dalPuanlari.length)} programın en küçük puanları arasında bu program <strong>{sayi(sira)}.</strong> sırada.
            Bu programların en küçük puanlarının ortancası <span className="font-mono">{puan(ortanca(dalPuanlari))}</span>.
          </p>
          <Link href={`/dal/${dalSlug}/`} className="dg-sade mt-3">{dalAdi(p.alan)}: tüm programlar</Link>
        </section>
      )}

      {p.ozel.length > 0 && (
        <section className="mt-8" aria-labelledby="ozel">
          <h2 id="ozel" className="text-xl font-bold">Özel koşullar ve açıklamalar</h2>
          <p className="mt-1 text-sm text-soluk">2026-TUS 2. Dönem tercih kılavuzunun “Özel Koşul ve Açıklamalar” bölümünden, aynen. Koşulu taşımadan yerleşen adaylar programca kabul edilmez (başvuru kılavuzu md. 5.7).</p>
          <ul className="mt-3 grid gap-3">
            {p.ozel.map((n) => (
              <li key={n} className="yuzey border-l-4 border-l-mercan p-3 text-sm leading-relaxed">
                <strong className="font-mono">Bk. {n}</strong> {parca.ozel[String(n)] ?? "Bu madde tercih kılavuzunda bulunamadı."}
              </li>
            ))}
          </ul>
        </section>
      )}

      {kurumda.length > 0 && (
        <section className="mt-8" aria-labelledby="kurumda">
          <h2 id="kurumda" className="text-xl font-bold">Bu kurumdaki diğer programlar</h2>
          <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {kurumda.slice(0, 12).map((x) => (
              <li key={x.slug}><Link href={programYolu(x.slug)} className="inline-flex min-h-11 items-center text-petrol underline decoration-cizgi-koyu underline-offset-4">{dalAdi(x.alan)}{x.ybu ? " (YBU)" : ""}{x.tur === "KKTC" ? " (KKTC)" : ""}</Link></li>
            ))}
          </ul>
          {kurumda.length > 12 && <Link href={`/kurum/${kurumSlug}/`} className="dg-sade mt-2">Kurumun {sayi(kurumda.length + 1)} programı</Link>}
        </section>
      )}
    </article>
  );
}
