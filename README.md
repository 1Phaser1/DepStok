# DepoStok

DepoStok, klima satışı ve klima servisi yapan işletmeler için geliştirilmiş modern bir stok/depo yönetim sistemidir. Web geliştirme sürümü PostgreSQL ile çalışır; Windows desktop sürümü ise kullanıcıdan ek kurulum istemeden SQLite ile bağımsız çalışır.

## Özellikler

- JWT tabanlı giriş sistemi
- Rol bazlı yetkilendirme: `ADMIN`, `WAREHOUSE_STAFF`, `MANAGER`
- Ürün, kategori, depo lokasyonu, tedarikçi, müşteri ve kullanıcı yönetimi
- Stok girişi ve stok çıkışı
- Stoktan fazla çıkış engeli
- İrsaliye PDF/JPG/PNG yükleme ve görüntüleme
- Kritik stok uyarıları
- Dashboard özet kartları ve grafikler
- Stok ve hareket raporları
- Audit log altyapısı
- Windows installer ile bağımsız masaüstü kullanım

## Kullanılan Teknolojiler

Frontend:
- React
- TypeScript
- Vite
- TailwindCSS
- shadcn/ui
- React Router
- Axios
- Recharts

Backend:
- NestJS
- TypeScript
- Prisma ORM
- JWT Authentication
- Role-based authorization
- Multer file upload

Database:
- Web/development: PostgreSQL
- Desktop/installer: SQLite

Desktop:
- Electron
- electron-builder
- NSIS Windows installer

## Admin Giriş Bilgileri

```text
Email: admin@depostok.com
Şifre: Admin123!
```

## Web Geliştirme Kurulumu

PostgreSQL üzerinde `depostok` veritabanını hazırlayın.

Backend:

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Varsayılan adresler:

```text
Backend: http://localhost:5000
Frontend: http://localhost:5173
```

## Desktop Uygulama Kurulumu

Hazır installer dosyası:

```text
release/DepoStok Setup.exe
```

Kullanıcı bu dosyayı çalıştırır. Kurulumdan sonra:

- Masaüstünde DepoStok kısayolu oluşur.
- Başlat menüsünde DepoStok görünür.
- Uygulama çift tıklanınca ayrı Windows penceresinde açılır.
- PostgreSQL, Node.js, npm, VS Code veya terminal gerekmez.

## Installer Üretme

Proje kök dizininde:

```bash
npm install
npm run desktop:package
```

Çıktı:

```text
release/DepoStok Setup.exe
```

`release/` klasörü GitHub'a gönderilmez. Installer dosyası GitHub Release alanına ayrıca eklenebilir.

## Desktop Veri Konumları

SQLite veritabanı:

```text
%APPDATA%/DepoStok/depostok.db
```

İrsaliye upload klasörü:

```text
%APPDATA%/DepoStok/uploads
```

Backend logları:

```text
%APPDATA%/DepoStok/logs
```

## Kullanım Kılavuzu

Detaylı kullanım adımları için:

[USER_GUIDE.md](./USER_GUIDE.md)

## Test Checklist

Teslim öncesi kontrol listesi:

[TEST_CHECKLIST.md](./TEST_CHECKLIST.md)

## API Modülleri

- `Auth`: register, login, me
- `Users`: kullanıcı yönetimi
- `Products`: ürün CRUD
- `Categories`: kategori CRUD
- `Suppliers`: tedarikçi CRUD
- `Customers`: müşteri CRUD
- `WarehouseLocations`: depo lokasyonu CRUD
- `StockMovements`: stok giriş/çıkış ve hareket listesi
- `DeliveryNotes`: irsaliye görüntüleme
- `Dashboard`: özet ve grafik verileri
- `Reports`: stok ve hareket raporları
- `AuditLogs`: işlem kayıtları

## Veritabanı Açıklaması

Web geliştirme modunda Prisma ana şeması PostgreSQL kullanır:

```text
backend/prisma/schema.prisma
```

Desktop modunda ayrı SQLite şeması kullanılır:

```text
backend/prisma/schema.desktop.prisma
```

Desktop ilk açılışta otomatik olarak:

- SQLite dosyasını oluşturur.
- Tabloları oluşturur.
- Admin kullanıcıyı seed eder.
- Minimum başlangıç verisi olarak bir kategori ve bir depo lokasyonu ekler.

## Güvenlik Notları

- `.env` dosyaları GitHub'a gönderilmez.
- `node_modules`, `dist`, `build`, `release`, `logs`, SQLite `.db` dosyaları ve gerçek upload dosyaları GitHub'a gönderilmez.
- Örnek ortam dosyaları `.env.example` olarak tutulur.
- Production desktop paketinde kod imzalama sertifikası yoksa Windows SmartScreen uyarısı görülebilir.

## Ekran Görüntüleri

Bu alana GitHub üzerinde ekran görüntüleri eklenebilir:

- Login
- Dashboard
- Ürünler
- Stok Girişi
- Stok Çıkışı
- Raporlar

## Proje Yapısı

```text
DepoStok/
├── backend/
├── frontend/
├── desktop/
├── DESKTOP.md
├── USER_GUIDE.md
├── TEST_CHECKLIST.md
└── README.md
```
