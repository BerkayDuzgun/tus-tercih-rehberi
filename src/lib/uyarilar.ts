/**
 * Tercih taslağı uyarıları: kurala dayalı, kaynaklı saf işlevler (uyarilar.test.ts).
 *
 * Yerleştirme ilkesi (2026-TUS 2. Dönem Başvuru Kılavuzu): adaylar puanlarına, tercih sıralarına ve
 * programların kontenjanlarına göre yerleştirilir (md. 5.2); yeterli puan alınması koşuluyla tercih sırası da
 * önem kazanır, bu yüzden programlar en çok istenenden başlayarak sıralanmalıdır (md. 5.7). Baraj: ilgili puanı
 * 45'ten düşük olanlar o puan türüyle öğrenci alan programların yerleştirmesine dahil edilmez (md. 5.5).
 *
 * Puan karşılaştırmaları geçmiş dönemin (2026/2) en küçük puanına göredir; hiçbiri kesin değildir.
 */
import { durum } from "./arama.ts";
import { BARAJ } from "./sabit.ts";

export type TaslakSatiri = { slug: string; dal: string; kurum: string; tur: string; puanTuru: "K" | "T"; ybu: boolean; taban: number | null };
export type UyariTuru = "sira" | "puanTuru" | "baraj" | "kisitli" | "iddiali";
export type Uyari = {
  tur: UyariTuru;
  /** İlgili tercih sıraları (1'den başlar) */
  sira: number[];
  mesaj: string;
  kaynak: string;
};

export const UYARI_NOTU = "Kesin değil: geçmiş dönem (2026/2) en küçük puanına ve kılavuz kurallarına göre hazırlanmıştır.";

/** Kontenjan türüne göre tercih kısıtı olan türler; metin kılavuz maddesinden ve tablo lejantından */
export const KISITLI: Record<string, { kim: string; kaynak: string }> = {
  KKTC: { kim: "yalnızca KKTC uyruklu doktorlar", kaynak: "Kontenjan tablosu “Tanım ve kısaltmalar”; başvuru kılavuzu md. 5.7" },
  BNDH: { kim: "yalnızca KKTC uyruklu doktorlar (Dr. Burhan Nalbantoğlu Devlet Hastanesi)", kaynak: "Kontenjan tablosu “Tanım ve kısaltmalar”; başvuru kılavuzu md. 5.7" },
  MAP: { kim: "yalnızca kimlik bilgileri Milli Savunma Bakanlığınca ÖSYM'ye bildirilen Misafir Askeri Personel", kaynak: "Başvuru kılavuzu md. 5.11" },
  MSB: { kim: "yalnızca kimlik bilgileri Milli Savunma Bakanlığınca ÖSYM'ye iletilen askeri personel", kaynak: "Başvuru kılavuzu md. 5.10" },
  "İçişleri Bakanlığı": { kim: "yalnızca kimlik bilgileri İçişleri Bakanlığınca ÖSYM'ye iletilen askeri personel", kaynak: "Başvuru kılavuzu md. 5.10" },
};
const YBU = { kim: "yalnızca yabancı uyruklu adaylar (uyruğundan biri T.C. olanlar tercih edemez)", kaynak: "Başvuru kılavuzu md. 5.7" };

const listele = (xs: number[]) => { const n = xs.map((x) => `${x}.`); return n.length === 1 ? n[0]! : `${n.slice(0, -1).join(", ")} ve ${n[n.length - 1]}`; };

/**
 * Uyarılar, gösterim sırasıyla: baraj, puan türü, kısıtlı kontenjan, sıra, iddialı liste.
 * k, t: kullanıcının girdiği puanlar (yoksa null). Puan gerektiren uyarılar puan girilmemişse üretilmez.
 */
