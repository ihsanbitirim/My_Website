# Tasarım Kararları (Design Brief)

## 1 · Değerlendirilen üç yön

**A — "Ölçüm Protokolü" (teknik çizim + sinyal işleme).**
Sıcak çizim kâğıdı tonu, mürekkep siyahı ve tek bir sinyal rengi. Ölçü çizgileri, antet (Schriftfeld),
monospace etiketler. Arka planda imlece ve scroll'a tepki veren bir vektör alanı: sayfanın başında
"gürültü", aşağı indikçe "düzen". ADAS'taki sensör füzyonu fikrinin görsel karşılığı.

**B — "Editoryal dergi".**
Büyük serif başlıklar, sütunlu metin, dipnotlar, bol boşluk. Sakin ve pahalı görünür; fakat mühendislik
kimliği zayıf kalır, app tarafında soğuk ve mesafeli durur, hareketli arka planla çatışır.

**C — "Gece gösterge paneli / HUD".**
Koyu zemin, araç içi gösterge estetiği, kinetik sayılar. Çarpıcı ama "neon AI" klişesine çok yakın,
KOBİ'ler için fazla oyunsu, uzun metinlerde okunabilirlik riski yüksek.

**Seçim: A**, B'nin tipografik disipliniyle birlikte. Gerekçe: Doğrudan senin mesleğinden besleniyor
(ölçmek → inşa etmek → doğrulamak), hem son kullanıcıya (samimi ürün dili) hem işletmeye (kanıt, sayı,
süreç) hitap edebiliyor ve hiçbir hazır AI şablonuna benzemiyor.

## 2 · Konsept: "Signalweg / Signal path / Sinyal yolu"

> Gürültü girer, sinyal çıkar. Her ürün dağınık bir girdiyi (fiş yığını, karmaşık süreç, eski site)
> güvenilir bir çıktıya dönüştürür.

- **Arka plan:** Kısa çizgilerden oluşan bir vektör alanı (demir tozu / akış alanı). Hero'da rastgele
  (gürültü), App bölümünde merkeze odaklı (radyal), Web bölümünde ortogonal ızgara (yapı), Otomasyon
  bölümünde laminer akış. İmleç bir "mıknatıs" gibi çizgileri hizalar ve turuncuya boyar.
- **Morph:** Pinned "Signalweg" bölümünde düz (2B), renkli bir illüstrasyon scroll ile
  **telefon → web sitesi → otomasyon akışı**'na dönüşür (bkz. bölüm 9).
- **İmleç:** Nesne tanıma kutusu — etkileşimli bir öğenin üzerine gelince köşe parantezleri öğeye "kilitlenir" (etiket yok).
- **Footer:** Teknik çizim anteti (Projekt, Maßstab 1:1, Revision = build tarihi).

## 3 · Brief

| | |
|---|---|
| **Renk** | Kâğıt `#EEEBE3`, Derin kâğıt `#E3DFD4`, Mürekkep `#121211`, Grafit `#3A3935`, Sessiz `#5F5D57`, Sinyal `#FF4F00` (yalnız grafik, büyük tip ve buton zemini), Sinyal-mürekkep `#AD3600` (kâğıt üzerinde küçük vurgu metni). Durum: Live `#1D6B45`, Beta `#7A4E00`. Tüm metin kombinasyonları ≥ 4.5:1. |
| **Tipografi** | **Archivo Variable** (wdth 62–125, wght 300–800): başlıklarda genişletilmiş (wdth 112–125), gövdede normal, uzun Almanca kelimelerde dar (wdth 75–85). **IBM Plex Mono** 400/500: etiketler, sayılar, spesifikasyon tabloları. Tek aile + genişlik ekseni = "tolerans aralığı" fikri. İkisi de self-host, Latin + Latin Extended-A (ç ğ ı İ ö ş ü ä ß ẞ). |
| **Grid** | 12 kolon, max 1440 px, kenar boşlukları `clamp(16px, 4vw, 56px)`. Hero'da ince kolon kılavuz çizgileri görünür. Asimetrik yerleşim: başlık 8–9 kolon, meta bilgi sağda 3 kolon. Bölüm başlıkları antet gibi: `§02 — Apps`. |
| **Hareket dili** | "Ölçmek": çizgiler *çizilir* (stroke-dashoffset), sayılar *sayılır*, çubuklar *dolar*, alan *hizalanır*. Her bölümün kendine özgü bir girişi var; jenerik fade-in yok. Easing `cubic-bezier(.2,.7,0,1)` ("oturma"). `prefers-reduced-motion`: tüm hareket kapanır, son durumlar statik gösterilir. |
| **Ses tonu** | Birinci tekil şahıs, kesin, sıfat yerine sayı. App'ler: "du / sen", samimi, ürün odaklı. İşletme hizmetleri: "Sie / siz", sakin, kanıt odaklı. Yasak: "Unlock the power of AI", "revolutionize", "next-level", emoji ikon. |

