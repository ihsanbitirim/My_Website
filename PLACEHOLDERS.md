# Doldurulması gerekenler (Placeholder listesi)

Yayına almadan önce aşağıdakileri gerçek bilgilerle değiştir. ⚠ = yasal olarak zorunlu / yayından önce şart.

## 1. Genel ayarlar — `src/config/site.config.ts`

| Alan | Şu anki değer | Ne yapmalı |
|---|---|---|
| `name` | `Kalibra` (geçici) | Seçtiğin ismi yaz, sonra `npm run assets` |
| ⚠ `url` | `https://kalibra.de` | Gerçek alan adı (canonical, hreflang, sitemap, OG buna göre üretilir) |
| ⚠ `contact.email` | `hallo@kalibra.de` | Gerçek e-posta |
| ⚠ `contact.formEndpoint` | `https://formspree.io/f/YOUR_FORM_ID` | Formspree endpoint'in (yoksa form gönderimi hata mesajı gösterir) |
| `contact.bookingUrl` | `https://calendly.com/your-handle/20min` | Calendly / Cal.com bağlantın |
| `social` | LinkedIn, GitHub (örnek URL'ler) | Gerçek profiller; istemediğini sil |

## 2. Yasal sayfalar — `src/content/legal/`

| Dosya | Doldurulacak |
|---|---|
| ⚠ `de/imprint.md` (+ `en`, `tr`) | (Sitenin geri kalanında kişisel bilgi yok, ama Impressum'da yasal olarak zorunlu:) Ad soyad, (varsa) işletme adı, adres, telefon, e-posta, USt-IdNr. **veya** § 19 UStG Kleinunternehmer ibaresi, MStV § 18 sorumlusu |
| ⚠ `de/privacy.md` (+ `en`, `tr`) | Veri sorumlusu adresi, hosting sağlayıcısı (Netlify/Vercel), randevu aracı. Metin bir şablondur — bir hukukçuya veya bir Datenschutz-Generator'a (ör. e-recht24) kontrol ettir |

Not: Yan iş olarak ticari faaliyet için Gewerbeanmeldung ve vergi durumu (Kleinunternehmer mi?) Impressum içeriğini etkiler.

## 3. Ürünler — `src/data/products.json`

| Ürün | Placeholder |
|---|---|
| Spritie | ✅ Gerçek — Play Store bağlantısı, ikon ve ekran görüntüleri (`public/images/apps/spritie/`) spritie reposundan. Tek kontrol: Play sayfası herkese açık mı |
| Quittr, Vokabo, Tagwerk, Voltlog | ⚠ **Kurgusal örnek app'ler** — gerçek app'lerin geldikçe değiştir ya da sil |
| Quittr | `links.googlePlay`, `links.appStore` = `#`; fiyat `Pro 2,99 €` |
| Vokabo | `links.googlePlay`, `links.appStore`, `links.web` = `#` (Beta) |
| Tagwerk | `links.web` = `#` |
| Voltlog | Bağlantı yok (Demnächst → "Vormerken" iletişim formuna gider) |
| n8n-Vorlagen | `links.shop` = `#` (Gumroad, Lemon Squeezy, Digistore24 …) |
| Tüm hizmetler | Fiyatlar örnek: Starter ab 1.490 €, Business ab 3.900 €, Workflow ab 900 €, Dokumente ab 1.200 €, Reporting ab 900 €, Kundenassistent ab 1.900 €, Assistenten-Setup ab 690 €, Workshop ab 890 €, Potenzialcheck 490 €, Prompt-Bibliothek 29 €, n8n-Vorlagen 49 € |
| Tüm app'ler/hizmetler | Metinler gerçekçi örneklerdir — kendi ürünlerine göre düzenle, istemediğini sil |
| Otomasyon `effect` değerleri | "Önce/sonra" saatleri örnek referans değerlerdir |

⚠ Fiyatları değiştirirsen **SSS'deki** fiyat cevabını da güncelle: `src/i18n/*.json → faq.items[0].a`.

## 4. Görseller — `public/images/`

| Dosya | Durum |
|---|---|
| `apps/*-icon.svg` | Üretilmiş placeholder ikonlar → gerçek app ikonları (kare, ≥ 512 px; SVG/PNG/WebP) |
| `apps/*-screen-1.svg`, `*-screen-2.svg` | Üretilmiş iskelet ekranlar → gerçek ekran görüntüleri (9:16) |
| `work/*.svg` | Kurgusal konsept çalışmaları → gerçek proje ekran görüntüleri (4:3) |
| `public/og/og-*.png` | Otomatik üretildi; isim/renk değişirse `npm run assets` |

Placeholder görselleri yeniden üretmek için: `node scripts/generate-placeholders.mjs`.

## 5. İçerik — `src/data/work.json` ve `src/i18n/*.json`

| Yer | Placeholder |
|---|---|
| `work.json → portfolio` | 4 **kurgusal** konsept çalışması (Physiotherapie Lindenhof, Holzwerk Enz, Kanzlei Demir & Partner, Café Nordstadt). Sitede açıkça "Konzeptstudie" etiketiyle gösteriliyor. Gerçek projelerle değiştir; `url` doldurulunca "Projekt ansehen" bağlantısı otomatik görünür |
| `work.json → caseStudies` | 3 **örnek** vaka çalışması ("Beispielprojekt" etiketli) ve metrikleri. Gerçek vakalarla değiştir |
| `work.json → tools` | Çalıştığın araç listesi |
| `calc` (+ `src/lib/calc.ts`) | Tasarruf hesaplayıcının varsayımları (%80 otomasyon payı, 46 hafta, amortisman için 900 € başlangıç fiyatı) |
| `faq.items` | Cevaplar (yanıt süresi 24 saat, fiyatlar, araçlar) senin çalışma şekline uymalı |
| `contact.response` | "unter 24 h an Werktagen" — gerçekçi bir yanıt süresi |

## 6. Hosting / üçüncü taraflar

- Formspree hesabı (ücretsiz plan: aylık 50 gönderim). AB sunucusu tercih ediyorsan alternatif: Getform, kendi n8n webhook'un.
- İstenirse çerezsiz analitik (Plausible/Umami) — eklenirse `privacy.md` güncellenmeli.
- `netlify.toml` / `vercel.json` içindeki CSP: yeni bir harici servis (ör. analitik, gömülü video) eklersen ilgili alan adını CSP'ye ekle.
