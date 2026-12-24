import { SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta("İletişim – Uzmanlık Yolu", "Veri hatası bildirimi, öneriler ve sitenin kullanımıyla ilgili sorular için iletişim bilgileri.", "/iletisim/");

export default function Sayfa() {
  return (
    <article className="yazi">
      <h1>İletişim</h1>
      <p className="etiket -mt-1">Veri hatası bildirimi ve öneriler</p>
      <p>Bir kaydın bilgisi kılavuzla uyuşmuyorsa lütfen şu üç bilgiyi gönderin:</p>
      <ol><li>Dönem ve kılavuzdaki program kodu</li><li>Sitede gördüğünüz değer</li><li>Kılavuzdaki doğru değer ve sayfa numarası</li></ol>
      {SITE.email
        ? <p>E-posta: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Doğrulanan hatalar veride düzeltilir.</p>
        : <p className="not">İletişim adresi site yayına alındığında burada yer alacak.</p>}
      <h2>Bize ulaşmanız gerekmeyen konular</h2>
      <p>Başvuru, tercih onayı, aday şifresi, sonuç belgesi ve yerleştirme işlemleri için yetkili kurum ÖSYM&apos;dir. Lütfen T.C. kimlik numaranızı, aday şifrenizi veya sonuç belgenizi göndermeyin.</p>
    </article>
  );
}
