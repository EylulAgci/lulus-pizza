# Lulu's

Müşterinin pizzasını hamurundan baharatına kadar adım adım, etkileşimli olarak hazırlayıp sipariş verebildiği bir taş fırın pizzacısı sitesi. React, TypeScript ve Tailwind CSS ile geliştirildi. Sepet ve siparişler tarayıcının LocalStorage alanında saklanır; sunucu veya üyelik gerekmez.

**Canlı site:** https://lulus-pizza.netlify.app

![Lulu's ana sayfası](docs/ekran-goruntuleri/1-ana-sayfa.png)

## Ekran Görüntüleri

| Pizza oluşturma | Teslimat |
|---|---|
| ![Malzeme adımında pizza oluşturma ekranı](docs/ekran-goruntuleri/2-pizza-olustur.png) | ![Teslimat adımında adres notu ve pizza kutusu](docs/ekran-goruntuleri/3-teslimat.png) |

| Sepet | Sipariş detayı |
|---|---|
| ![Sepetteki pizzalar ve sipariş formu](docs/ekran-goruntuleri/4-sepet.png) | ![Sipariş durumu ve sipariş fişi](docs/ekran-goruntuleri/5-siparis-detayi.png) |

**Sofra planlayıcısı**

![Kişi sayısına göre pizza ve tutar hesaplayan sofra planlayıcısı](docs/ekran-goruntuleri/6-sofra.png)

**Müşteri yorumları**

![İpe mandalla asılmış sipariş fişleri şeklinde müşteri yorumları](docs/ekran-goruntuleri/7-yorumlar.png)

## Özellikler

### Ana sayfa
- Hazır pizzaların döndüğü bir açılış bölümü.
- Menü: altı hazır pizza fiyatlarıyla listelenir. Her pizza doğrudan sepete eklenebilir ya da oluşturucuda açılıp değiştirilebilir.
- Nasıl çalışır bölümü, kişi sayısına göre kaç pizza gerektiğini ve tutarı hesaplayan sofra planlayıcısı ve müşteri yorumları.

### Pizzanı oluştur
Sipariş, bütün ekranı kaplayan bir mutfak tezgahında altı adımda hazırlanır. Yan taraftaki sipariş fişi seçilen her şeyi fiyatıyla birlikte anında gösterir.

1. **Hamur:** sayfa açılınca hamur merdaneyle açılır. Boy (küçük, orta, büyük) ve hamur tipi (ince, normal, kalın) seçilir; seçilen boya göre hamur tezgahta büyüyüp küçülür.
2. **Sos:** sekiz sos (domates, acı, barbekü, krema, beşamel, ranch, pesto, ballı acılı) tepeden görünen kaplarda durur; seçilen sos hamura dökülür.
3. **Malzemeler:** on dokuz malzeme çelik kaplarda fiyatlarıyla durur. Malzeme tutulup pizzanın üstüne bırakılır ve bütün pizzaya serpilir. Dokunarak da eklenip kaldırılabilir.
4. **Baharat:** sekiz baharat isteğe bağlı olarak aynı şekilde serpilir.
5. **Fırın:** taş fırın yukarıdan görünür. Kürek pizzayı fırına sürer, pişerken fırının ağzından kıvılcımlar saçılır.
6. **Teslimat:** pişen pizza kutuya konur. Ad soyad, telefon, adres ve not, kağıda yazılmış bir not görünümündeki forma girilir.

Hazır bir pizza seçildiğinde fiyatına yüzde 10 menü indirimi uygulanır. Beş ve üzeri pizzada yüzde 15 indirim yapılır.

### Sepet
- Oluşturucuda tasarlanan pizzalar ve menüden eklenen hazır pizzalar sepette toplanır.
- Sipariş verilmeden sayfadan çıkılırsa tasarlanan pizza kaybolmaz, sepete kaydedilir.
- Sepetteki pizzanın adedi artırılıp azaltılabilir, pizza sıfırdan başlamadan düzenlenebilir ya da sepetten çıkarılabilir.
- Adres bir kez yazılır ve bütün pizzalar tek bir sipariş olarak verilir; tek bir fişte ara toplamlar ve genel toplam gösterilir.

### Siparişlerim
- **Ekleme:** sepetten ya da oluşturucunun teslimat adımından sipariş verilir.
- **Listeleme:** birlikte verilen pizzalar tek bir siparişte, tek satırda listelenir; her pizzanın altında sosu, malzemeleri ve baharatları yazar.
- **Güncelleme:** sipariş hazırlanırken teslimat bilgileri ve adet değiştirilebilir, tutar yeniden hesaplanır. Kurye yola çıktıktan sonra sipariş değiştirilemez.
- **Silme:** sipariş, onay penceresinden sonra iptal edilir.
- Sipariş sayfasındaki durum çubuğu (hazırlanıyor, yolda, teslim edildi) çizgisel animasyonlarla gösterilir. Durum, siparişin verildiği andan bu yana geçen süreye göre hesaplanır.

### Genel
- **Form doğrulama:** boş ad, geçersiz telefon numarası veya eksik adresle sipariş verilemez; hatalar alanın altında gösterilir.
- Telefon, tablet ve bilgisayarda uyumlu görünüm. Telefonda malzeme tepsileri ve yorumlar parmakla yana kaydırılır.
- Klavyeyle kullanım ve ekran okuyucular için etiketler.

## Kullanılan Teknolojiler

| Teknoloji | Kullanım amacı |
|---|---|
| React 19 | Arayüz |
| TypeScript | Tür güvenliği |
| Vite | Geliştirme sunucusu ve derleme |
| Tailwind CSS 4 | Stil |
| React Router | Sayfalar arası geçiş |
| LocalStorage | Sepetin ve siparişlerin tarayıcıda saklanması |
| Netlify | Yayın |

## Kurulum

Node.js 20 veya üzeri gerekir.

```bash
git clone https://github.com/EylulAgci/lulus-pizza.git
cd lulus-pizza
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
├── components/   → tekrar kullanılan arayüz parçaları (sipariş formu, sipariş kartı, sipariş durumu, onay penceresi, sayfa düzeni)
│   ├── home/     → ana sayfa bölümleri (açılış, menü, nasıl çalışır, sofra planlayıcısı, yorumlar)
│   └── workshop/ → pizza oluşturma parçaları (seçenek kartı, malzeme tepsisi, sürüklenebilir malzeme, sipariş fişi, pizza çizimi, fırın ateşi)
├── pages/        → sayfalar (ana sayfa, pizza oluşturma, sepet, siparişlerim, sipariş detayı, sipariş düzenleme, bulunamadı)
├── interfaces/   → sipariş ve pizza veri yapılarının TypeScript tanımları
├── services/     → sepetin ve siparişlerin LocalStorage'da saklanması
├── data/         → menü: boylar, hamur tipleri, soslar, malzemeler, baharatlar, hazır pizzalar ve fiyatlar
└── context/      → bildirim (toast) altyapısı
public/
├── images/       → pizza ve mutfak görselleri
└── _redirects    → Netlify'da sayfa adreslerinin doğrudan açılabilmesi için yönlendirme
docs/
└── ekran-goruntuleri/ → README'deki ekran görüntüleri
```

## Sayfalar

| Adres | Sayfa |
|---|---|
| `/` | Ana sayfa: menü, nasıl çalışır, sofra planlayıcısı, yorumlar |
| `/siparis/olustur` | Pizzanı oluştur (hamur, sos, malzemeler, baharat, fırın, teslimat) |
| `/sepet` | Sepet ve sipariş verme |
| `/siparislerim` | Siparişlerim listesi |
| `/siparis/:id` | Sipariş detayı ve iptal |
| `/siparis/:id/duzenle` | Siparişi düzenleme |

## Veri Saklama

| Anahtar | İçerik |
|---|---|
| `lulus:orders` | Verilen siparişler |
| `lulus:sepet` | Sepetteki pizzalar |
| `lulus:adres` | Son yazılan teslimat bilgileri |

Veriler ziyaretçinin kendi tarayıcısında saklanır; bir cihazda verilen sipariş başka bir cihazda görünmez. Tarayıcı verileri temizlendiğinde siparişler de silinir. Gerçek ödeme veya teslimat yapılmaz.

## Hazırlayan

Eylül Ağcı
