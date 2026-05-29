# DepoStok Desktop

DepoStok desktop sürümü, Windows bilgisayarda ek yazılım kurmadan çalışan bağımsız masaüstü uygulamasıdır.

## Nasıl Çalışır?

- Electron uygulama penceresini açar.
- React frontend bu pencere içinde yüklenir.
- NestJS backend Electron tarafından otomatik başlatılır.
- Desktop modda PostgreSQL kullanılmaz.
- Veriler SQLite dosyasında saklanır.

## Gerekenler

Başka bilgisayarda gerekli değildir:

- PostgreSQL: Hayır
- Node.js: Hayır
- npm: Hayır
- VS Code: Hayır
- Terminal kullanımı: Hayır

Kullanıcı sadece installer dosyasını çalıştırır:

```text
DepoStok Setup.exe
```

## Installer Üretme

Proje kök dizininde:

```bash
npm install
npm run desktop:package
```

Installer burada oluşur:

```text
release/DepoStok Setup.exe
```

## Kurulum Sonrası

Installer tamamlanınca:

- Masaüstünde DepoStok kısayolu oluşur.
- Başlat menüsünde DepoStok görünür.
- Çift tıklayınca uygulama açılır.
- Login ekranı gelir.

## SQLite Dosyası

Desktop veritabanı:

```text
%APPDATA%/DepoStok/depostok.db
```

İlk açılışta dosya yoksa otomatik oluşturulur.

## Upload Dosyaları

İrsaliye PDF/JPG/PNG dosyaları:

```text
%APPDATA%/DepoStok/uploads
```

## Log Dosyaları

Backend logları:

```text
%APPDATA%/DepoStok/logs
```

## İlk Açılış Seed Verisi

İlk açılışta otomatik oluşturulur:

- 1 admin kullanıcı
- 1 kategori
- 1 depo lokasyonu

Gereksiz demo ürün veya stok hareketi eklenmez.

## Admin Bilgileri

```text
Email: admin@depostok.com
Şifre: Admin123!
```

## Geliştirme Modu

```bash
npm run desktop:dev
```

Bu komut desktop modda SQLite backend'i otomatik başlatır ve Electron penceresini açar.

## Notlar

- Web/development sürümü PostgreSQL ile çalışmaya devam eder.
- Desktop/installer sürümü SQLite kullanır.
- `release/` klasörü GitHub'a gönderilmez.
- Özel kod imzalama sertifikası olmadığı için Windows SmartScreen uyarısı görülebilir.
