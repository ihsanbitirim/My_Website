# QA Raporu

Tarih: 2026-12-02 (Revizyon 4 sonrası yeniden çalıştırıldı) · Build: Astro 7.4 statik, 71 HTML sayfası (3 dil × 23 sayfa + kök dil seçici + 404)

## Final sonuçlar

| Kontrol | Sonuç |
|---|---|
| `astro check` (TypeScript) | **0 hata, 0 uyarı** |
| `check:i18n` (327 UI anahtarı, 18 ürün, 7 çalışma, 2 yasal sayfa × 3 dil) | **0 sorun** |
| Playwright (`npm test`, masaüstü + mobil Pixel 7) | **205 geçti**, 2 bilinçli atlama (yalnız-mobil / yalnız-masaüstü testlerin karşı projedeki kopyası), 0 hata |
| axe-core WCAG 2.0/2.1/2.2 A+AA + best practice (8 sayfa türü × 3 dil + menü, hata durumu, hareketli durum) | **0 ihlal** |
| Ekran görüntüsü + otomatik taşma kontrolü (7 sayfa × 4 genişlik × 3 dil) | **84/84 sorunsuz** + manuel inceleme |
| CSP (netlify.toml / vercel.json ile aynı politika) | İhlal yok |

### Lighthouse (performans / erişilebilirlik / best practices / SEO)

| Sayfa | Mobil | Masaüstü |
|---|---|---|
| `/de/` | 97–100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/en/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/tr/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/de/katalog/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/en/apps/quittr/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/tr/hizmetler/website-business/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/de/impressum/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

Mobil LCP 0,6–1,9 s, TBT ≤ 220 ms, CLS 0 (simüle 4G + 4× CPU yavaşlatma). Lokal `astro preview` üzerinde ölçüldü;
gerçek CDN'de (Vercel/Netlify, HTTP/2, sıkıştırma) değerler benzer ya da daha iyi olur.

## Ne test edildi

