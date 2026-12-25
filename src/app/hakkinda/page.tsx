import Link from "next/link";
import { donemAdi, sayi } from "@/lib/bicim";
import { DONEMLER, EK_DONEMLER } from "@/lib/model";
import { SITE, pageMeta } from "@/lib/site";
import { veri } from "@/lib/veri";

export const metadata = pageMeta("Hakkında ve veri kaynakları – Uzmanlık Yolu",
  "Uzmanlık Yolu'nun amacı, kullanılan resmî ÖSYM belgeleri, verilerin nasıl denetlendiği ve dönemler arası eşleştirmenin sınırları.", "/hakkinda/");

export default function Sayfa() {
  const v = veri();
  const bag = (url: string, ad: string) => <a href={url} rel="noopener" className="inline-flex min-h-11 items-center">{ad}</a>;
  return (
    <article className="yazi">
      <h1>Hakkında</h1>
      <p className="etiket -mt-1">{SITE.name} · TUS tercih hazırlığı</p>
      <p>{SITE.name}, Tıpta Uzmanlık Eğitimi Giriş Sınavı (TUS) adaylarının tercih kılavuzundaki uzun tabloları tek ekranda süzebilmesi için hazırlandı. Ücretsizdir ve üyelik istemez.</p>

      <h2>Veri kaynakları</h2>
      <p>Site yalnızca ÖSYM&apos;nin yayımladığı resmî belgeleri kullanır. Başka sitelerin derlediği veri veya tahmin kullanılmaz. Belgede değeri olmayan hücre (“--”) sitede “—” olarak gösterilir ve “belgede değer yok” anlamına gelir.</p>
      <ul>
        <li>{bag(v.kaynak.kontenjan.url, "2026-TUS 2. Dönem uzmanlık öğrencisi kontenjanları")}: {sayi(v.programlar.length)} program.</li>
        <li>{bag(v.kaynak.ozel.url, "2026-TUS 2. Dönem tercih kılavuzu")}: özel koşul ve açıklamalar.</li>
        {DONEMLER.map((d) => <li key={d}>{bag(v.kaynak.sonuc[d].url, `${donemAdi(d)} en küçük ve en büyük puanlar`)}: {sayi(v.ham.sonuc[d].length)} satır.</li>)}
        {EK_DONEMLER.map((d) => <li key={d}>{bag(v.kaynak.ek[d].url, `${d.replace(" ek", "")} ek yerleştirme en küçük ve en büyük puanlar`)}: {sayi(v.ham.ek[d].length)} satır.</li>)}
        <li>{bag(v.kaynak.ekKontenjan.url, "2026-TUS 1. Dönem ek yerleştirme kontenjanları")} ve {bag(v.kaynak.ekKilavuz.url, "ek tercih kılavuzu")}. 2026/2 ek yerleştirmenin kontenjan tablosu ÖSYM&apos;de yayımlanmadı.</li>
        <li>2026-TUS 1. ve 2. Dönem başvuru kılavuzları: puan hesaplama (md. 4.2) ve tercih kuralları (md. 5).</li>
        <li>ÖSYM sınav takvimi (24.12.2026 kaydı): 2027 TUS tarihleri.</li>
      </ul>
      <p>Belgeler 24 Aralık 2026&apos;da okundu.</p>

      <h2>Denetim</h2>
      <ul>
        <li>Her tablo iki ayrı yöntemle okundu: biri PDF&apos;in tablo yapısından, diğeri karakter konumları ve tablo çizgilerinden. İki okuma, birbirinin kodunu görmeden yazıldı ve 9 tabloda 196.016 hücrede 0 fark verdi.</li>
        <li>Satır sayıları, toplam kontenjan, yerleşen ve boş sayıları; “kontenjan = yerleşen + boş” eşitliği; puanların 45–85 aralığında olması ve Türkçe karakterler otomatik denetlenir. Tek uyumsuzlukta veri yayımlanmaz.</li>
        <li>Puanı ve tercih sırası aynı adayların birlikte yerleştirildiği satırlarda (belgede “*”) yerleşen sayısı kontenjanı aşabilir; bu belgedeki gibi gösterilir.</li>
      </ul>

      <h2>Dönemler arası eşleştirme</h2>
      <p>ÖSYM program kodları dönemden döneme aynı programı göstermez. Bu yüzden bir programın geçmiş puanları koda göre değil, kontenjan tablosundaki bilgilerine göre eşleştirilir: 2026/1 için kurum, il, dal, tür, sınıf, puan türü, protokol ve kontenjan türü aynı olan program; 2025 dönemleri için (o dönemlerin kontenjan tablosu kullanılmadığından) program adı ve kontenjan türü yalnızca bir satırda geçiyorsa. Güvenle eşleşmeyen dönem “eşleştirilemedi” diye boş bırakılır. Ek yerleştirme tablolarındaki kodlar ise aynı dönemin ana kodlarıyla birebir aynıdır; ek sonuçlar bu kodla bağlanır ve ana puanlardan ayrı gösterilir.</p>

      <h2>Bağımsızlık ve düzeltmeler</h2>
      <p>{SITE.name} ÖSYM&apos;nin, Sağlık Bakanlığı&apos;nın veya eğitim kurumlarının sitesi değildir ve bu kurumlarla resmî bir bağı yoktur. Bir hata gördüğünüzde <Link prefetch={false} href="/iletisim/">iletişim sayfasındaki</Link> yolla bildirebilirsiniz; bildirimi resmî belgeyle karşılaştırır, doğrularsak veriyi düzeltip sayfaları yeniden yayımlarız.</p>
    </article>
  );
}
