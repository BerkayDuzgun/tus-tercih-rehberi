// Çalıştırma: npm test. Taslak uyarı kuralları (kaynak: 2026-TUS 2. Dönem Başvuru Kılavuzu md. 5.2, 5.5, 5.7, 5.10, 5.11)
import { test } from "node:test";
import assert from "node:assert/strict";

type M = typeof import("./uyarilar");
const m: M = await import(new URL("./uyarilar.ts", import.meta.url).href);

type S = Parameters<M["uyarilar"]>[0][number];
const p = (slug: string, taban: number | null, o: Partial<S> = {}): S =>
  ({ slug, dal: "ACİL TIP", kurum: `Kurum ${slug}`, tur: "EAH", puanTuru: "K", ybu: false, taban, ...o });
const turler = (u: ReturnType<M["uyarilar"]>) => u.map((x) => x.tur);

test("puan girilmemişse yalnızca kısıtlı kontenjan uyarısı üretilir", () => {
  const u = m.uyarilar([p("a", 60), p("b", 50, { tur: "KKTC" }), p("c", 55, { puanTuru: "T" })], null, null);
  assert.deepEqual(turler(u), ["kisitli"]);
  assert.deepEqual(u[0]!.sira, [2]);
  assert.match(u[0]!.kaynak, /md\. 5\.7/);
});

test("sıra: güvenli tercih, tabanı daha yüksek tercihin üstündeyse uyarı (md. 5.2, 5.7)", () => {
  const u = m.uyarilar([p("guvenli", 50), p("iddiali", 62)], 60, null);
  const s = u.filter((x) => x.tur === "sira");
  assert.equal(s.length, 1);
  assert.deepEqual(s[0]!.sira, [1, 2]);
  assert.match(s[0]!.mesaj, /sıra gelmeyebilir/);
  assert.match(s[0]!.kaynak, /5\.2 ve 5\.7/);
});

test("sıra: doğru sıralı listede (yüksek taban üstte) uyarı yok; sınırdaki tercih güvenli sayılmaz", () => {
  assert.deepEqual(turler(m.uyarilar([p("a", 62), p("b", 50)], 60, null)), []);
  // 59,5 tabanlı programda fark 1'den küçük: "sınırda", güvenli değil → sıra uyarısı yok ama liste iddialı
  assert.deepEqual(turler(m.uyarilar([p("a", 59.5), p("b", 70)], 60, null)), ["iddiali"]);
});

test("sıra: güvenli program başına tek, gruplanmış uyarı; alttaki program yalnızca ilk güvenli programda", () => {
  const u = m.uyarilar([p("a", 48), p("b", 49), p("c", 70)], 60, null).filter((x) => x.tur === "sira");
  assert.deepEqual(u.map((x) => x.sira), [[1, 2, 3]]);
  assert.match(u[0]!.mesaj, /2\. ve 3\. tercihlerin/);
});

test("sıra: farklı puan türü ve kısıtlı kontenjanlar karşılaştırılmaz", () => {
  assert.deepEqual(m.uyarilar([p("a", 50), p("b", 70, { puanTuru: "T" })], 60, 60).filter((x) => x.tur === "sira"), []);
  assert.deepEqual(m.uyarilar([p("a", 50), p("b", 70, { ybu: true, tur: "YBU" })], 60, null).filter((x) => x.tur === "sira"), []);
  assert.deepEqual(m.uyarilar([p("a", 50, { tur: "KKTC" }), p("b", 70)], 60, null).filter((x) => x.tur === "sira"), []);
});

test("iddialı: 45'in altındaki puanla öneri yapılmaz; kısıtlı kontenjan güvenli sayılmaz", () => {
  assert.ok(!m.uyarilar([p("a", 70), p("b", 50)], 40, null).some((x) => x.tur === "iddiali"));
  assert.ok(m.uyarilar([p("a", 70), p("b", 50, { tur: "BNDH" })], 60, null).some((x) => x.tur === "iddiali"));
});

test("puan türü uyuşmazlığı: yalnızca K girilmiş, T ile seçen program var", () => {
  const u = m.uyarilar([p("a", 50), p("b", 52, { puanTuru: "T" })], 60, null);
  const x = u.find((y) => y.tur === "puanTuru")!;
  assert.deepEqual(x.sira, [2]);
  assert.match(x.mesaj, /T puanıyla/);
});

test("baraj: 45'in altındaki puan, o puan türündeki tercihler için uyarı (md. 5.5)", () => {
  const u = m.uyarilar([p("a", 50), p("b", 52, { puanTuru: "T" })], 44.9, 60);
  const x = u.find((y) => y.tur === "baraj")!;
  assert.deepEqual(x.sira, [1]);
  assert.match(x.mesaj, /1\. tercihinizin/);
  assert.match(x.kaynak, /md\. 5\.5/);
  assert.ok(!u.some((y) => y.tur === "baraj" && y.mesaj.startsWith("T")));
});

test("kısıtlı kontenjanlar: YBU, KKTC, BNDH, MAP, İçişleri; genel EAH/ÜNİ kısıtlı değil", () => {
  const u = m.uyarilar([
    p("a", 50, { ybu: true, tur: "YBU" }), p("b", 50, { tur: "BNDH" }), p("c", 50, { tur: "MAP" }),
    p("d", 50, { tur: "İçişleri Bakanlığı" }), p("e", 50, { tur: "ÜNİ" }), p("f", 50, { tur: "KKTC" }),
  ], null, null).filter((x) => x.tur === "kisitli");
  assert.deepEqual(u.map((x) => x.sira), [[1], [2], [3], [4], [6]]);
  assert.match(u.find((x) => x.sira[0] === 3)!.kaynak, /5\.11/);
  assert.match(u.find((x) => x.sira[0] === 4)!.kaynak, /5\.10/);
});

test("iddialı liste: karşılaştırılabilen hiçbir programda puan tabanın üzerinde değil", () => {
  assert.ok(turler(m.uyarilar([p("a", 70), p("b", null)], 60, null)).includes("iddiali"));
  assert.ok(!turler(m.uyarilar([p("a", 70), p("b", 55)], 60, null)).includes("iddiali"));
  // Yalnızca T puanlı programlar ve yalnızca K girilmişse karşılaştırma yok: iddialı denmez
  assert.ok(!turler(m.uyarilar([p("a", 70, { puanTuru: "T" })], 60, null)).includes("iddiali"));
  assert.deepEqual(m.uyarilar([], 60, 60), []);
});

test("not metni kesin olmadığını ve geçmiş döneme dayandığını söyler", () => {
  assert.match(m.UYARI_NOTU, /Kesin değil/);
  assert.match(m.UYARI_NOTU, /geçmiş dönem/);
});
