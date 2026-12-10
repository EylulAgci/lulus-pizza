# Recipe Website

Tariflerini ekleyip listeleyebileceğin, düzenleyip silebileceğin bir tarif sitesi. React, TypeScript ve Tailwind CSS ile geliştirildi. Veriler tarayıcının LocalStorage alanında saklanır; sunucu veya üyelik gerekmez.

> Bu proje geliştirme aşamasındadır. Canlı bağlantı ve ekran görüntüleri yayına alındıktan sonra eklenecektir.

## Özellikler

- **Tarif ekleme:** ad, kategori, açıklama, porsiyon, süre, zorluk, görsel adresi, malzemeler ve adımlar. Malzemeler "Hamur", "Sos" gibi bölümlere ayrılabilir.
- **Listeleme:** tarif kartları, tarif adı ve malzemeye göre arama, kategoriye göre filtreleme.
- **Güncelleme:** tarifin bütün alanları aynı form üzerinden düzenlenebilir.
- **Silme:** silmeden önce onay penceresi gösterilir.
- **Form doğrulama:** boş tarif adı, geçersiz porsiyon veya süre, malzemesiz ya da adımsız tarif kaydedilmez; hatalar alanın altında gösterilir.
- **Pizza atölyesi:** pizza, bütün ekranı kaplayan bir mutfak tezgahında dört adımda, etkileşimli olarak hazırlanır. Hamur malzemeleri yandan görünen bir miksere, sos malzemeleri ocaktaki tencereye sürüklenir; her malzeme eklenirken miktarı ve birimi (g, kg, ml, su bardağı gibi) küçük bir pencereden seçilir. Un paketi, su bardağı ve yağ şişesi kabın üstünde eğilerek içindekini döker; tuz, maya ve kekik serpilir. Hangi malzemelerin kullanılacağı kullanıcıya bırakılmıştır. Sos malzemeleri eklendikçe tencerede sos belirir. Mikser çalıştırılınca yoğurma kancası döner, sos kaşıkla karıştırılarak pişer. Ardından hamur kendiliğinden merdaneyle açılır ve soslanır. Pizza malzemeleri, pizzacılardaki gibi tepeden görünen çelik kaplarda durur; eldivenli bir elle tutulup pizzanın üstüne getirilir ve bütün pizzaya serpilir. Fırın adımı tek bir sahnedir: taş döşeli zeminde duran fırın yukarıdan görünür, önünde küreğin üstünde pizza durur. Pişme süresi mutfak zamanlayıcısının, sıcaklık ise fırın termometresinin ibresi çevrilerek seçilir. Onaylanınca kürek pizzayı fırının ağzından kubbenin altına sürer; pişerken fırının ağzından kıvılcımlar saçılır; seçilen ayara göre pizza soluk, kıvamında ya da yanık çıkar ve sonunda kürekle fırından alınır. Adım başlığı, ilerleme ve ana düğme ekranın altındaki çubukta durur. Yan taraftaki not kağıdı eklenen her malzemeyi ve miktarını gösterir, satıra dokunarak miktar değiştirilebilir. Bitince pizza, malzemeleri ve yapılış adımlarıyla birlikte tariflere kaydedilir; kapağında hazırlanan pizzanın kendisi görünür. Malzemeler dokunarak da eklenebildiği için telefonda da kullanılabilir.
- **Örnek tarifler:** ilk açılışta defter sekiz örnek tarifle başlar. Bütün tarifler silinirse örnekler tek tıkla geri getirilebilir.
- Telefon, tablet ve bilgisayarda uyumlu görünüm.

## Kullanılan Teknolojiler

| Teknoloji | Kullanım amacı |
|---|---|
| React 19 | Arayüz |
| TypeScript | Tür güvenliği |
| Vite | Geliştirme sunucusu ve derleme |
| Tailwind CSS 4 | Stil |
| React Router | Sayfalar arası geçiş |
| LocalStorage | Verilerin tarayıcıda saklanması |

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
├── components/   → tekrar kullanılan arayüz parçaları (kart, form, onay penceresi, sayfa düzeni)
│   └── workshop/ → atölye parçaları (malzeme tepsisi, sürüklenebilir malzeme, not kağıdı, pizza çizimi, dökme animasyonu, mutfak zamanlayıcısı, fırın termometresi, fırın ateşi)
├── pages/        → sayfalar (tarif listesi, detay, yeni tarif, düzenleme, atölye, bulunamadı)
├── interfaces/   → tarif ve atölye veri yapılarının TypeScript tanımları
├── services/     → LocalStorage işlemleri ve atölyede hazırlanan pizzanın tarife çevrilmesi
├── data/         → kategoriler, birimler, örnek tarifler ve atölye malzemeleri
└── context/      → bildirim (toast) altyapısı
public/
├── images/       → tarif ve atölye görselleri
└── _redirects    → Netlify'da sayfa adreslerinin doğrudan açılabilmesi için yönlendirme
```

## Sayfalar

| Adres | Sayfa |
|---|---|
| `/` | Tarif listesi, arama ve kategori filtresi |
| `/atolye` | Atölyede hazırlanacak yemeğin seçimi |
| `/atolye/pizza` | Pizza atölyesi |
| `/tarif/yeni` | Yeni tarif ekleme |
| `/tarif/:id` | Tarif detayı |
| `/tarif/:id/duzenle` | Tarifi düzenleme |

## Veri Saklama

Tarifler tarayıcıda `recipe-website:recipes` anahtarıyla saklanır. Bu nedenle her ziyaretçinin defteri kendine aittir; bir cihazda eklenen tarif başka bir cihazda görünmez. Tarayıcı verileri temizlendiğinde eklenen tarifler de silinir.

## Hazırlayan

Eylül Ağcı
