# DepoStok Test Checklist

Bu liste teslim öncesi temel kabul testleri için kullanılır.

## Kimlik Doğrulama

- [ ] Admin kullanıcı ile login çalışıyor.
- [ ] Hatalı şifre ile login reddediliyor.
- [ ] Yetkisiz kullanıcı korumalı sayfalara giremiyor.

## Ürün Yönetimi

- [ ] Ürün ekleme çalışıyor.
- [ ] Ürün düzenleme çalışıyor.
- [ ] Ürün silme/güvenli pasifleştirme çalışıyor.
- [ ] Ürün arama ve filtreleme çalışıyor.

## Ana Veri Sayfaları

- [ ] Kategori ekleme/düzenleme/silme çalışıyor.
- [ ] Depo lokasyonu ekleme/düzenleme/silme çalışıyor.
- [ ] Tedarikçi ekleme/düzenleme/silme çalışıyor.
- [ ] Müşteri ekleme/düzenleme/silme çalışıyor.

## Stok İşlemleri

- [ ] Stok girişi çalışıyor.
- [ ] Stok çıkışı çalışıyor.
- [ ] Stoktan fazla çıkış engelleniyor.
- [ ] Stok hareketi kayıt altına alınıyor.
- [ ] İrsaliye PDF yükleme çalışıyor.
- [ ] İrsaliye JPG/PNG yükleme çalışıyor.
- [ ] İrsaliye görüntüleme çalışıyor.

## Dashboard ve Raporlar

- [ ] Stok girişi sonrası dashboard güncelleniyor.
- [ ] Stok çıkışı sonrası dashboard güncelleniyor.
- [ ] Kritik stok uyarısı doğru görünüyor.
- [ ] Stok raporu doğru veri gösteriyor.
- [ ] Hareket raporu tarih filtresiyle çalışıyor.

## Desktop/Installer

- [ ] `release/DepoStok Setup.exe` oluşuyor.
- [ ] Installer masaüstü kısayolu oluşturuyor.
- [ ] Installer Başlat menüsü kısayolu oluşturuyor.
- [ ] Uygulama çift tıklayınca açılıyor.
- [ ] Login ekranı geliyor.
- [ ] Uygulama kapat/aç sonrası veri kalıcı kalıyor.
- [ ] PostgreSQL kapalıyken desktop sürüm çalışıyor.
- [ ] Node.js kurulu olmayan bilgisayarda installer ile çalışma hedefi sağlanıyor.
- [ ] SQLite dosyası `%APPDATA%/DepoStok/depostok.db` altında oluşuyor.
- [ ] Upload dosyaları `%APPDATA%/DepoStok/uploads` altında oluşuyor.

## Güvenlik/GitHub

- [ ] `.env` dosyaları GitHub'a gönderilmiyor.
- [ ] `node_modules` GitHub'a gönderilmiyor.
- [ ] `dist`, `build`, `release` GitHub'a gönderilmiyor.
- [ ] SQLite `.db` dosyaları GitHub'a gönderilmiyor.
- [ ] Gerçek upload dosyaları GitHub'a gönderilmiyor.
- [ ] Log dosyaları GitHub'a gönderilmiyor.
