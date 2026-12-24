import Link from "next/link";
import { SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta("Gizlilik politikası – Uzmanlık Yolu", "Girdiğiniz bilgilerin nerede saklandığı, sunucu kayıtları, çerezsiz ziyaret istatistiği, reklamlar ve Android uygulaması.", "/gizlilik-politikasi/");

export default function Sayfa() {
  return (
    <article className="yazi">
      <h1>Gizlilik politikası</h1>
      <p className="etiket -mt-1">{SITE.name} · son güncelleme: 24 Aralık 2026</p>
      <p>Bu site kişisel veri toplamak üzere tasarlanmadı. Hesap açma, form doldurma veya kimlik doğrulama adımı yoktur.</p>

      <h2>Yalnızca cihazınızda tutulanlar</h2>
      <table className="tablo mb-4">
        <thead><tr><th>Bilgi</th><th>Amaç</th></tr></thead>
        <tbody>
          <tr><td>Girdiğiniz K ve T puanı</td><td>Karşılaştırmayı bir sonraki ziyarette hatırlamak</td></tr>
          <tr><td>Tercih taslağınız (programların adresleri)</td><td>Listeyi sayfalar arasında korumak</td></tr>
          <tr><td>Çerez bildirimine verdiğiniz yanıt</td><td>Bildirimi tekrar göstermemek</td></tr>
          <tr><td>Sitenin sayfaları ve veri dosyalarının bir kopyası (tarayıcı önbelleği; kişisel bilgi içermez)</td><td>Siteyi internet bağlantısı olmadan da açabilmek</td></tr>
        </tbody>
      </table>
      <p>İlk üçü tarayıcınızın yerel depolamasında “tus:” önekiyle, sayfa kopyaları “tus-” adlı tarayıcı önbelleğinde kalır; hiçbiri sunucuya gönderilmez. Tarayıcı verilerini sildiğinizde kaybolur. Arama süzgeçleriniz (dal, il, kurum türü, sıralama) bağlantıyı paylaşabilmeniz için sayfa adresine yazılır; puanınız adrese yazılmaz. Tercih taslağını “Bağlantıyla paylaş” ile paylaşırsanız bağlantı, taslaktaki programların adreslerini içerir.</p>

      <h2>Sunucu kayıtları</h2>
      <p>Barındırma sağlayıcısı, hizmetin güvenliği için IP adresi, tarih ve tarayıcı bilgisini içeren standart erişim kayıtları tutabilir. Bu kayıtlar puanınızı veya listenizi içermez.</p>

      <h2>Ziyaret istatistikleri</h2>
      <p>Sitenin kaç kez ve hangi sayfalarının ziyaret edildiğini toplu olarak görmek için Cloudflare Web Analytics kullanılabilir. Bu araç çerez veya yerel depolama kullanmaz, sizi ziyaretler arasında tanımaz ve kişisel profil çıkarmaz. Ayrıntılar için <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare gizlilik politikasına</a> bakabilirsiniz.</p>

      <h2>Reklamlar</h2>
      <p>Sitede Google AdSense reklamları gösterilebilir. Reklam betiği yalnızca çerez bildiriminde “Kabul et” düğmesine basarsanız yüklenir; “Reddet” derseniz yüklenmez ve reklam alanı gösterilmez.{!SITE.adClient && " Bu sürümde reklam kodu etkin değildir."}</p>
      <p>Onay verirseniz Google dahil üçüncü taraf satıcılar, bu siteye ve diğer sitelere yaptığınız önceki ziyaretlere dayalı reklam sunmak için çerez kullanabilir. Bu sırada tarayıcınız Google sunucularına IP adresi gibi teknik bilgiler gönderir; puanınız ve tercih listeniz gönderilmez.</p>
      <p>Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google reklam ayarlarından</a> kapatabilir, üçüncü taraf satıcıların çerezlerini <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">aboutads.info/choices</a> adresinden reddedebilirsiniz. Google&apos;ın iş ortağı sitelerdeki verileri nasıl kullandığı <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google iş ortağı siteleri politikasında</a> açıklanır.</p>

      <h2>Android uygulaması</h2>
      <p>{SITE.name}&apos;nun Google Play&apos;deki Android uygulaması bu siteyi cihazınızdaki Chrome tarayıcısı üzerinden açar (Trusted Web Activity). Uygulama ayrıca veri toplamaz; girdiğiniz bilgiler yukarıda anlatıldığı gibi yalnızca cihazınızda tutulur. Çerez ve reklam tercihleri sitedekiyle aynıdır ve bu sayfada anlatılan biçimde işler.</p>

      <h2>Onayınızı geri alma</h2>
      <p>Verdiğiniz yanıtı istediğiniz zaman değiştirebilirsiniz: her sayfanın alt bilgisindeki “Çerez tercihleri” bağlantısı sizi <Link prefetch={false} href="/cerez-politikasi/#onay">çerez politikasındaki</Link> “Çerez tercihimi yeniden sor” düğmesine götürür.</p>

      <h2>Paylaşım</h2>
      <p>Paylaşım düğmelerine bastığınızda taslağın metni veya bağlantısı yalnızca sizin seçtiğiniz uygulamaya aktarılır.</p>
    </article>
  );
}