## 4 · Şablon kontrolü ("Bu bir AI şablonuna mı benziyor?")

- Ortalanmış hero + 3 eşit kart → **Hayır.** Sola yaslı başlık, sağda ölçüm verileri, 3 giriş noktası tam genişlik "ray" satırları.
- Paketler → 3 eşit fiyat kartı değil, **teknik veri sayfası (Datenblatt)** tablosu.
- Diğer hizmetler → kart ızgarası değil, **endeks listesi** (satırlar).
- Otomasyon → önce/sonra **ölçüm protokolü** + scroll ile ilerleyen süreç hattı.
- Testimonial yok; yerine **ölçülebilir vaka çalışmaları** ("Gemessen, nicht behauptet").
- Mor/mavi, glassmorphism, neon, Inter/Roboto, emoji yok.

## 5 · Site adı önerileri

Üç dilde de aynı okunan, kısa, .de/.com için uygun adaylar (alan adı müsaitliği bu oturumdan kontrol edilemedi —
kayıttan önce DENIC/whois ile kontrol et):

| İsim | Çağrışım | Not |
|---|---|---|
| **Kalibra** *(geçici olarak kullanılıyor)* | Kalibrasyon: ölçüp ayarlamak, hassasiyet | DE/EN/TR'de aynı telaffuz (ka-LİB-ra), mühendislik + güven |
| **Fusio** | Sensör füzyonu: dağınık girdilerden tek güvenilir çıktı | ADAS geçmişine doğrudan gönderme; İngilizcede telaffuz biraz değişken |
| **Takt** | Taktzeit / takt time: süreçlerin ritmi | Çok kısa ve güçlü; otomasyon için ideal, `.de` büyük ihtimalle dolu → `takt.studio` vb. |
| **Nodal** | Düğümler, ağlar, bağlantılar | Otomasyon/entegrasyon odaklı, sade |
| **Bitirim Studio** | Kişisel marka; "bit" + Türkçe argoda "becerikli, açıkgöz" | Kişisel güveni öne çıkarır; Almanca/İngilizce okunuşu kolay |

İsim tek bir yerden değişir: `src/config/site.config.ts → name`, ardından `npm run assets`.

## 6 · Ek kategoriler ve gerekçeleri

| Kategori | Neden |
|---|---|
| **KI-Assistenten** (müşteri asistanı, ekip bilgi asistanı, ChatGPT/Claude/Copilot kurulumu) | Web sitesi + otomasyon becerilerinin doğal uzantısı; KOBİ'lerde talep en yüksek AI kullanım alanı. Asistan kurulumu düşük fiyatlı bir giriş ürünü → büyük projelere köprü. |
| **Workshops & Beratung** (yarım günlük ekip atölyesi, KI-Potenzialcheck) | Birçok KOBİ önce yön bulmak ister; sabit fiyatlı analiz güven inşa eder ve uzmanlığı gösterir. Ücret devam projesine mahsup edilir → satış hunisi. |
| **Digitale Produkte** (prompt kütüphanesi, n8n şablonları) | Zamandan bağımsız, ölçeklenebilir gelir; tam zamanlı iş yanında yürütülebilir; aynı zamanda potansiyel müşteri kazandırır. |

