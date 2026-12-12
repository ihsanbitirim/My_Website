# Kalibra — kişisel AI ürün & hizmet sitesi

Ihsan Bitirim'in app'leri, web sitesi hizmeti ve KOBİ otomasyonu için üç dilli (DE · EN · TR), statik,
deploy'a hazır web sitesi. Tasarım konsepti ve kararlar: [`DESIGN.md`](DESIGN.md) ·
Doldurulması gerekenler: [`PLACEHOLDERS.md`](PLACEHOLDERS.md) · Test sonuçları: [`QA-REPORT.md`](QA-REPORT.md)

## Teknoloji ve gerekçe

| Parça | Seçim | Neden |
|---|---|---|
| Framework | **Astro 7** (statik çıktı, yerleşik i18n routing) | Varsayılan olarak sıfır JS, her sayfa düz HTML → Lighthouse 98–100. Bileşen yapısı, içerik koleksiyonları, build sırasında veri doğrulama. |
| Animasyon | **GSAP + ScrollTrigger** | Scroll'a bağlı morph, süreç hattı, sayaçlar. Sadece tarayıcı boştayken ve `prefers-reduced-motion` kapalıyken yüklenir. |
| Smooth scroll | **Lenis** | Sadece fare/trackpad'de (dokunmatikte doğal scroll). |
| Arka plan | **Saf Canvas 2D** (Three.js değil) | ~1.5k çizgi için WebGL gereksiz; 4 KB'lık script, mobilde 30 fps, görünmüyorsa durur. |
| Fontlar | **Archivo Variable + IBM Plex Mono**, self-host | DSGVO: Google Fonts CDN yok. Latin + Latin Extended-A alt kümeleri (ç ğ ı İ ö ş ü ä ß ẞ). |
| Test | Playwright + axe-core + Lighthouse | Otomatik QA döngüsü (bkz. aşağıda). |

## Hızlı başlangıç

Gereken: Node.js ≥ 22.23

```bash
npm install
```

```bash
npm run dev
```

Geliştirme sunucusu: http://localhost:4321 (kök adres tarayıcı diline göre `/de/`, `/en/` veya `/tr/`'ye yönlendirir).

```bash
npm run build
```

```bash
npm run preview
```