export function uyarilar(liste: TaslakSatiri[], k: number | null, t: number | null): Uyari[] {
  const u: Uyari[] = [];
  const puanOf = (x: TaslakSatiri) => (x.puanTuru === "K" ? k : t);
  const puanVar = k !== null || t !== null;

  // 1) Baraj (md. 5.5): girilen puan 45'in altında
  for (const pt of ["K", "T"] as const) {
    const p = pt === "K" ? k : t;
    if (p === null || p >= BARAJ) continue;
    const sira = liste.flatMap((x, i) => (x.puanTuru === pt ? [i + 1] : []));
    if (sira.length) u.push({
      tur: "baraj", sira,
      mesaj: `${pt} puanınız ${BARAJ}'in altında. ${pt} puanıyla öğrenci alan ${listele(sira)} ${sira.length > 1 ? "tercihlerinizin" : "tercihinizin"} yerleştirmesine dahil edilmezsiniz.`,
      kaynak: "Başvuru kılavuzu md. 5.5",
    });
  }

  // 2) Puan türü: yalnızca bir puan türü girilmiş, listede öteki türle seçen program var
  if (puanVar) {
    for (const pt of ["K", "T"] as const) {
      if ((pt === "K" ? k : t) !== null) continue;
      const sira = liste.flatMap((x, i) => (x.puanTuru === pt ? [i + 1] : []));
      if (sira.length) u.push({
        tur: "puanTuru", sira,
        mesaj: `${listele(sira)} ${sira.length > 1 ? "tercihleriniz" : "tercihiniz"} ${pt} puanıyla öğrenci alıyor; ${pt} puanınızı girmediğiniz için bu ${sira.length > 1 ? "programlar" : "program"} geçen dönemle karşılaştırılamadı. Puan türü uyuşmazsa yerleştirme o puanla yapılmaz.`,
        kaynak: "Başvuru kılavuzu md. 5.5; kontenjan tablosu “Puan Türü” sütunu",
      });
    }
  }

  // 3) Kısıtlı kontenjanlar: kimlerin tercih edebileceği
  const kisit = new Map<string, { kim: string; kaynak: string; sira: number[] }>();
  liste.forEach((x, i) => {
    const kural = x.ybu ? YBU : KISITLI[x.tur];
    if (!kural) return;
    const a = x.ybu ? "YBU" : x.tur;
    const g = kisit.get(a) ?? { ...kural, sira: [] };
    g.sira.push(i + 1);
    kisit.set(a, g);
  });
  for (const [a, g] of kisit) u.push({
    tur: "kisitli", sira: g.sira,
    mesaj: `${listele(g.sira)} ${g.sira.length > 1 ? "tercihleriniz" : "tercihiniz"} ${a} kontenjanı: ${g.kim} tercih edebilir. Bu koşulu taşımıyorsanız yerleşseniz bile atamanız yapılmaz ya da tercihiniz işleme alınmaz.`,
    kaynak: g.kaynak,
  });

  // Sıra ve iddialı liste için yalnızca herkesin tercih edebileceği (kısıtsız) programlar ve barajı geçen puanlar
  // karşılaştırılır: kısıtlı kontenjan "güvenli seçenek" sayılmaz, 45'in altındaki puanla öneri yapılmaz.
  const kisitli = (x: TaslakSatiri) => x.ybu || x.tur in KISITLI;
  const gecerliPuan = (x: TaslakSatiri) => { const p = puanOf(x); return p !== null && p >= BARAJ; };

  // 4) Sıra (md. 5.2, 5.7): aynı puan türünde, puanın geçen dönem en küçük puanının üzerinde kaldığı ("güvenli")
  //    bir program, en küçük puanı daha yüksek programların üstünde. Üstteki programa yerleşilirse alttakilere sıra
  //    gelmeyebilir. Her güvenli program için tek uyarı; alttaki programlar birlikte sayılır. Bir alttaki program
  //    yalnızca üstündeki ilk güvenli programın uyarısında geçer.
  const bildirilen = new Set<number>();
  liste.forEach((ust, i) => {
    if (kisitli(ust) || !gecerliPuan(ust) || ust.taban === null || durum(ust, k, t) !== "uzerinde") return;
    const altlar = liste.flatMap((alt, j) =>
      j > i && !bildirilen.has(j) && !kisitli(alt) && alt.puanTuru === ust.puanTuru && alt.taban !== null && alt.taban > ust.taban! ? [j + 1] : []);
    if (!altlar.length) return;
    altlar.forEach((n) => bildirilen.add(n - 1));
    const tek = altlar.length === 1;
    u.push({
      tur: "sira", sira: [i + 1, ...altlar],
      mesaj: `${i + 1}. tercihinizde (${ust.dal}, ${ust.kurum}) ${ust.puanTuru} puanınız geçen dönem en küçük puanının üzerinde; altındaki ${listele(altlar)} ${tek ? "tercihin" : "tercihlerin"} geçen dönem en küçük puanı daha yüksek. Üstteki programa yerleşirseniz ${tek ? "alttaki tercihe" : "bu tercihlere"} sıra gelmeyebilir. ${tek ? "Bu programı" : "Bunlardan birini"} daha çok istiyorsanız üste taşıyın.`,
      kaynak: "Başvuru kılavuzu md. 5.2 ve 5.7",
    });
  });

  // 5) Liste tümüyle iddialı: barajı geçen puanla karşılaştırılabilen kısıtsız program var, ama hiçbirinde puan
  //    geçen dönem en küçük puanının açıkça üzerinde değil
  const durumlar = liste.filter((x) => !kisitli(x) && gecerliPuan(x)).map((x) => durum(x, k, t));
  if (durumlar.some((d) => d !== null) && !durumlar.includes("uzerinde")) {
    u.push({
      tur: "iddiali", sira: [],
      mesaj: "Listenizde puanınızın geçen dönem en küçük puanının açıkça (1 puandan fazla) üzerinde kaldığı program yok: liste tümüyle iddialı. Geçen dönem en küçük puanı puanınızın altında kalan programlar eklemeyi düşünebilirsiniz. (Kısıtlı kontenjanlar bu değerlendirmeye katılmaz.)",
      kaynak: "Başvuru kılavuzu md. 5.2 ve 5.7; 2026/2 en küçük puanlar",
    });
  }
  return u;
}