## 7 · Diğer kararlar

- **Hitap:** Almancada app bölümleri "du", işletme hizmetleri "Sie"; Türkçede app'ler "sen", hizmetler "siz".
  Hero ve giriş noktaları kişi eki gerektirmeyen ifadelerle yazıldı. Bu, kitle bazlı ton isteğinin karşılığı.
- **Dürüstlük:** Portfolyo "Konzeptstudie", vaka çalışmaları "Beispielprojekt" etiketli — kurgusal örnekler gerçek
  referans gibi sunulmuyor.
- **Hareket bütçesi:** Ağır katman (GSAP + Lenis, ~50 KB gzip) yalnızca tarayıcı boştayken ve hareket tercihi
  açıksa yüklenir; dokunmatik cihazlarda imleç/manyetik efekt yok, alan 30 fps; görünmüyorsa durur.
- **JS yokken:** Tüm içerik görünür, filtre saf CSS (`:has()`), SSS `<details>`, form doğal HTML POST,
  menü satır içi açılır, kök sayfa dil seçici olarak çalışır.

## 8 · Revizyon 1 — kişisel bilgiler ve video prensipleri

**Kaldırılanlar:** isim, meslek (ADAS / otomotiv atıfları), konum (Pforzheim), "Hakkımda" bölümü, hero'daki
Status / Location / Time satırı, footer'daki "Verantwortlich / Ort" alanları, JSON-LD `Person`, OG görsellerindeki
kişisel satırlar, imleçteki ölçü etiketi (W×H). Mühendislik vurgusu yalnızca başlıkta kaldı:
"… mit Ingenieurspräzision gebaut / built with engineering precision / mühendis titizliğiyle".
Not: Impressum'da ad ve adres yasal zorunluluk (§ 5 DDG) — orada yer tutucular kaldı.

