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
- **Morph:** Pinned "Signalweg" bölümünde tek bir teknik çizim, scroll ile **telefon → tarayıcı → süreç
  grafiği**'ne dönüşür; ölçü çizgileri (71,5 mm · 1440 px · −5 h/Woche) eşlik eder.
- **İmleç:** ADAS nesne tanıma kutusu — etkileşimli bir öğenin üzerine gelince köşe parantezleri öğeye
  "kilitlenir" ve küçük bir etiket (LINK / BTN / CARD) gösterir.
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
