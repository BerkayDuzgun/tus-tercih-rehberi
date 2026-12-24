// Uzmanlık Yolu amblemi: "Yol" ailesinin (Lise Yolu, Üniversite Yolu, Kadro Yolu) "iki yüz ve aralarında yol"
// geometrisinin TUS yorumu. İki yüz ufka doğru daralan bir yol çizer: tabanda geniş, yukarıda dar (uzmanlaşma,
// tek alana odaklanma). Yolun bittiği yerde mercan bir hedef noktası durur. Haç, yılan veya hilal gibi korunan
// ya da kurumlara ait sağlık simgeleri bilerek kullanılmadı.
// Geometri 32 birimlik viewBox'ta elle yazıldı; public/favicon.svg ve simge üretim betiği aynı yolları kullanır:
// burayı değiştirirsen onları da güncelle.

type Ton = "acik" | "koyu";

export const AMBLEM_VIEWBOX = "0 0 32 32";
export const AMBLEM_PARCALARI = [
  { tur: "path", d: "M3 27L12 27L14.8 9.5L12.6 9.5Z", rol: "ana" }, // sol yüz
  { tur: "path", d: "M29 27L20 27L17.2 9.5L19.4 9.5Z", rol: "ikinci" }, // sağ yüz
  { tur: "circle", cx: 16, cy: 5.2, r: 2.5, rol: "vurgu" }, // hedef
] as const;

export const AMBLEM_RENK: Record<Ton, { ana: string; ikinci: string; vurgu: string }> = {
  acik: { ana: "#0B4F6C", ikinci: "#3F8CAE", vurgu: "#C2410C" },
  koyu: { ana: "#F4F7F9", ikinci: "#8CC9DE", vurgu: "#F08A5D" },
};

function Amblem({ ton, boyut, className = "" }: { ton: Ton; boyut: number; className?: string }) {
  const r = AMBLEM_RENK[ton];
  return (
    <svg viewBox={AMBLEM_VIEWBOX} width={boyut} height={boyut} aria-hidden="true" focusable="false" className={`shrink-0 ${className}`}>
      {AMBLEM_PARCALARI.map((p) => p.tur === "path"
        ? <path key={p.d} d={p.d} fill={r[p.rol]} />
        : <circle key="hedef" cx={p.cx} cy={p.cy} r={p.r} fill={r[p.rol]} />)}
    </svg>
  );
}

/** Amblem + yazı. Tek başına amblem süstür; erişilebilir adı çevreleyen bağlantı/öğe verir. */
export function BrandLogo({ tur = "tam", ton = "acik", boyut = 30, className = "" }: {
  tur?: "tam" | "amblem"; ton?: Ton; boyut?: number; className?: string;
}) {
  if (tur === "amblem") return <Amblem ton={ton} boyut={boyut} className={className} />;
  const koyu = ton === "koyu";
  return (
    <span className={`inline-flex shrink-0 items-center whitespace-nowrap ${className}`} style={{ gap: Math.round(boyut * 0.25) }}>
      <Amblem ton={ton} boyut={boyut} />
      {/* flex içindeki {" "} görünmez; ekran okuyucu ve axe metni "Uzmanlık Yolu TUS" diye okur (WCAG 2.5.3) */}
      <span className="inline-flex items-baseline" style={{ gap: Math.round(boyut * 0.22) }}>
        <span className="font-sans font-extrabold leading-none tracking-[-0.025em]"
          style={{ fontSize: Math.round(boyut * 0.62), color: koyu ? "#F4F7F9" : "#0B4F6C" }}>Uzmanlık Yolu</span>{" "}
        <span className={`rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none tracking-[0.08em] ${
          koyu ? "bg-[#F08A5D]/20 text-[#F6B08F]" : "bg-[#FBEDE6] text-[#B23C0B]"}`}>TUS</span>
      </span>
    </span>
  );
}
