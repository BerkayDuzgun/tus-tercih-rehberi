// Çalıştırma: npm test. ÖSYM belge adresinden yayım tarihi (Kaynaklar bölümü) ve gerçek kaynak adresleri
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type M = typeof import("./bicim");
const m: M = await import(new URL("./bicim.ts", import.meta.url).href);

test("yeni biçim adres yalnız ayı verir; sondaki sayı dizisi yıl sanılmaz", () => {
  assert.equal(m.yayimTarihi("https://dokuman.osym.gov.tr/web/2026/12/lisans-mezunlari-cin-nitelik-kodlari-yas7q7-16152004.pdf"), "Aralık 2026");
  assert.equal(m.yayimTarihi("https://dokuman.osym.gov.tr/web/2026/9/genel-bilgiler-temel-lke-ve-kurallar-oy59j5-29153248.pdf"), "Eylül 2026");
});

test("eski biçim adres tam günü verir (ggaayyyy)", () => {
  assert.equal(m.yayimTarihi("https://dokuman.osym.gov.tr/pdfdokuman/2026/TUSDONEM-1/YERLESTIRME/SB/minmax_ts1d21052026.pdf"), "21.05.2026");
  assert.equal(m.yayimTarihi("https://dokuman.osym.gov.tr/pdfdokuman/2025/TUSDONEM-1/TERCIH/minmax03062025.pdf"), "03.06.2025");
});

test("tarih yoksa ya da geçersizse tire", () => {
  assert.equal(m.yayimTarihi("https://www.osym.gov.tr/TR,8797/takvim.html"), m.TIRE);
  assert.equal(m.yayimTarihi("https://x/belge99132026.pdf"), m.TIRE);
});

test("KAYNAKLAR.txt'teki her ÖSYM belgesinin yayım tarihi okunur", () => {
  const satirlar = readFileSync(new URL("../../data/raw/KAYNAKLAR.txt", import.meta.url), "utf8").split(/\r?\n/).filter((s) => s.includes(".pdf <- "));
  assert.ok(satirlar.length >= 10);
  for (const s of satirlar) assert.notEqual(m.yayimTarihi(s.split(" <- ")[1]!.trim()), m.TIRE, s);
});
