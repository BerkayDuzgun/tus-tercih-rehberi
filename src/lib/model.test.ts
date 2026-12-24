// Çalıştırma: npm test (node --test --experimental-strip-types)
// model.ts dinamik içe aktarılır; tür denetimi `typeof import("./model")` ile korunur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type M = typeof import("./model");
const m: M = await import(new URL("./model.ts", import.meta.url).href);
const j = (ad: string) => JSON.parse(readFileSync(new URL(`../../data/json/${ad}`, import.meta.url), "utf-8"));

const ham = {
  kontenjan: { "2026/2": j("kontenjan-2026-2.json").programlar, "2026/1": j("kontenjan-2026-1.json").programlar },
  sonuc: Object.fromEntries(m.DONEMLER.map((d) => [d, j(`sonuc-${d.replace("/", "-")}.json`).programlar])),
  ek: Object.fromEntries(m.EK_DONEMLER.map((d) => [d, j(`sonuc-${d.replace("/", "-").replace(" ", "-")}.json`).programlar])),
} as Parameters<M["programlariKur"]>[0];
const ps = m.programlariKur(ham);

test("slugla Türkçe harfleri ASCII'ye çevirir", () => {
  assert.equal(m.slugla("ÇOCUK SAĞLIĞI VE HASTALIKLARI"), "cocuk-sagligi-ve-hastaliklari");
  assert.equal(m.slugla("İçişleri Bakanlığı"), "icisleri-bakanligi");
  assert.equal(m.slugla("T.C. Sağlık Bakanlığı Adana Şehir Hastanesi"), "t-c-saglik-bakanligi-adana-sehir-hastanesi");
});

