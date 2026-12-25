/**
 * JavaScript kapalıyken etkileşimli aracın yerine görünen not (JS açıkken <noscript> hiç çizilmez).
 * JS'siz okunabilen statik sayfalara yönlendirir. Yükleniyor yer tutucuları layout'taki noscript stiliyle (.js-gerek) gizlenir.
 */
export function JsGerekir({ arac, className = "" }: { arac: string; className?: string }) {
  const bag = "font-semibold text-petrol underline decoration-mercan/60 underline-offset-4";
  return (
    <noscript>
      <div className={`not ${className}`}>
        <p><strong>{arac} JavaScript gerektirir.</strong> Tarayıcınızda JavaScript&apos;i açın. JavaScript olmadan programları, kontenjanları ve en küçük puanları{" "}
          <a className={bag} href="/dal/">uzmanlık dalı</a>, <a className={bag} href="/il/">il</a> ve <a className={bag} href="/kurum/">kurum</a> sayfalarından okuyabilirsiniz.</p>
      </div>
    </noscript>
  );
}
