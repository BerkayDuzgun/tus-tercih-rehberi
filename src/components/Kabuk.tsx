"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandLogo";
import { reklamReddiniIsle } from "@/lib/reklam";
import { SITE } from "@/lib/site";
import { useListe, useOnay, yaz } from "@/lib/store";

/** Üst menü: [adres, ad, dar ekranda kısa ad]. Arama ana sayfadadır (logo). */
const MENU = [["/dal/", "Uzmanlık dalları", "Dallar"], ["/rehber/", "Rehber", "Rehber"]] as const;

/**
 * Açık başlık: beyaz şerit, altta ince çizgi, etkin bağlantıda mercan alt çizgi.
 * Kadro Yolu'nun koyu marka bandından bilerek ayrışır (Yenileme 17: görünüm kopyalanmaz).
 */
export function UstCubuk() {
  const yol = usePathname();
  const n = useListe().length;
  const sinif = (etkin: boolean) => `gecis inline-flex min-h-14 items-center whitespace-nowrap border-b-2 px-2.5 text-sm font-semibold sm:px-3 ${etkin ? "border-mercan text-petrol" : "border-transparent text-soluk hover:text-petrol"}`;
  return (
    <header className="yazdirma border-b border-cizgi bg-kart">
      <div className="mx-auto flex max-w-7xl items-center gap-1 px-4">
        <Link prefetch={false} href="/" className="mr-auto flex min-h-14 min-w-11 items-center" aria-label="Uzmanlık Yolu TUS ana sayfa">
          {/* Tema başına bir logo; görünürlük sarmalayıcıda, çünkü logonun kendi inline-flex sınıfı "hidden"ı ezer */}
          {/* 480px altında yalnızca amblem: tam logo (184px) ve menü (219px) 440px altında sığmıyordu, menü öğeleri kırılıyordu (Y19 sonrası ölçüm) */}
          <span className="hidden min-[480px]:inline dark:!hidden"><BrandLogo tur="tam" boyut={28} /></span>
          <span className="hidden min-[480px]:dark:!inline"><BrandLogo tur="tam" ton="koyu" boyut={28} /></span>
          <span className="min-[480px]:hidden dark:hidden"><BrandLogo tur="amblem" boyut={30} /></span>
          <span className="hidden dark:inline min-[480px]:dark:!hidden"><BrandLogo tur="amblem" ton="koyu" boyut={30} /></span>
        </Link>
        <nav aria-label="Ana menü" className="flex">
          {MENU.map(([h, ad, kisa]) => (
            <Link key={h} prefetch={false} href={h} aria-current={yol === h ? "page" : undefined}
              className={sinif(yol.startsWith(h))}>{kisa === ad ? ad : <><span className="sm:hidden">{kisa}</span><span className="hidden sm:inline">{ad}</span></>}</Link>))}
          <Link prefetch={false} href="/tercihlerim/" aria-current={yol === "/tercihlerim/" ? "page" : undefined} className={sinif(yol === "/tercihlerim/")}>
            <span className="sm:hidden">Taslak</span><span className="hidden sm:inline">Taslağım</span>{" "}
            <span className="ml-1.5 inline-flex min-w-6 justify-center rounded-md bg-petrol-acik px-1.5 font-mono text-xs text-petrol">{n}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function CerezBandi() {
  // Bant HTML'de hazır gelir; yanıt vermiş kullanıcıda ilk boyamadan önce CSS ile gizlenir (CEREZ_BETIGI)
  const onay = useOnay();
  if (onay !== "bekliyor") return null;
  return (
    <div role="region" aria-label="Çerez bilgilendirmesi" data-cerez-bandi className="yazdirma fixed inset-x-0 bottom-0 z-40 border-t-2 border-petrol bg-kart px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1">
        <p className="min-w-[min(100%,18rem)] flex-1 text-sm">{SITE.adClient
          ? "Google reklam çerezleri yalnızca onayınızla kullanılır; reddederseniz reklam betiği hiç yüklenmez."
          : "Girdiğiniz bilgiler bu cihazda kalır; izleme çerezi kullanılmaz."}</p>
        <div className="ml-auto flex items-center gap-2">
          <Link className="inline-flex min-h-11 items-center px-1 text-sm underline underline-offset-4" prefetch={false} href="/cerez-politikasi/">Çerez politikası</Link>
          {SITE.adClient
            ? <><button className="dg-sade" onClick={() => { reklamReddiniIsle(true); yaz("cerez", "gerekli"); }}>Reddet</button>
              <button className="dg-ana" onClick={() => { reklamReddiniIsle(false); yaz("cerez", "kabul"); }}>Kabul et</button></>
            : <button className="dg-ana" onClick={() => yaz("cerez", "gerekli")}>Tamam</button>}
        </div>
      </div>
    </div>
  );
}

export function OnayiSifirla() {
  return <button className="dg-sade" onClick={() => { yaz("cerez", "bekliyor"); location.reload(); }}>Çerez tercihimi yeniden sor</button>;
}