test("2026/2 kontenjan tablosundaki her programın tekrarsız adresi var", () => {
  assert.equal(ps.length, 2941);
  assert.equal(new Set(ps.map((p) => p.slug)).size, ps.length);
  for (const p of ps) assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("EAH ve KKTC olarak iki kez açılan program ayrı adres alır", () => {
  const ikiz = ps.filter((p) => p.kurum.includes("Atatürk Sanatoryum") && p.alan === "GÖĞÜS HASTALIKLARI" && !p.ybu);
  assert.equal(ikiz.length, 2);
  assert.notEqual(ikiz[0]!.slug, ikiz[1]!.slug);
  assert.ok(ikiz.some((p) => p.slug.endsWith("-kktc")));
});

test("2026/2 sonucu kod üzerinden doğru satıra bağlanır", () => {
  const p = ps.find((x) => x.kod === "500000101")!; // Adana Şehir Hastanesi / ACİL TIP (belge s.1)
  assert.equal(p.ad, "T.C. Sağlık Bakanlığı Adana Şehir Hastanesi/ACİL TIP");
  const g = p.gecmis[0]!;
  assert.ok(g.eslesti);
  if (g.eslesti) { assert.equal(g.kontenjan, 3); assert.equal(g.yerlesen, 3); assert.equal(g.enKucuk, 46.56341); assert.equal(g.enBuyuk, 48.17829); }
});

test("eşleşen önceki dönem satırları aynı program adını taşır", () => {
  const ad261 = new Map(ham.sonuc["2026/1"].map((s) => [s.kod, s.ad]));
  const kod261 = new Map(ham.kontenjan["2026/1"].map((k) => [m.anahtar(k), k.kod]));
  const k262 = new Map(ham.kontenjan["2026/2"].map((k) => [k.kod, k]));
  let eslesen = 0;
  for (const p of ps) {
    if (!p.gecmis[1]!.eslesti) continue;
    eslesen++;
    // 2026/1 satırını tam anahtarla bulduk; o dönemin sonuç adı bugünkü adla aynı olmalı
    assert.equal(ad261.get(kod261.get(m.anahtar(k262.get(p.kod)!))!), p.ad);
  }
  assert.ok(eslesen > 2000, `2026/1 eşleşen ${eslesen}`);
});

test("2025 eşleşmesi yalnızca ad + tür tekse yapılır", () => {
  for (const d of ["2025/2", "2025/1"] as const) {
    const sayac = new Map<string, number>();
    for (const s of ham.sonuc[d]) sayac.set(s.ad + "|" + s.kontenjanTuru, (sayac.get(s.ad + "|" + s.kontenjanTuru) ?? 0) + 1);
    for (const p of ps) {
      const g = p.gecmis.find((x) => x.donem === d)!;
      const n = sayac.get(p.ad + "|" + (p.ybu ? "Yabancı Uyruklu" : "Genel")) ?? 0;
      if (g.eslesti) assert.equal(n, 1);
      else assert.equal(g.neden, n === 0 ? "yok" : n > 1 ? "belirsiz" : "belirsiz");
    }
  }
});

test("dal adı program adının son parçasıdır ve kontenjan tablosundaki dallardan biridir", () => {
  const dallar = new Set(ps.map((p) => p.alan));
  for (const d of m.DONEMLER) {
    const bilinmeyen = (ham.sonuc[d] as { ad: string }[]).map((s) => m.addanAlan(s.ad)).filter((a) => !dallar.has(a));
    assert.ok(bilinmeyen.length <= 5, `${d}: ${[...new Set(bilinmeyen)].join(", ")}`);
  }
});

test("dönem özeti belge toplamlarıyla aynı", () => {
  const o = m.donemOzeti("2026/2", ham.sonuc["2026/2"]);
  assert.deepEqual([o.program, o.kontenjan, o.yerlesen, o.bos], [2941, 8637, 7625, 1013]);
  assert.equal(m.ortanca([3, 1, 2]), 2);
  assert.equal(m.ortanca([4, 1, 2, 3]), 2.5);
  assert.equal(m.ortanca([]), null);
});

test("kurum sayfası başlıkları ≤60 karakter ve birbirinden farklı", () => {
  const SINIR = 60 - " – Uzmanlık Yolu".length;
  const adlar = [...new Set(ps.map((p) => m.kurumKisa(p.kurum)))];
  const basliklar = adlar.map((a) => m.kurumBasligi(a, SINIR));
  for (const b of basliklar) assert.ok(b.length <= SINIR, b);
  const yinelenen = basliklar.filter((b, i) => basliklar.indexOf(b) !== i);
  assert.deepEqual(yinelenen, []);
  assert.equal(m.kurumBasligi("İstanbul Üniversitesi-Cerrahpaşa Cerrahpaşa Tıp Fakültesi", SINIR), "İÜC Cerrahpaşa Tıp Fakültesi TUS kontenjanları".length <= SINIR ? "İÜC Cerrahpaşa Tıp Fakültesi TUS kontenjanları" : "İÜC Cerrahpaşa Tıp Fakültesi TUS");
});

test("ek yerleştirme satırları aynı dönemin koduyla bağlanır, eşleşmeyen dönemde ek satırı olmaz", () => {
  const ek262 = new Map(ham.ek["2026/2 ek"].map((s) => [s.kod, s]));
  const ek261 = new Map(ham.ek["2026/1 ek"].map((s) => [s.kod, s]));
  let n262 = 0, n261 = 0;
  for (const p of ps) {
    for (const e of p.ek) {
      if (e.donem === "2026/2 ek") {
        n262++;
        assert.equal(ek262.get(p.kod)?.kontenjan, e.kontenjan);
      } else {
        n261++;
        const g = p.gecmis.find((x) => x.donem === "2026/1");
        assert.ok(g && g.eslesti, `${p.slug}: 2026/1 eşleşmeden 2026/1 ek satırı`);
      }
    }
  }
  assert.equal(n262, ham.ek["2026/2 ek"].length, "2026/2 ek satırlarının hepsi güncel programa bağlanmalı");
  assert.ok(n261 > 0 && n261 <= ek261.size);
});

test("dal özeti: boş oranı ve uç programlar belgedeki satırlardan", () => {
  assert.equal(m.bosOrani({ kontenjan: 200, bos: 50 }), 25);
  assert.equal(m.bosOrani({ kontenjan: 0, bos: 0 }), null);
  const satir = (ad: string, enKucuk: number | null, kontenjanTuru = "Genel") =>
    ({ kod: ad, ad, kontenjanTuru, kontenjan: 1, yerlesen: enKucuk === null ? 0 : 1, bos: enKucuk === null ? 1 : 0, enKucuk, enBuyuk: enKucuk, birlikte: false, sayfa: 1 });
  const u = m.uclar([satir("a", 50), satir("b", 60), satir("c", null), satir("d", 70), satir("e", 80, "Yabancı Uyruklu"), satir("f", 55)]);
  assert.deepEqual(u.yuksek.map((x) => x.ad), ["d", "b", "f"]);
  assert.deepEqual(u.dusuk.map((x) => x.ad), ["a"], "4 puanlı programda düşük listesi yüksek listesiyle çakışmaz");
  const tum = ham.sonuc["2026/2"].filter((s) => m.addanAlan(s.ad) === "ACİL TIP");
  const o = m.donemOzeti("2026/2", tum);
  const v = m.uclar(tum);
  assert.equal(v.yuksek[0]!.enKucuk, Math.max(...tum.filter((s) => s.kontenjanTuru === "Genel" && s.enKucuk !== null).map((s) => s.enKucuk!)));
  assert.ok(o.tabanEnYuksek! >= v.yuksek[0]!.enKucuk && o.enDusuk! <= v.dusuk[0]!.enKucuk);
});

test("program adresinden kurum parçası: en uzun önek her programda doğru kurumu verir", () => {
  const kurumlar = [...new Set(ps.map((p) => m.slugla(m.kurumKisa(p.kurum))))];
  for (const p of ps) assert.equal(m.kurumAdayi(p.slug, kurumlar)[0], m.slugla(m.kurumKisa(p.kurum)), p.slug);
});

test("dalda sırası: aynı dal, puan türü ve kontenjan türündeki puanlı programlar arasında", () => {
  const p = ps.find((x) => x.dalda && x.dalda.toplam > 5)!;
  const es = ps.filter((x) => x.alan === p.alan && x.puanTuru === p.puanTuru && x.ybu === p.ybu && m.sonTaban(x) !== null);
  assert.equal(p.dalda!.toplam, es.length);
  assert.equal(p.dalda!.sira, es.filter((x) => m.sonTaban(x)! > m.sonTaban(p)!).length + 1);
  assert.ok(ps.every((x) => (m.sonTaban(x) === null) === (x.dalda === null)));
});
