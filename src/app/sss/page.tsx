import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta("Sık sorulanlar – Uzmanlık Yolu", "Uzmanlık Yolu'nun ne olduğu, verilerin kaynağı, tercihlerin nerede yapıldığı ve bilgilerinizin nasıl saklandığı.", "/sss/");

/**
 * SSS iskeleti (Faz 0): yalnızca sitenin kendisiyle ilgili sorular. TUS kuralları, puan hesabı ve kontenjanlarla
 * ilgili sorular, yanıtları resmî kılavuzdan sayfa numarasıyla doğrulandıktan sonra (Faz 2) eklenir.
 */
const SORULAR: readonly (readonly [string, string])[] = [
  ["Uzmanlık Yolu resmî bir ÖSYM sitesi mi?",
    `Hayır. ${SITE.name} bağımsız bir bilgi aracıdır; ÖSYM, Sağlık Bakanlığı veya eğitim kurumlarıyla resmî bağı yoktur. Kesin bilgi için her zaman ÖSYM'nin yayımladığı kılavuzu esas alın.`],
  ["Tercihimi bu sitede yapabilir miyim?",
    "Hayır. TUS tercihleri yalnızca ÖSYM'nin Aday İşlemleri Sistemi üzerinden, ilan edilen tercih süresi içinde yapılır. Bu sitede hazırlayacağınız liste hiçbir kuruma gönderilmez; yalnızca hazırlık taslağıdır."],
  ["Veriler nereden geliyor?",
    "Kadro ve kontenjan bilgileri ÖSYM'nin TUS tercih kılavuzundaki tablolardan, puanlar ÖSYM'nin yerleştirme sonuçlarına ilişkin yayımladığı en küçük ve en büyük puan tablolarından aktarılır. Kullanılan her belge, veriler yayımlandığında hakkında sayfasında dönemiyle birlikte listelenir."],
  ["Bilgilerim saklanıyor mu?",
    "Sitede gireceğiniz puan, süzgeç seçimleri ve tercih taslağı yalnızca tarayıcınızın yerel depolamasında tutulur; sunucuya gönderilmez ve hesap açmanız gerekmez."],
  ["Bir hata görürsem ne yapmalıyım?",
    "İletişim sayfasındaki yolla dönem, kadro kodu ve kılavuzdaki doğru değeri bildirebilirsiniz. Bildirim resmî belgeyle karşılaştırılır; doğrulanırsa veri düzeltilir."],
];

const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: SORULAR.map(([s, y]) => ({ "@type": "Question", name: s, acceptedAnswer: { "@type": "Answer", text: y } })) };

export default function Sayfa() {
  return (
    <article className="yazi">
      <JsonLd veri={ld} />
      <h1>Sık sorulanlar</h1>
      <p className="etiket -mt-1">Uzmanlık Yolu hakkında</p>
      {SORULAR.map(([s, y]) => <section key={s}><h2>{s}</h2><p>{y}</p></section>)}
      <p className="mt-6">Başka bir sorunuz varsa <Link href="/iletisim/">iletişim sayfasından</Link> yazabilirsiniz.</p>
      <AdSlot yer="icerik" />
    </article>
  );
}
