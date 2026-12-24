"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandLogo";
import { reklamReddiniIsle } from "@/lib/reklam";
import { SITE } from "@/lib/site";
import { useOnay, yaz } from "@/lib/store";

/** Üst menüdeki bağlantılar. Faz 2'de araç sayfaları (kadro ara, puan hesapla, tercihlerim) eklenecek. */
/** [adres, ad, dar ekranda kısa ad] */
const MENU = [["/sss/", "Sık sorulanlar", "SSS"], ["/hakkinda/", "Hakkında", "Hakkında"]] as const;

/**
 * Açık başlık: beyaz şerit, altta ince çizgi, etkin bağlantıda mercan alt çizgi.
 * Kadro Yolu'nun koyu marka bandından bilerek ayrışır (Yenileme 17: görünüm kopyalanmaz).
 */
export function UstCubuk() {
  const yol = usePathname();
  return (
    <header className="yazdirma border-b border-cizgi bg-kart">
      <div className="mx-auto flex max-w-7xl items-center gap-1 px-4">
        <Link prefetch={false} href="/" className="mr-auto flex min-h-14 items-center" aria-label="Uzmanlık Yolu TUS ana sayfa">
          {/* Tema başına bir logo; görünürlük sarmalayıcıda, çünkü logonun kendi inline-flex sınıfı "hidden"ı ezer */}
          <span className="dark:hidden"><BrandLogo tur="tam" boyut={28} /></span><span className="hidden dark:inline"><BrandLogo tur="tam" ton="koyu" boyut={28} /></span>
        </Link>
        <nav aria-label="Ana menü" className="flex">
          {MENU.map(([h, ad, kisa]) => (
            <Link key={h} prefetch={false} href={h} aria-current={yol === h ? "page" : undefined}
              className={`gecis inline-flex min-h-14 items-center border-b-2 px-2.5 text-sm font-semibold sm:px-3 ${yol === h ? "border-mercan text-petrol" : "border-transparent text-soluk hover:text-petrol"}`}>{kisa === ad ? ad : <><span className="sm:hidden">{kisa}</span><span className="hidden sm:inline">{ad}</span></>}</Link>))}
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
