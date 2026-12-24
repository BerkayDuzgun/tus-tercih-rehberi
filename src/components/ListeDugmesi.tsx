"use client";
import { useState } from "react";
import { listeyeEkle, listedenCikar, TERCIH_SINIRI, useListe } from "@/lib/store";

/** Programı tercih taslağına ekler ya da çıkarır. ad: ekran okuyucu için programın adı */
export function ListeDugmesi({ slug, ad, kucuk = false }: { slug: string; ad: string; kucuk?: boolean }) {
  const liste = useListe();
  const [dolu, setDolu] = useState(false);
  const var_ = liste.includes(slug);
  const sinif = kucuk ? "min-h-11 px-3 text-xs" : "";
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        aria-pressed={var_}
        onClick={() => { if (var_) { listedenCikar(slug); setDolu(false); } else setDolu(!listeyeEkle(slug)); }}
        className={`${var_ ? "dg-ana" : "dg-sade"} ${sinif}`}
      >
        {var_ ? "Taslakta ✓" : "Taslağa ekle"}<span className="sr-only">{` – ${ad}`}</span>
      </button>
      {dolu && <span role="status" className="text-xs text-mercan">Taslak dolu ({TERCIH_SINIRI} tercih).</span>}
    </span>
  );
}
