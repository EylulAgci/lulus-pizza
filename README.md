# Recipe Website

Tariflerini ekleyip listeleyebileceğin, düzenleyip silebileceğin bir tarif sitesi. React, TypeScript ve Tailwind CSS ile geliştirildi. Veriler tarayıcının LocalStorage alanında saklanır; sunucu veya üyelik gerekmez.

> Bu proje geliştirme aşamasındadır. Canlı bağlantı ve ekran görüntüleri yayına alındıktan sonra eklenecektir.

## Özellikler

- **Tarif ekleme:** ad, kategori, açıklama, porsiyon, süre, zorluk, görsel adresi, malzemeler ve adımlar. Malzemeler "Hamur", "Sos" gibi bölümlere ayrılabilir.
- **Listeleme:** tarif kartları, tarif adı ve malzemeye göre arama, kategoriye göre filtreleme.
- **Güncelleme:** tarifin bütün alanları aynı form üzerinden düzenlenebilir.
- **Silme:** silmeden önce onay penceresi gösterilir.
- **Form doğrulama:** boş tarif adı, geçersiz porsiyon veya süre, malzemesiz ya da adımsız tarif kaydedilmez; hatalar alanın altında gösterilir.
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
├── pages/        → sayfalar (tarif listesi, detay, yeni tarif, düzenleme, bulunamadı)
├── interfaces/   → tarif veri yapısının TypeScript tanımları
├── services/     → LocalStorage okuma ve yazma işlemleri
├── data/         → kategoriler, birimler ve örnek tarifler
└── context/      → bildirim (toast) altyapısı
public/
├── images/       → tarif görselleri
└── _redirects    → Netlify'da sayfa adreslerinin doğrudan açılabilmesi için yönlendirme
```

## Sayfalar

| Adres | Sayfa |
|---|---|
| `/` | Tarif listesi, arama ve kategori filtresi |
| `/tarif/yeni` | Yeni tarif ekleme |
| `/tarif/:id` | Tarif detayı |
| `/tarif/:id/duzenle` | Tarifi düzenleme |

## Veri Saklama

Tarifler tarayıcıda `recipe-website:recipes` anahtarıyla saklanır. Bu nedenle her ziyaretçinin defteri kendine aittir; bir cihazda eklenen tarif başka bir cihazda görünmez. Tarayıcı verileri temizlendiğinde eklenen tarifler de silinir.

## Hazırlayan

Eylül Ağcı
