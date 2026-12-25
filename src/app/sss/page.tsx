import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { SITE, pageMeta } from "@/lib/site";
import { gunYaz } from "@/lib/takvim";
import { veri } from "@/lib/veri";

const TAKVIM = veri().takvim;
const g = (s: string) => gunYaz(s, false);
const TAKVIM_SORU = "2027'de TUS ne zaman yapılacak?";

export const metadata = pageMeta("Sık sorulanlar – Uzmanlık Yolu", "TUS tercih sırası, 45 barajı, özel koşullar, ek yerleştirme ve taban puan; verilerin kaynağı ve bilgilerinizin nasıl saklandığı.", "/sss/");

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
  [TAKVIM_SORU,
    `ÖSYM sınav takvimine göre ${TAKVIM.oturumlar.map((o) => `${o.ad} sınavı ${g(o.sinav)} tarihinde yapılacak; başvurular ${g(o.basvuru[0])} ile ${g(o.basvuru[1])} arasında alınacak ve sonuç tarihi ${g(o.sonuc)}.`).join(" ")} Tercih tarihleri takvimde henüz yer almıyor.`],
  ["Puanım üstteki tercihime de yetiyorsa alttakine yerleşebilir miyim?",
    "Adaylar puanlarına, tercih sıralarına ve programların kontenjanlarına göre bilgisayarla yerleştirilir (2026-TUS başvuru kılavuzu md. 5.2). Yeterli puan alınması koşuluyla tercih sırası da önem kazanır; kılavuz bu yüzden programların en çok istenenden başlayarak sıralanmasını önerir (md. 5.7). Listenin üstündeki bir programa yerleşirseniz alttaki tercihlerinize sıra gelmez."],
  ["Puanım 45'in altındaysa tercih yapabilir miyim?",
    "Kontenjan tablolarındaki programlara, ilgili puanı 45 veya daha yüksek olanlar arasından seçme yapılır. Yerleştirmede esas alınacak puanı 45'ten düşük olan adaylar, o puan türüyle öğrenci alan programların yerleştirmesine dahil edilmez (md. 5.5). Her dalın K ya da T puanıyla mı seçtiği kontenjan tablosunda yazar."],
  ["Özel koşulu (Bk.) taşımadan tercih edersem ne olur?",
    "Özel koşullar, kurumların belirlediği ve yazılı sınavla ölçülemeyen niteliklerdir. Bu nitelikleri taşımadan bir programı tercih edip puanıyla yerleşen adaylar programca kabul edilmez ve yerleştirmeden doğan bütün haklarını yitirir (md. 5.7). Koşul metinleri o dönemin tercih kılavuzunda “Bk.” numarasıyla yer alır; program sayfalarında aynen gösterilir."],
  ["Ek yerleştirmeye kimler katılabilir?",
    "İlgili TUS dönemine girmiş, o dönemin sonucuyla hiçbir programa yerleşmemiş ve yerleştirmede esas alınacak puanı 45 ve üzerinde olan adaylar; üç koşulun hepsi aranır (2026-TUS başvuru kılavuzu böl. 7). Ek yerleştirme ücreti tercih süresince ve sürenin bitiminden sonraki ilk gün 23.59'a kadar yatırılmazsa tercihler yerleştirmeye alınmaz."],
  ["Ek yerleştirmedeki en küçük puan programın tabanı mıdır?",
    "Hayır. Ek yerleştirme yalnızca boş kalan kontenjanlarla ve yalnızca ana yerleştirmede bir programa yerleşmemiş adaylarla yapılır (böl. 7). Bu yüzden ek en küçük puanı ana yerleştirmenin en küçük puanıyla karşılaştırılmamalıdır. Program sayfalarında ek sonuçlar ayrı satırda, “Ek yerleştirme” etiketiyle gösterilir."],
  ["Taban puan ne demek, “—” neden var?",
    "Sitede “taban”, ÖSYM tablosundaki en küçük puandır: o dönem programa yerleşen son adayın puanı. “—”, belgede değer olmadığını gösterir; çoğunlukla programa o dönem kimse yerleşmemiştir. Taban, sonraki dönem için kesin bir eşik değildir; kontenjan ve aday sayısı her dönem değişir."],
  ["Doğru ve yanlış sayımdan TUS puanımı hesaplayabilir miyim?",
    "Kesin olarak hayır. Puan, dönemin ağırlıklı puan ortalaması, standart sapması ve en büyük ağırlıklı puanına bağlıdır (başvuru kılavuzu md. 4.2) ve ÖSYM bunları yayımlamıyor. Arama ekranına ÖSYM sonuç belgenizdeki K veya T puanınızı girebilirsiniz; geçen dönemin en küçük puanıyla farkı 1 puandan azsa sonuç “sınırda, kesin değil” gösterilir."],
  ["Program kodu neden önceki dönemden farklı?",
    "ÖSYM program kodları dönemden döneme aynı programı göstermez. Bu yüzden geçmiş puanlar koda göre değil, kurum, il, dal, tür ve kontenjan türü gibi bilgilere göre eşleştirilir; güvenle eşleşmeyen dönem boş bırakılır."],
  ["Bilgilerim saklanıyor mu?",
    "Tercih taslağınız yalnızca tarayıcınızın yerel depolamasında tutulur ve sunucuya gönderilmez. Girdiğiniz puan da yalnızca bu cihazda saklanır ve sayfa adresine yazılmaz; arama süzgeçleri ise bağlantıyı paylaşabilmeniz için sayfa adresine yazılır. Hesap açmanız gerekmez; bu bilgiler hiçbir hesapla ilişkilendirilmez."],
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
      {SORULAR.map(([s, y]) => <section key={s}><h2>{s}</h2><p>{y}</p>{s === TAKVIM_SORU && <p><Link prefetch={false} href="/rehber/tus-2027-takvimi/">TUS 2027 takvimi: geç başvuru dahil bütün tarihler ve sıradaki adım</Link></p>}</section>)}
      <p className="mt-6">Başka bir sorunuz varsa <Link prefetch={false} href="/iletisim/">iletişim sayfasından</Link> yazabilirsiniz.</p>
      <AdSlot yer="icerik" />
    </article>
  );
}
