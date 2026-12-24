"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { REKLAM_ETKIN, REKLAM_ISTEMCI, REKLAM_ONIZLEME, YUKSEKLIK, reklamSlotu, yerAcik, type ReklamYeri } from "@/lib/reklam";
import { useOnay } from "@/lib/store";

const BETIK_ID = "adsense-betik";
function betigiYukle() {
  if (document.getElementById(BETIK_ID)) return;
  const s = document.createElement("script");
  s.id = BETIK_ID; s.async = true; s.crossOrigin = "anonymous";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${REKLAM_ISTEMCI}`;
  s.onerror = () => { /* reklam engelleyici: sessizce geç */ };
  document.head.append(s);
}

/** Aynı sayfada birden çok reklam yeri olabilir: her birinin erişilebilir adı farklı olsun (axe landmark-unique) */
const AD: Record<ReklamYeri, string> = { liste: "Reklam (liste arası)", sonuc: "Reklam (sonuç altı)", yan: "Reklam (yan sütun)", icerik: "Reklam (içerik arası)" };

/**
 * Tek reklam bileşeni. Kimlik ve önizleme yoksa hiçbir şey çizmez.
 * Yükseklik sabittir (CLS 0); betik onaydan sonra, yer ekrana yaklaşınca yüklenir; push her yer için bir kez.
 * Çerez reddedilirse yer hiç çizilmez (ilk boyamada html[data-reklam=kapali] CSS ile gizler).
 */
export function AdSlot({ yer, li = false }: { yer: ReklamYeri; li?: boolean }) {
  const onay = useOnay();
  const kutu = useRef<HTMLModElement>(null), itildi = useRef(false);
  const acik = yerAcik(yer);
  const gercek = acik && REKLAM_ETKIN;

  useEffect(() => {
    const el = kutu.current;
    if (!gercek || onay !== "kabul" || !el || itildi.current) return;
    const io = new IntersectionObserver((g) => {
      if (!g.some((x) => x.isIntersecting) || itildi.current) return;
      itildi.current = true; io.disconnect();
      betigiYukle();
      try { ((window as unknown as { adsbygoogle?: object[] }).adsbygoogle ??= []).push({}); } catch { /* engellendi */ }
    }, { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [gercek, onay]);

  if (!acik || (gercek && onay === "gerekli")) return null;
  const [m, d] = YUKSEKLIK[yer];
  const yan = yer === "yan";
  const icerik = (
    <aside aria-label={AD[yer]} data-reklam-yer={yer} className={`reklam yazdirma ${yan ? "" : "my-6"}`}
      style={{ "--reklam-m": `${m}px`, "--reklam-d": `${d}px` } as CSSProperties}>
      <p className="mb-1 font-mono text-[11px] tracking-wide text-soluk uppercase">Reklam</p>
      {REKLAM_ONIZLEME
        ? <div className="reklam-kutu flex items-center justify-center rounded-md border border-dashed border-cizgi-koyu bg-kart-2 p-3 text-center text-sm text-soluk">
            {AD[yer]} · {yan ? "300×600" : m === d ? `${m} px` : `${m} / ${d} px`}</div>
        : <div className="reklam-kutu overflow-hidden">
            <ins ref={kutu} className="adsbygoogle" style={{ display: "block", width: yan ? 300 : "100%", height: "100%" }}
              data-ad-client={REKLAM_ISTEMCI} data-ad-slot={reklamSlotu(yer)}
              {...(yan ? {} : { "data-ad-format": "auto", "data-full-width-responsive": "false" })} />
          </div>}
    </aside>
  );
  return li ? <li className="col-span-full list-none">{icerik}</li> : icerik;
}