1. **Sayfa yükleme** (sitemap'teki her URL): HTTP 200, konsol hatası / JS hatası / 4xx kaynak yok, doğru `lang`,
   tek `<h1>`, başlık ve meta açıklama, canonical, 3 hreflang + x-default (hepsi erişilebilir), OG görseli,
   geçerli JSON-LD (Person, ProfessionalService, WebSite, FAQPage, MobileApplication/WebApplication, Service, BreadcrumbList).
2. **Linkler:** 71 sayfadaki tüm iç linkler ve çapalar (`#contact` vb.) çözülüyor; `target=_blank` hepsinde `noopener`.
   Placeholder `#` linkleri (mağaza bağlantıları) raporlanıyor. Tüm butonların erişilebilir adı var.
3. **Filtre:** Katalogda 6 kategori × 3 durum, kombinasyonlar, boş durum + sıfırlama, sayaç metni her dilde,
   URL senkronizasyonu (`?cat=…&status=…`), derin link, klavye ile kullanım; ana sayfada platform filtresi.
4. **Dil:** Her sayfa türünde değiştirici eşdeğer sayfaya gidiyor (yerelleştirilmiş slug'lar dahil), seçim
   hatırlanıyor, kök sayfa kayıtlı seçimi → tarayıcı dilini → DE'yi kullanıyor (en-US, tr-TR, de-AT, fr-FR test edildi),
   öneri çubuğu tarayıcı dilinde çıkıyor, kapatılınca/kabul edilince tekrar çıkmıyor.
5. **Form (3 dil, masaüstü + mobil):** Boş gönderim → özet ("5 alanı kontrol edin") + alan başına doğru dilde hata,
   geçersiz e-posta, kısa mesaj, canlı yeniden doğrulama, ilk hatalı alana odak, `aria-invalid`; başarılı gönderim
   (Formspree mock) ve sunucu hatası; URL'den ön doldurma (`?type=automation&ref=reporting`); honeypot.
6. **Erişilebilirlik:** axe-core; atlama linki; tüm odak durumlarında ≥ 2 px görünür outline; mobil menü
   (aria-expanded, odak yönetimi, `inert`, Escape); renk kontrastları ≥ 4.5:1.
7. **Çeviri:** Statik kontrol (anahtar/dizi eşitliği, boş değer, yer tutucu tutarlılığı, çevrilmemiş metin,
   yanlış dilde kelime/karakter) + render edilmiş her sayfanın görünür metni, `placeholder`, `aria-label`, `alt`
   ve meta etiketlerinde aynı kontrol; çözülmemiş `{değişken}` / `undefined` / `NaN` yok. Türkçe ve Almanca özel
   karakterlerin web fontuyla render edildiği ve harici font isteği olmadığı doğrulandı.
8. **Reduced motion:** Hareket katmanı ve Lenis yüklenmiyor, hiçbir içerik gizli kalmıyor, hedef kilidi devre dışı.
9. **JavaScript kapalı:** Tüm sayfa türlerinde içerik ve navigasyon görünür, CSS filtresi çalışıyor, SSS açılıyor,
   form doğal POST ile gönderilebiliyor, kök sayfa dil seçici gösteriyor.
10. **Responsive:** 375 / 768 / 1280 / 1920 px × 3 dil × 8 sayfa türünde yatay taşma veya kırpılmış metin yok.

### Revizyon 4'te eklenen testler

- Gece modu düğmesi (renk değişimi, kalıcılık, sistem tercihi), efekt düğmesi (katmanlar kapanır/açılır, kalıcılık),
  mobil menüde düğmeler, gece modunda axe taraması (3 sayfa türü).

### Revizyon 2–3'te eklenen/güncellenen testler

- Signalweg illüstrasyonu scroll ile değişiyor (parça renkleri/konumları), JS kapalıyken her adım için sunucuda
  üretilmiş çizim görünür.

### Revizyon 1'de eklenen testler

- Hiçbir sayfada (yasal sayfalar hariç) isim, meslek veya konum geçmiyor; hero meta satırı ve Hakkımda bölümü yok.
- Tasarruf hesaplayıcı: 3 dilde varsayılan sonuç, kaydırıcı değişince doğru hesap ve yerel sayı/para biçimi,
  `aria-valuetext`, sonucun forma aktarılması (konu, mesaj, ref); JS kapalıyken varsayılan sonuç.
- Hero: başlık, metin, birincil CTA ve 3 giriş noktası 1280×900'de ilk ekranda ve gelişte tam görünür (opacity 1).
- İmleç kilidi artık etiket göstermiyor.

## Bulunan ve düzeltilen sorunlar

| # | Sorun | Düzeltme |
|---|---|---|
| 1 | İletişim formunun alanları görünmüyordu: arka plan canvas'ının `.field` sınıfı form alanı sınıfıyla çakışıyordu (`position: fixed; opacity: 0`) | Canvas sınıfı `bg-field` olarak değiştirildi |
| 2 | Hata mesajları `hidden` iken de görünüyordu (`display: flex` `hidden`'ı eziyordu) | `.err[hidden] { display: none }` |
| 3 | Hero'da 1280×900'de giriş noktaları ilk ekranın altında kalıyordu | Hero yeniden düzenlendi: başlık ölçeği düşürüldü, açıklama ve 3 giriş noktası yan yana — artık ilk ekranda |
| 4 | Chrome'un otomatik hecelemesi Almanca bileşik kelimeleri yanlış bölüyordu ("Systemin-tegration") | `hyphens: auto` kaldırıldı; uzun Almanca kelimelere yumuşak tire (`­`) eklendi; otomasyon kart ızgarası 2 kolona alındı |
| 5 | Koyu bölümdeki açık kartlarda "Live" etiketi açık yeşil → kontrast yetersiz | Kart içinde durum renkleri kâğıt zemine göre ayarlandı |
| 6 | Morph bölümünde pasif adımlar `opacity: .32` → Lighthouse kontrast hatası (masaüstü A 97) | Pasif adımlar artık renk ile (≥ 5.5:1) geri çekiliyor → A 100 |
| 7 | TR "Detaylar" linkinin aria-label'ı görünür metni içermiyordu (axe: label-content-name-mismatch) | `"Detaylar: {product}"` |
| 8 | Ürün detay sayfalarında meta açıklamalar çok kısaydı (40 karakter) | Slogan + açıklamadan ~155 karakterlik, kelime sınırında kesilen açıklama |
| 9 | Form durum mesajı seçicisi (`data-status`) ürün kartlarının `data-status` niteliğiyle çakışıyordu | `data-form-status` olarak ayrıldı |
| 10 | Footer'daki büyük wordmark navigasyon kolonunun üzerine taşıyordu | Wordmark kendi satırına alındı, boyutu isim uzunluğuna göre hesaplanıyor (isim değişse de taşmaz) |
| 11 | Portfolyo görselleri yanlardan kırpılıyordu | Çerçeve oranı ve parallax mesafesi görsele göre ayarlandı |
| 12 | Büyük harf dönüşümü "iOS"u "IOS", TR breadcrumb'da "Quittr"ı "QUİTTR" yapıyordu | Marka adları `keep-case` ile korunuyor |
| 13 | Portfolyoda paket adı İngilizce ("Custom") kalıyordu | Paket adı ürün verisinden ilgili dilde çekiliyor ("Website Individuell", "Web Sitesi Özel") |
| 14 | İngilizce sayfada saat 12 saat formatında ("08:02 PM GMT+1") | Saat, dilin `Intl` yereline göre (en-GB → "20:02 CET") |
| 15 | Katalog sırası kategoriler arasında karışıktı | Kategori → sıra numarasına göre gruplanıyor |
| 16 | Tasarım ekran görüntülerinde lazy görseller boş görünüyordu (QA aracı) | Screenshot script'i sayfayı önce kaydırıyor |

## Bilinen sınırlamalar / notlar

- Mağaza bağlantıları, Formspree endpoint'i, Impressum bilgileri placeholder — bkz. `PLACEHOLDERS.md`.
  Placeholder endpoint ile gerçek form gönderimi hata mesajı gösterir (tasarım gereği; testlerde mock kullanıldı).
- `upgrade-insecure-requests` CSP direktifi yalnızca HTTPS üzerinde anlamlıdır (lokal testte çıkarıldı).
- Görsel inceleme headless Chromium ile yapıldı. Safari/Firefox'ta `:has()`, değişken font ve View Transitions
  destekleniyor; View Transitions desteklemeyen tarayıcılar normal sayfa geçişi yapar.
