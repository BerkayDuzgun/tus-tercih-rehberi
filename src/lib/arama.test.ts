import { test } from "node:test";
import assert from "node:assert/strict";

type M = typeof import("./arama");
const m: M = await import(new URL("./arama.ts", import.meta.url).href);

test("katla Türkçe harfleri ve büyük harfi eşler", () => {
  assert.equal(m.katla("GÖĞÜS HASTALIKLARI"), "gogus hastaliklari");
  assert.equal(m.katla("İSTANBUL"), "istanbul");
  assert.equal(m.katla("Çocuk Sağlığı"), "cocuk sagligi");
});

test("durum: puan türüne göre karşılaştırır ve sınırda uyarır", () => {
  const p = { puanTuru: "K" as const, taban: 60 };
  assert.equal(m.durum(p, null, 70), null); // K programı, yalnız T girildi
  assert.equal(m.durum(p, 61.5, null), "uzerinde");
  assert.equal(m.durum(p, 60.4, null), "sinirda");
  assert.equal(m.durum(p, 59.2, null), "sinirda");
  assert.equal(m.durum(p, 58.9, null), "altinda");
  assert.equal(m.durum({ puanTuru: "T", taban: null }, null, 50), "bos");
});