**Video:** Nate Herk, *"I Studied 10,000 AI Websites… Here's what I learned"* (YouTube, Kasım 2026). YouTube bu ortamdan
erişilemediği için içerik, videoyu bölüm bölüm aktaran iki kaynaktan alındı (GitHub: pinklon/reasonpack#47,
pinklon/ghostmesh-readers#148). Uygulananlar:

| Prensip | Uygulama |
|---|---|
| **Ayna testi** — ilk ekran: kimin için, ne alırım, sonra ne yaparım? | Hero metni kitleyi ve sonucu söylüyor; altında birincil CTA (Kostenloses Erstgespräch), ikincil (Ersparnis berechnen) ve 3 giriş noktası — 1280×900'de hepsi ilk ekranda (testle doğrulanıyor). |
| **Tek vurgu rengi = aksiyon** | Turuncu yalnızca birincil butonlarda, hover/odak durumlarında, imleç kilidinde ve logoda. Bölüm numaraları, ölçü çizgileri, süreç hattı, kart gölgeleri, form işaretleri, arka plan alanındaki imleç vurgusu nötr (mürekkep/grafit/kâğıt). |
| **60-30-10** | ~60 % kâğıt zemin, ~30 % mürekkep yapı (metin, çizgiler, koyu bölüm, footer), ≤ 10 % turuncu. |
| **Üç katman** | Arka plan: hareketli alan + kılavuz çizgiler · Orta: başlık ve içerik · Ön plan: giriş noktaları opak bir panelde (alanın üstünde, gölgeli) ve tek yükseltilmiş buton birincil CTA. Mobilde çakışma kontrolü ekran görüntüleriyle yapıldı. |
| **Hareketin bir işi olmalı** | Kalanlar: arka plan alanı (bölüm türünü anlatır, giriş noktası hover'ında önizleme), morph (üç disiplini tek yöntem olarak açıklar), süreç hattı (proje ilerlemesini gösterir), önce/sonra çubukları (ölçülen azalmayı gösterir), filtre geri bildirimi. Kaldırılanlar: cetvel çizimi, kart tarama/belirme animasyonları, tablo hücre animasyonu, portfolyo parallax'ı, sayı sayma, hero giriş animasyonları, yanıp sönen LED. |
| **Ekranda tek hareket** | Morph bölümündeyken arka plan alanının kayması durur (`data-field-still`); koyu otomasyon bölümünde alan zaten durur. |
| **Kritik metin/aksiyon gelişte görünür** | Hiçbir içerik giriş animasyonuyla gizlenmiyor (testle doğrulanıyor). |
| **Reduced motion** | Önceki gibi: hareket katmanı hiç yüklenmiyor. |
| **İletişimden önce ücretsiz, işe yarar sonuç (IKEA etkisi)** | Otomasyon bölümüne **Ersparnis-Rechner**: 3 kaydırıcı → yıllık saat, € karşılığı, amortisman süresi. "Mit diesem Ergebnis anfragen" sonucu iletişim formuna aktarır (konu + mesaj ön doldurulur). JS yokken varsayılan sonuç görünür. |
| **Arama niyetine uygun kelimeler** | DE "Website machen lassen" → "Website erstellen lassen"; meta başlık/açıklamalar "Website erstellen lassen", "Prozesse automatisieren" gibi aranan ifadelerle; EN/TR karşılıkları. |

## 9 · Revizyon 3 — düz, renkli illüstrasyon

İlk çizgi tabanlı morph ve ardından denenen izometrik 3B versiyon yerine **düz (2B), renkli ve temiz geometrili**
bir illüstrasyon kullanılıyor (`src/lib/flat.ts`, harici kütüphane yok, saf SVG):

- **Üç sahne, aynı 31 parça:** her parça yuvarlatılmış bir dikdörtgen (kart, hap, daire veya çubuk olabilir).
  Telefon (panel kartı, grafik kartı, liste satırları, turuncu buton), web sitesi (pencere, hero, görsel bloğu,
  üç kart, turuncu CTA) ve otomasyon panosu (giriş → işlem → yapay zekâ → turuncu sonuç, bağlantı hattı, veri
  paketleri). Scroll ile her parçanın konumu, boyutu, köşe yarıçapı, rengi, saydamlığı ve açısı **sırayla**
  bir sonraki sahneye geçer; olmayan parçalar yerinde belirir/kaybolur.
- **Uydu öğeler:** her sahnenin etrafında havada duran renkli küçük kartlar (bildirim, ikon, sonuç rozeti) hafifçe
  süzülür (bölümdeki tek hareket; arka plan alanı burada durur). Yumuşak, düz gölgeler.
- **Ölçü çizgisi/etiketi yok.**
- **Palet** (`site.config.ts → theme.illustration`): grafit, kırık beyaz, mavi, yeşil, sarı, kum; **turuncu her sahnede
  yalnızca aksiyon/sonuç parçasında**.
- Mobilde ve JS kapalıyken her adımın yanında aynı çizimin statik hali sunucuda üretilir. Dokunmatik cihazlarda
  animasyon kütüphanesi yalnızca animasyonlu bir bölüme yaklaşınca yüklenir.

## 10 · Revizyon 4 — yeni palet, gece modu, efekt düğmesi

- Sıcak bej + turuncu kombinasyonu bilinen bir marka görünümünü çağrıştırdığı için açık tema **serin, teknik bir açık
  griye** (`slate`: #F3F4F6 zemin, #111318 mürekkep) geçti. Eski palet `paper` adıyla config'te arşivde.
- **Gece modu**: koyu lacivert-siyah zemin (#0E1014), açık metin, koyu paneller biraz yükseltilmiş (#171A20);
  illüstrasyon açık bir kart üzerinde kalır. Tüm metin/zemin çiftleri iki modda da ≥ 4.5:1, axe ile doğrulandı.
- Renkler artık semantik token'lar: `panel*`, `error*`, `onSignal`, `stage` — bileşenlerde sabit renk yok.
- **Efektler** düğmesi çalışırken açılıp kapanır; kapanınca dekoratif katmanlar gizlenir ve tüm geçişler durur.
- Hero seçeneklerinde hover: sade, yumuşak zemin tonu + ok kayması (0,3 s).