Üretim çıktısı `dist/` klasörüne yazılır ve tamamen statiktir (herhangi bir statik hosting'e kopyalanabilir).

## Deploy

**Önce** `src/config/site.config.ts` içindeki `url` değerini gerçek alan adınla değiştir (canonical, hreflang,
sitemap ve OG etiketleri buradan üretilir).

**Vercel:** Repoyu Vercel'e import et → framework "Astro" otomatik algılanır. `vercel.json` build komutunu,
`trailingSlash` ayarını, güvenlik başlıklarını (CSP dahil) ve önbellek kurallarını içerir. Ek ayar gerekmez.

**Netlify:** "Add new site → Import from Git" → `netlify.toml` her şeyi tanımlar (build: `npm run build`,
publish: `dist`, Node 22, başlıklar). `404.html` her iki platformda otomatik kullanılır.

Alan adı bağlandıktan sonra Google Search Console'a `https://<alan-adın>/sitemap.xml` adresini ekle.

## Proje yapısı

```
src/
  config/site.config.ts   ← site adı, URL, iletişim, renkler, fontlar (TEK yer)
  i18n/de.json en.json tr.json   ← tüm arayüz metinleri (her dil ayrı dosya)
  i18n/routes.ts          ← dil başına URL slug'ları (/de/impressum ↔ /en/legal-notice ↔ /tr/kunye)
  data/products.json      ← TÜM app'ler ve hizmetler (3 dilde metinleriyle)
  data/work.json          ← portfolyo, vaka çalışmaları, araç listesi
  content/legal/<dil>/    ← Impressum (imprint.md) ve Datenschutz (privacy.md)
  components/             ← Header, Footer, ürün kartı, ana sayfa bölümleri, sayfa şablonları
  scripts/                ← istemci JS: arka plan alanı, morph, imleç, filtre, form, dil
  styles/                 ← global stiller ve self-host font tanımları
public/                   ← favicon seti, OG görselleri, placeholder görseller
scripts/                  ← Node araçları: görsel üretimi, çeviri kontrolü, ekran görüntüsü, Lighthouse
tests/                    ← Playwright test paketi
```

## Yeni ürün / app ekleme

Sadece `src/data/products.json` dosyasını düzenle. Build sırasında şema doğrulanır: eksik alan, eksik dil
veya hatalı değer varsa build **anlaşılır bir hata mesajıyla** durur.

```jsonc
{
  "id": "mein-neues-tool",          // URL'de kullanılır: /de/apps/mein-neues-tool/ (küçük harf, tire)
  "category": "apps",               // apps | web | automation | ai | training | digital
  "status": "beta",                 // live | beta | soon
  "order": 50,                      // kategori içindeki sıra
  "featured": false,                // app bölümünde büyük kart (ilk app için)
  "cta": "download",                // download | open | beta | notify | quote | book | buy | contact
  "platforms": ["android", "ios"],  // sadece app'ler: android | ios | web
  "links": { "googlePlay": "https://play.google.com/…", "appStore": "https://apps.apple.com/…", "web": "", "shop": "" },
  "media": { "icon": "/images/apps/mein-neues-tool-icon.svg", "screens": ["/images/apps/…/{lang}-1.webp"], "accent": "#14A86C" },  // accent = app rengi, ekran görüntüsü arka planını renklendirir  // {lang} → de/en/tr (dile göre ekran görüntüsü)
  "price": { "type": "freemium", "amount": 2.99 },   // from | fixed | quote | free | freemium | perMonth
  "i18n": {
    "de": { "name": "…", "tagline": "…", "description": "…", "features": ["…"], "audience": "…" },
    "en": { … aynı alanlar … },
    "tr": { … aynı alanlar … }
  }
}
```

- **Web paketleri** ek olarak `"tier": "starter|business|custom"` ve her dilde `"specs"` (karşılaştırma tablosu satırları) ister.
- **Otomasyon hizmetleri** `"effect": { "beforeHours": 5, "afterHours": 0.5 }` ve her dilde `"effect": { "process", "before", "after" }` alırsa
  "Önce / sonra" ölçüm protokolünde otomatik görünür.
- Görselleri `public/images/…` altına koy. Ekran görüntüleri için önerilen oran 9:16 (ör. 1080×1920), ikonlar kare.
- Detay sayfası, katalog kartı, filtre sayacı, sitemap ve structured data (SoftwareApplication / Service) otomatik oluşur.
- Uzun Almanca kelimeleri bölünebilir yapmak için isimde yumuşak tire kullan: `"Dokumenten­verarbeitung"`.

Ardından: `npm run check:i18n` (eksik çeviri kontrolü) ve `npm run build`.

## Çevirileri düzenleme / yeni dil ekleme

- Arayüz metinleri: `src/i18n/de.json`, `en.json`, `tr.json`. Üç dosyanın anahtar yapısı aynı olmalı.
- `{name}`, `{owner}`, `{count}`, `{product}` gibi yer tutucular otomatik doldurulur — her dilde aynı yer tutucular kullanılmalı.
- Yasal metinler: `src/content/legal/<dil>/imprint.md` ve `privacy.md`.
- **Kontrol:** `npm run check:i18n` → eksik anahtar, boş değer, farklı yer tutucu, çevrilmemiş (üç dilde aynı) metin
  ve yanlış dilde kalmış kelimeler (ör. Türkçe metinde "und") için hata verir.

**Yeni dil (ör. Fransızca):**
1. `src/i18n/fr.json` oluştur (`de.json`'u kopyala, çevir) ve `src/i18n/index.ts` içindeki `dictionaries`'e ekle.
2. `src/config/site.config.ts` → `locales` dizisine `{ code: 'fr', label: 'Français', short: 'FR', hreflang: 'fr', og: 'fr_FR', intl: 'fr-FR' }` ekle.
3. `src/i18n/routes.ts` içindeki her slug'a `fr` karşılığını ekle (TypeScript eksikleri gösterir).
4. `products.json` / `work.json` içindeki her `i18n` nesnesine `fr` ekle; `src/content/legal/fr/` oluştur.
5. `scripts/check-i18n.mjs` ve `scripts/lib/lang-markers.mjs` içindeki dil listesine `fr` ekle.
6. `npm run assets` (yeni OG görseli) → `npm run build`.

## Renk paletleri, gece modu ve efekt düğmesi

- `src/config/site.config.ts` içinde **PALETTES**: `slate` (aktif, serin açık gri) ve `paper` (**arşiv**: ilk bej
  "çizim kâğıdı" paleti). Eskiye dönmek için `ACTIVE_PALETTE = 'paper'` yazman yeterli.
- **DARK**: gece modu paleti. Ziyaretçi header'daki düğmeyle (mobilde menüde) açık/koyu arasında geçer;
  seçim hatırlanır, seçim yoksa işletim sisteminin ayarı kullanılır.
- **Animasyonlar** düğmesi: arka plan alanı, imleç kilidi, manyetik butonlar, smooth scroll ve scroll animasyonlarını
  kapatır/açar (hatırlanır; sistemde "hareketi azalt" açıksa varsayılan kapalıdır).

## Site adını, renkleri, fontları değiştirme

Hepsi `src/config/site.config.ts` içinde:

- `name` — site adı (logo, başlıklar, meta, manifest, footer).
- `owner`, `contact`, `social` — kişi ve iletişim bilgileri.
- `theme.colors` — tüm renkler CSS değişkeni olarak enjekte edilir (`--c-paper`, `--c-signal` …) ve arka plan canvas'ı da bunları okur.
- `theme.fonts` — font yığınları. Yeni font dosyalarını `src/assets/fonts/` altına koyup `src/styles/fonts.css`'te tanımla.

Ad veya renk değiştikten sonra favicon, manifest ve OG görsellerini yeniden üret:

```bash
npm run assets
```

## Tasarruf hesaplayıcı

Otomasyon bölümündeki hesaplayıcının varsayımları `src/lib/calc.ts` içinde (`share` = otomatikleştirilebilir pay,
`weeks` = yıllık çalışma haftası, kaydırıcı aralıkları). Amortisman hesabı `products.json` içindeki
`workflow-automation` ürününün başlangıç fiyatını kullanır. Metinler çeviri dosyalarında `calc` altında.

## İletişim formu ve randevu

- **Formspree:** formspree.io'da form oluştur, endpoint'i (`https://formspree.io/f/xxxxxx`) `site.config.ts → contact.formEndpoint`'e yaz.
  Form JS ile gönderilir (doğrulama ve mesajlar sayfanın dilinde); JS kapalıysa doğal HTML POST çalışır.
  Spam koruması: honeypot alanı (`_gotcha`).
- **Randevu:** `contact.bookingUrl` (Calendly, Cal.com …). Gömülü değil, normal bağlantı → çerez yok, cookie banner gerekmez.

## Kalite kontrol

| Komut | Ne yapar |
|---|---|
| `npm run check` | TypeScript / Astro tip kontrolü |
| `npm run check:i18n` | Çeviri tutarlılığı ve dil karışıklığı kontrolü |
| `npm test` | Playwright: tüm sayfalar × 3 dil, konsol hataları, link taraması, filtre, dil değiştirici & hafıza, form doğrulama (3 dil), axe-core (WCAG 2.2 AA), klavye, reduced-motion, JS kapalı, responsive taşma, CSP |
| `npm run qa:screens` | 375 / 768 / 1280 / 1920 px × 3 dil ekran görüntüleri + otomatik taşma raporu → `qa/artifacts/screens/` |
| `npm run qa:lighthouse` | Lighthouse mobil + masaüstü, 90 altı skor varsa hata → `qa/artifacts/lighthouse/` |
| `npm run qa` | Hepsi sırayla |

`qa:screens` ve `qa:lighthouse` çalışan bir sunucuya ihtiyaç duyar (`npm run preview`); `npm test` sunucuyu kendisi başlatır.

## Gizlilik notları

Çerez yok, analitik yok, harici font/CDN yok. Dil tercihi `localStorage`'da tutulur (TDDDG § 25 (2) Nr. 2:
kullanıcının açıkça istediği hizmet için gerekli) — bu nedenle cookie banner gerekmiyor. Analitik eklemek
istersen çerezsiz bir çözüm (Plausible, Umami) öneririm; o zaman Datenschutz metnini güncelle.
