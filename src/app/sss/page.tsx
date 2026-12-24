import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta("Sık sorulanlar – Uzmanlık Yolu", "Uzmanlık Yolu'nun ne olduğu, verilerin kaynağı, tercihlerin nerede yapıldığı ve bilgilerinizin nasıl saklandığı.", "/sss/");

/** Yanıtlar resmî kılavuza (madde numarasıyla) ya da sitenin kendi işleyişine dayanır */
const SORULAR: readonly (readonly [string, string])[] = [
  ["Uzmanlık Yolu resmî bir ÖSYM sitesi mi?",
    `Hayır. ${SITE.name} bağımsız bir bilgi aracıdır; ÖSYM, Sağlık Bakanlığı veya eğitim kurumlarıyla resmî bağı yoktur. Kesin bilgi için her zaman ÖSYM'nin yayımladığı kılavuzu esas alın.`],
  ["Tercihimi bu sitede yapabilir miyim?",
    "Hayır. TUS tercihleri yalnızca ÖSYM'nin Aday İşlemleri Sistemi üzerinden, ilan edilen tercih süresi içinde yapılır. Bu sitede hazırlayacağınız liste hiçbir kuruma gönderilmez; yalnızca hazırlık taslağıdır."],
  ["Veriler nereden geliyor?",
    "Kontenjan bilgileri ÖSYM'nin 2026-TUS 2. Dönem uzmanlık öğrencisi kontenjanları tablosundan, puanlar ÖSYM'nin 2025/1, 2025/2, 2026/1 ve 2026/2 yerleştirmelerine ilişkin en küçük ve en büyük puan tablolarından aktarıldı. Belgelerin listesi ve bağlantıları hakkında sayfasındadır."],
  ["TUS'ta kaç tercih yapabilirim?",
    "En fazla 30. Tercih haklarının hepsini kullanmak zorunlu değildir (2026-TUS başvuru kılavuzu md. 5.7). Bu sitedeki tercih taslağı da 30 programla sınırlıdır."],
  ["Taban puan ne demek, “—” neden var?",
    "Sitede “taban”, ÖSYM tablosundaki en küçük puandır: o dönem programa yerleşen son adayın puanı. “—”, belgede değer olmadığını gösterir; çoğunlukla programa o dönem kimse yerleşmemiştir. Taban, sonraki dönem için kesin bir eşik değildir; kontenjan ve aday sayısı her dönem değişir."],
  ["Doğru ve yanlış sayımdan TUS puanımı hesaplayabilir miyim?",
    "Kesin olarak hayır. Puan, dönemin ağırlıklı puan ortalaması, standart sapması ve en büyük ağırlıklı puanına bağlıdır (başvuru kılavuzu md. 4.2) ve ÖSYM bunları yayımlamıyor. Arama ekranına ÖSYM sonuç belgenizdeki K veya T puanınızı girebilirsiniz; geçen dönemin en küçük puanıyla farkı 1 puandan azsa sonuç “sınırda, kesin değil” gösterilir."],
  ["Program kodu neden önceki dönemden farklı?",
    "ÖSYM program kodları dönemden döneme aynı programı göstermez. Bu yüzden geçmiş puanlar koda göre değil, kurum, il, dal, tür ve kontenjan türü gibi bilgilere göre eşleştirilir; güvenle eşleşmeyen dönem boş bırakılır."],
  ["Bilgilerim saklanıyor mu?",
    "Tercih taslağınız yalnızca tarayıcınızın yerel depolamasında tutulur ve sunucuya gönderilmez. Girdiğiniz puan ve süzgeçler, bağlantıyı paylaşabilmeniz için sayfa adresine yazılır. Hesap açmanız gerekmez; bu bilgiler hiçbir hesapla ilişkilendirilmez."],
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
