import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { kirinti, pageMeta } from "@/lib/site";
import { veri } from "@/lib/veri";

const YOL = "/rehber/tus-tercih-kurallari/";
export const metadata = pageMeta("TUS tercih kuralları ve kısaltmalar – Uzmanlık Yolu",
  "TUS'ta en fazla 30 tercih, kontenjan türleri, eşit puanda öncelik, özel koşullar ve EAH, ÜNİ, KKTC, YBU kısaltmaları; ÖSYM kılavuzuna göre.", YOL);

export default function Sayfa() {
  const { kisaltmalar: k, kaynak, puan } = veri();
  return (
    <article className="yazi">
      <JsonLd veri={kirinti([["Ana sayfa", "/"], ["Rehber", "/rehber/"], ["TUS tercih kuralları", YOL]])} />
      <h1>TUS tercih kuralları</h1>
      <p>Bu sayfadaki maddeler 2026-TUS 2. Dönem Başvuru Kılavuzunun 5. bölümünden ve tercih kılavuzundan özetlenmiştir. Madde numaraları kılavuzdakidir; yeni dönemde kuralları o dönemin kılavuzundan doğrulayın.</p>

      <h2>Tercih sayısı ve sırası</h2>
      <ul>
        <li>Adaylar <strong>en fazla 30 tercih</strong> yapabilir; tercih haklarının hepsini kullanmak zorunda değildir (md. 5.7).</li>
        <li>Yerleştirmede, yeterli puan alınması koşuluyla <strong>tercih sırası da önem kazanır</strong>; programları en çok istediğinizden başlayarak sıralamanız yararınızadır (md. 5.7).</li>
        <li>Tercihler bireysel olarak internetten yapılır; yanlışlıkla girilen program, tercih edilmiş gibi işlem görür (md. 5.7).</li>
        <li>Puan eşitliğinde, uzmanlık dalını daha üst tercihinde gösterene öncelik verilir. Puanı ve tercih sırası aynı olan adaylar programa <strong>birlikte yerleştirilir</strong> (md. 5.8); bu yüzden puan tablosunda yerleşen sayısı kontenjanı aşan satırlar vardır.</li>
      </ul>

      <h2>Baraj ve puan türü</h2>
      <p>Her dalın hangi puanla (K ya da T) seçtiği kontenjan tablosunda gösterilir; ilgili puanı {puan.baraj} ve üzeri olanlar arasından seçme yapılır (md. 5.5). Ayrıntı: <Link prefetch={false} href="/rehber/tus-puani-nasil-hesaplanir/">TUS puanı nasıl hesaplanır?</Link></p>

      <h2>Kontenjan türleri</h2>
      <ul>
        <li>T.C. uyruklu adaylar ve T.C. uyruğunun yanında yabancı uyruğu da olanlar yalnızca <strong>genel kontenjanları</strong> tercih edebilir (md. 5.7).</li>
        <li>Yabancı uyruklu adaylar yabancı uyruklu (YBU) kontenjanları tercih eder; uyruğundan biri T.C. olanlar bu kontenjanları tercih edemez (md. 5.7 ve tercih kılavuzu).</li>
        <li>Mavi kartlı, KKTC uyruklu ve Türk soylu yabancı adaylar için ayrı kurallar vardır (md. 5.7, bentler 3–5).</li>
      </ul>

      <h2>Özel koşullar</h2>
      <p>Özel koşullar, programda eğitim yapabilmek için kurumların belirlediği, yazılı sınavla ölçülemeyen niteliklerdir. Gerekli nitelikleri taşımadan bir programı tercih edip yerleşen adaylar programca kabul edilmez ve yerleştirmeden doğan haklarını yitirir (md. 5.7). Her programın sayfasında, kontenjan tablosunda gösterilen “Bk.” maddelerinin tam metni yer alır.</p>

      <h2>Yabancı dil</h2>
      <p>Yerleştirme ve ek yerleştirme için yabancı dil yeterliliği aranır; yeterliliği sağlamayanların yerleştirmesi yapılsa bile ataması yapılmaz (md. 5.3). Muafiyet bilgisi tercih aşamasında kontrol edilir (md. 5.6).</p>

      <AdSlot yer="icerik" />

      <h2>Kontenjan tablosundaki kısaltmalar</h2>
      <h3 className="mt-4 font-bold">Tür</h3>
      <dl className="mt-2 grid gap-2">
        {Object.entries(k.tur).map(([a, t]) => <div key={a} className="grid gap-1 sm:grid-cols-[10rem_1fr]"><dt className="font-mono font-semibold">{a}</dt><dd>{t}</dd></div>)}
      </dl>
      <h3 className="mt-4 font-bold">Sınıf</h3>
      <dl className="mt-2 grid gap-2">
        {Object.entries(k.sinif).map(([a, t]) => <div key={a} className="grid gap-1 sm:grid-cols-[10rem_1fr]"><dt className="font-mono font-semibold">{a}</dt><dd>{t}</dd></div>)}
      </dl>

      <h2>Kaynak</h2>
      <p>2026-TUS 2. Dönem Başvuru Kılavuzu, md. 5.3–5.8; <a href={kaynak.ozel.url} rel="noopener">2026-TUS 2. Dönem tercih kılavuzu</a>; kısaltmalar: <a href={kaynak.kontenjan.url} rel="noopener">kontenjan tablosu</a>, “Tanım ve kısaltmalar” sayfası (ÖSYM).</p>
    </article>
  );
}
