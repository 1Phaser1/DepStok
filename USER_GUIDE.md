# DepoStok Kullanım Kılavuzu

Bu kılavuz DepoStok uygulamasını günlük depo/stok işleri için kullanmayı anlatır.

## Giriş Yapma

1. DepoStok uygulamasını açın.
2. Login ekranında e-posta ve şifre girin.
3. Varsayılan admin bilgileri:

```text
Email: admin@depostok.com
Şifre: Admin123!
```

## Kategori Ekleme

1. Sol menüden `Kategoriler` sayfasına girin.
2. Kategori adını yazın.
3. Kaydet butonuna basın.

Örnek: `Split Klima`, `Salon Tipi Klima`, `VRF Sistem`

## Depo Lokasyonu Ekleme

1. Sol menüden `Depo Lokasyonları` sayfasına girin.
2. Lokasyon adı, raf kodu ve açıklama alanlarını doldurun.
3. Kaydet butonuna basın.

Örnek: `Ana Depo`, `A-01`

## Tedarikçi Ekleme

1. Sol menüden `Tedarikçiler` sayfasına girin.
2. Firma adı, telefon, e-posta ve adres bilgilerini girin.
3. Kaydet butonuna basın.

Tedarikçi bilgisi stok girişi sırasında kullanılabilir.

## Müşteri Ekleme

1. Sol menüden `Müşteriler` sayfasına girin.
2. Müşteri adı, telefon, e-posta ve adres bilgilerini girin.
3. Kaydet butonuna basın.

Müşteri bilgisi stok çıkışı sırasında kullanılabilir.

## Ürün Ekleme

1. Sol menüden `Ürünler` sayfasına girin.
2. `Yeni Ürün` butonuna basın.
3. Marka, model, BTU, kategori, depo lokasyonu, minimum stok, mevcut stok ve fiyat alanlarını doldurun.
4. İsterseniz seri numarası, barkod ve açıklama ekleyin.
5. Kaydet butonuna basın.

Seri numarası ve barkod benzersiz olmalıdır.

## Ürün Düzenleme

1. `Ürünler` sayfasında düzenlenecek ürünü bulun.
2. Düzenle butonuna basın.
3. Bilgileri güncelleyin.
4. Kaydet butonuna basın.

## Stok Girişi Yapma

1. Sol menüden `Stok Girişi` sayfasına girin.
2. Ürünü seçin.
3. Giriş miktarını yazın.
4. İsterseniz tedarikçi, araç plakası, not ve irsaliye ekleyin.
5. Kaydet butonuna basın.

Stok girişi sonrası ürünün mevcut stok adedi artar ve dashboard güncellenir.

## Stok Çıkışı Yapma

1. Sol menüden `Stok Çıkışı` sayfasına girin.
2. Ürünü seçin.
3. Çıkış miktarını yazın.
4. İsterseniz müşteri, araç plakası, not ve irsaliye ekleyin.
5. Kaydet butonuna basın.

Stok çıkışı sonrası ürünün mevcut stok adedi azalır ve dashboard güncellenir.

## Stoktan Fazla Çıkış

Mevcut stoktan fazla çıkış yapılamaz. Böyle bir işlem denenirse uygulama Türkçe hata mesajı gösterir ve stok değişmez.

## İrsaliye Ekleme

Stok girişi veya stok çıkışı formunda irsaliye alanından dosya seçebilirsiniz.

Desteklenen dosya türleri:

- PDF
- JPG
- PNG

Desktop sürümde dosyalar burada tutulur:

```text
%APPDATA%/DepoStok/uploads
```

## Hareketleri Görme

1. Sol menüden `Hareketler` sayfasına girin.
2. Stok giriş/çıkış geçmişini görüntüleyin.
3. Tarih, ürün veya hareket tipine göre filtreleme yapın.
4. İrsaliye varsa görüntüleme bağlantısını kullanın.

## Dashboard Okuma

Dashboard ekranında:

- Toplam ürün sayısı
- Toplam stok adedi
- Kritik stok sayısı
- Toplam stok değeri
- Son stok hareketleri
- Grafikler
- Kritik stok listesi

görüntülenir.

## Kritik Stok Nedir?

Bir ürünün mevcut stoğu minimum stok seviyesine eşit veya daha düşükse kritik stokta kabul edilir. Bu ürünler dashboard üzerinde uyarı olarak görünür.

## Raporları Kullanma

1. Sol menüden `Raporlar` sayfasına girin.
2. Stok raporu veya hareket raporunu görüntüleyin.
3. Hareket raporunda tarih filtresi kullanabilirsiniz.

## Kullanıcı Yönetimi

1. Sol menüden `Kullanıcılar` sayfasına girin.
2. Yeni kullanıcı ekleyin veya mevcut kullanıcıyı düzenleyin.
3. Kullanıcı rolünü seçin.

Roller:

- `ADMIN`: tüm işlemleri yapabilir.
- `WAREHOUSE_STAFF`: stok giriş/çıkış işlemleri yapabilir.
- `MANAGER`: dashboard ve raporları görüntüleyebilir.
