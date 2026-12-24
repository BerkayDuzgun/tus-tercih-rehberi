/** AdSense yapılandırması: kimlikler yalnızca ortam değişkeninden gelir, koda yazılmaz (_ortak/REKLAM.md). */
export type ReklamYeri = "liste" | "sonuc" | "yan" | "icerik";

const istemciHam = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "";
const genelSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT || "";

/** Yalnızca "ca-pub-" + 16 hane biçimindeki kimlik geçerlidir; değilse reklam kapalı sayılır. */
export const REKLAM_ISTEMCI = /^ca-pub-\d{16}$/.test(istemciHam) ? istemciHam : "";
/** Önizleme: kimlik olmadan yerleşimi kesikli kutularla gösterir; betik yüklenmez. */
export const REKLAM_ONIZLEME = process.env.NEXT_PUBLIC_REKLAM_ONIZLEME === "1";
/** Gerçek reklam etkin mi (yasal metinler ve çerez bandı buna göre değişir) */
export const REKLAM_ETKIN = !!REKLAM_ISTEMCI && !REKLAM_ONIZLEME;

const SLOT: Record<ReklamYeri, string> = {
  liste: process.env.NEXT_PUBLIC_ADSENSE_SLOT_LISTE || genelSlot,
  sonuc: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SONUC || genelSlot,
  yan: process.env.NEXT_PUBLIC_ADSENSE_SLOT_YAN || genelSlot,
  icerik: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ICERIK || genelSlot,
};
export const reklamSlotu = (yer: ReklamYeri) => SLOT[yer];
/** Yer gerçekten çizilir mi: önizlemede her zaman, gerçekte yalnızca slot kimliği varsa */
export const yerAcik = (yer: ReklamYeri) => REKLAM_ONIZLEME || (REKLAM_ETKIN && !!SLOT[yer]);

/** Ayrılan yükseklik (px): mobil / masaüstü (≥768). Sabit olduğu için düzen kaymaz. */
export const YUKSEKLIK: Record<ReklamYeri, [number, number]> = { liste: [250, 280], sonuc: [280, 280], yan: [600, 600], icerik: [280, 280] };

/** Yerel depolama öneki (Yenileme 17: tus:) */
export const ONEK = "tus:";

/**
 * Reddedilmiş onayı ilk boyamadan önce <html data-reklam="kapali"> olarak işaretler;
 * böylece hidrasyondan sonra yer kaldırılırken düzen kaymaz. layout.tsx <head> içine yazılır.
 */
export const ONAY_BETIGI = `try{if(JSON.parse(localStorage.getItem("${ONEK}cerez"))==="gerekli")document.documentElement.dataset.reklam="kapali"}catch(e){}`;

export function reklamReddiniIsle(red: boolean) {
  if (red) document.documentElement.dataset.reklam = "kapali";
  else delete document.documentElement.dataset.reklam;
}

/** Çerez bandı HTML'de hazır gelir; daha önce yanıt verilmişse ilk boyamadan önce gizlenir */
export const CEREZ_BETIGI = `try{if(/^"(kabul|gerekli)"$/.test(localStorage.getItem("${ONEK}cerez")))document.documentElement.dataset.cerez="var"}catch(e){};`;
