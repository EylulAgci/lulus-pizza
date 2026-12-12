# Lulu's

Müşterinin pizzasını hamurundan malzemesine kadar adım adım, etkileşimli olarak oluşturup sipariş verebildiği bir taş fırın pizzacısı sitesi. React, TypeScript ve Tailwind CSS ile geliştirildi. Siparişler tarayıcının LocalStorage alanında saklanır; sunucu veya üyelik gerekmez.

> Bu proje geliştirme aşamasındadır. Canlı bağlantı ve ekran görüntüleri yayına alındıktan sonra eklenecektir.

## Özellikler

- **Pizzanı oluştur:** sipariş, bütün ekranı kaplayan bir mutfak tezgahında beş adımda hazırlanır.
  - **Hamur:** sayfa açılınca hamur merdaneyle açılır. Boy (küçük, orta, büyük) ve hamur tipi (ince, klasik, kalın kenar) seçilir; seçilen boya göre hamur tezgahta büyüyüp küçülür.
  - **Sos:** klasik domates, acılı domates veya sossuz. Seçilen sos tencereden hamura dökülür.
  - **Malzemeler:** malzemeler, pizzacılardaki gibi tepeden görünen çelik kaplarda fiyatlarıyla durur. Eldivenli bir elle tutulup pizzanın üstüne bırakılır ve bütün pizzaya serpilir. Dokunarak da eklenip kaldırılabildiği için telefonda da kullanılabilir.
  - **Fırın:** taş döşeli zeminde duran fırın yukarıdan görünür. Pişme süresi mutfak zamanlayıcısının, sıcaklık fırın termometresinin ibresi çevrilerek seçilir. Kürek pizzayı fırına sürer, pişerken fırının ağzından kıvılcımlar saçılır. Seçilen ayara göre pizza az pişmiş, kıvamında ya da iyi pişmiş çıkar.
  - **Teslimat:** adet, ad soyad, telefon, adres ve not yazılarak sipariş verilir.
- **Canlı sipariş fişi:** yan taraftaki fiş, seçilen her şeyi fiyatıyla birlikte anında gösterir; adet değişince toplam güncellenir.
- **Sepet:** menüdeki hazır pizzalar doğrudan sepete eklenebilir, oluşturucuda tasarlanan pizzalar da sepette toplanır. Sepetteki bir pizza sıfırdan başlamadan düzenlenebilir. Adres bir kez yazılır ve bütün pizzalar tek bir sipariş olarak verilir.
- **Siparişlerim:** birlikte verilen pizzalar tek bir siparişte, tek satırda listelenir. Sipariş sayfasındaki durum çubuğu (hazırlanıyor, yolda, teslim edildi) çizgisel animasyonlarla gösterilir. Durum, siparişin verildiği andan bu yana geçen süreye göre hesaplanır.
- **Sipariş düzenleme:** sipariş hazırlanırken adedi ve teslimat bilgileri değiştirilebilir; tutar yeniden hesaplanır. Kurye yola çıktıktan sonra sipariş değiştirilemez.
- **Sipariş iptali:** iptal etmeden önce onay penceresi gösterilir. Teslim edilmiş siparişler listeden kaldırılabilir.
- **Form doğrulama:** boş ad, geçersiz telefon numarası veya eksik adresle sipariş verilemez; hatalar alanın altında gösterilir.
- Telefon, tablet ve bilgisayarda uyumlu görünüm.

## Kullanılan Teknolojiler

| Teknoloji | Kullanım amacı |
|---|---|
| React 19 | Arayüz |
| TypeScript | Tür güvenliği |
| Vite | Geliştirme sunucusu ve derleme |
| Tailwind CSS 4 | Stil |
| React Router | Sayfalar arası geçiş |
| LocalStorage | Siparişlerin tarayıcıda saklanması |

## Kurulum

Node.js 20 veya üzeri gerekir.

```bash
npm install
npm run dev
```

Geliştirme sunucusu açıldıktan sonra terminalde yazan adres (varsayılan `http://localhost:5173`) tarayıcıda açılır.

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusunu başlatır |
| `npm run build` | TypeScript kontrolünden sonra yayına hazır dosyaları `dist` klasörüne üretir |
| `npm run preview` | Üretilen `dist` klasörünü yerelde çalıştırır |
| `npm run lint` | Kod kontrolü yapar |

## Klasör Yapısı

```
src/
├── components/   → tekrar kullanılan arayüz parçaları (sipariş formu, sipariş kartı, onay penceresi, sayfa düzeni)
│   └── workshop/ → pizza oluşturma parçaları (seçenek kartı, malzeme tepsisi, sürüklenebilir malzeme, sipariş fişi, pizza çizimi, mutfak zamanlayıcısı, fırın termometresi, fırın ateşi)
├── pages/        → sayfalar (ana sayfa, pizza oluşturma, siparişlerim, sipariş detayı, sipariş düzenleme, bulunamadı)
├── interfaces/   → sipariş ve pizza veri yapılarının TypeScript tanımları
├── services/     → siparişlerin LocalStorage'da saklanması
├── data/         → menü: boylar, hamur tipleri, soslar, malzemeler ve fiyatlar
└── context/      → bildirim (toast) altyapısı
public/
├── images/       → pizza ve mutfak görselleri
└── _redirects    → Netlify'da sayfa adreslerinin doğrudan açılabilmesi için yönlendirme
```

## Sayfalar

| Adres | Sayfa |
|---|---|
| `/` | Ana sayfa: nasıl çalışır, fiyatlar ve malzemeler |
| `/siparis/olustur` | Pizzanı oluştur (hamur, sos, malzemeler, fırın, teslimat) |
| `/sepet` | Sepet ve sipariş verme |
| `/siparislerim` | Siparişlerim listesi |
| `/siparis/:id` | Sipariş detayı, iptal |
| `/siparis/:id/duzenle` | Siparişi düzenleme |

## Veri Saklama

Siparişler tarayıcıda `lulus:orders` anahtarıyla saklanır. Bu nedenle her ziyaretçinin siparişleri kendine aittir; bir cihazda verilen sipariş başka bir cihazda görünmez. Tarayıcı verileri temizlendiğinde siparişler de silinir. Gerçek ödeme veya teslimat yapılmaz.

## Hazırlayan

Eylül Ağcı
