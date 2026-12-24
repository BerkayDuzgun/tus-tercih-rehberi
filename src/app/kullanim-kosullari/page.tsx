import { SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta("Kullanım koşulları – Uzmanlık Yolu", "Sitenin resmî bir ÖSYM hizmeti olmadığına ilişkin açıklama, sorumluluk reddi ve kullanım kuralları.", "/kullanim-kosullari/");

export default function Sayfa() {
  return (
    <article className="yazi">
      <h1>Kullanım koşulları</h1>
      <p className="etiket -mt-1">{SITE.name} · resmî hizmet değildir</p>
      <p className="not"><strong>Bu site ÖSYM&apos;nin, Sağlık Bakanlığı&apos;nın veya uzmanlık eğitimi veren herhangi bir kurumun resmî hizmeti değildir ve bu kurumlarla bağı yoktur.</strong></p>
      <h2>Taslak niteliği</h2>
      <p>Hazırladığınız liste hiçbir kuruma iletilmez. TUS tercihleri yalnızca ÖSYM Aday İşlemleri Sistemi üzerinden, ilgili dönemin tercih süresi içinde yapılır.</p>
      <h2>Verilerin doğruluğu</h2>
      <p>Tablolar resmî PDF dosyalarından aktarılır ve denetlenir; yine de aktarım hatası, kılavuzda sonradan yapılan düzeltmeler veya güncelleme gecikmesi olabilir. Program kodunu, kontenjanı ve başvuru şartlarını tercih öncesinde güncel kılavuzdan doğrulamak adayın sorumluluğundadır.</p>
      <h2>Puan karşılaştırmaları</h2>
      <p>Gösterilen en küçük ve en büyük puanlar geçmiş yerleştirmeye aittir ve gelecekteki sonucu göstermez. Yerleşme olasılığı, garanti veya danışmanlık hizmeti sunulmaz.</p>
      <h2>Kullanım</h2>
      <p>Site kişisel tercih hazırlığı için ücretsizdir. Sunucuyu zorlayacak sıklıkta otomatik istek göndermeyin. Kaynak kodu MIT lisansıyla paylaşılır; resmî kurumların adını ve logosunu kullanarak yanıltıcı kopyalar oluşturmayın.</p>
    </article>
  );
}
