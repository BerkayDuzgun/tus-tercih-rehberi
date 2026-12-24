import Link from "next/link";
import { SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta("Hakkında ve veri kaynakları – Uzmanlık Yolu",
  "Uzmanlık Yolu'nun amacı, hangi resmî ÖSYM belgelerinin kullanılacağı ve verilerin nasıl denetleneceği.", "/hakkinda/");

export default function Sayfa() {
  return (
    <article className="yazi">
      <h1>Hakkında</h1>
      <p className="etiket -mt-1">{SITE.name} · TUS tercih hazırlığı</p>
      <p>{SITE.name}, Tıpta Uzmanlık Eğitimi Giriş Sınavı (TUS) adaylarının tercih kılavuzundaki uzun tabloları tek ekranda süzebilmesi için hazırlanıyor. Ücretsizdir ve üyelik istemez.</p>

      <h2>Veri kaynakları</h2>
      <p>Site yalnızca ÖSYM&apos;nin yayımladığı resmî belgeleri kullanır: TUS tercih kılavuzundaki kadro ve kontenjan tabloları ile yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar. Başka sitelerin derlediği veri veya tahmin kullanılmaz. Bir değer kaynakta yoksa “—” olarak gösterilir.</p>
      <p className="not">Veriler şu anda hazırlanıyor. Kullanılan her belge, dönemi ve yayım tarihiyle birlikte veriler yayımlandığında bu bölümde listelenecek.</p>

      <h2>Denetim</h2>
      <ul>
        <li>Tablolar resmî PDF dosyalarından aktarıldıktan sonra kayıt sayısı, toplam kontenjan ve puan aralıkları belgedeki toplamlarla karşılaştırılır; tek bir uyumsuzlukta veri yayımlanmaz.</li>
        <li>Aktarımı yazan koddan bağımsız ikinci bir okuma, aynı belgelerden rastgele seçilen kayıtları satır satır karşılaştırır.</li>
        <li>Türkçe karakterlerin, kurum ve dal adlarının bozulmadan aktarıldığı ayrıca denetlenir.</li>
      </ul>

      <h2>Bağımsızlık ve düzeltmeler</h2>
      <p>{SITE.name} ÖSYM&apos;nin, Sağlık Bakanlığı&apos;nın veya eğitim kurumlarının sitesi değildir ve bu kurumlarla resmî bir bağı yoktur. Bir hata gördüğünüzde <Link href="/iletisim/">iletişim sayfasındaki</Link> yolla bildirebilirsiniz; bildirimi resmî belgeyle karşılaştırır, doğrularsak veriyi düzeltip sayfaları yeniden yayımlarız.</p>
    </article>
  );
}
