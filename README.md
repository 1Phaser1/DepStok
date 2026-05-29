# DepoStok

DepoStok, klima satışı ve teknik servis operasyonları için geliştirilmiş modern bir stok/depo yönetim sistemidir. Ürün stoklarını, depo giriş/çıkış hareketlerini, irsaliye dosyalarını, kritik stok uyarılarını, dashboard özetlerini ve raporları tek panelden yönetmeyi amaçlar.

## Kullanılan Teknolojiler

### Frontend

- React
- TypeScript
- Vite
- TailwindCSS
- shadcn/ui tarzı tekrar kullanılabilir UI bileşenleri
- React Router
- Axios
- Recharts

### Backend

- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT Authentication
- Role-based authorization
- Multer file upload
- bcrypt password hashing

### Database

- PostgreSQL

## Özellikler

- JWT tabanlı giriş sistemi
- ADMIN, WAREHOUSE_STAFF ve MANAGER rolleri
- Ürün, kategori, tedarikçi, müşteri ve depo lokasyonu CRUD işlemleri
- Stok giriş ve stok çıkış kayıtları
- Mevcut stoktan fazla çıkışı engelleme
- Ürün silmede güvenli soft delete yaklaşımı
- JPG, PNG ve PDF irsaliye yükleme
- İrsaliye görüntüleme bağlantıları
- Dashboard özet kartları
- Kritik stok uyarıları
- Son stok hareketleri
- En çok çıkan ürünler
- Stok ve hareket raporları
- Tarih filtreleme
- Responsive modern admin panel arayüzü
- Form validasyonları ve Türkçe hata mesajları

## Proje Klasör Yapısı

```text
DepoStok/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── suppliers/
│   │   ├── customers/
│   │   ├── stock-movements/
│   │   ├── dashboard/
│   │   ├── reports/
│   │   └── prisma/
│   ├── uploads/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   ├── pages/
│   │   └── types/
│   ├── .env.example
│   └── package.json
├── README.md
└── RUNNING.md
```

## Kurulum

Önce PostgreSQL içinde `depostok` adında bir database oluşturun.

```sql
CREATE DATABASE depostok;
```

Backend ve frontend ayrı çalışır.

## Backend Ayarları

Backend klasörüne girin:

```bash
cd backend
npm install
```

`.env.example` dosyasını `.env` olarak kopyalayın ve kendi PostgreSQL şifrenizi/JWT secret değerinizi yazın:

```bash
cp .env.example .env
```

Örnek backend `.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/depostok?schema=public"
JWT_SECRET="change_this_jwt_secret_before_production"
JWT_EXPIRES_IN="1d"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

Prisma client üretin, migration çalıştırın ve örnek verileri ekleyin:

```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

Backend geliştirme sunucusunu başlatın:

```bash
npm run start:dev
```

Backend adresi:

```text
http://localhost:5000
```

## Frontend Ayarları

Frontend klasörüne girin:

```bash
cd frontend
npm install
```

`.env.example` dosyasını `.env` olarak kopyalayın:

```bash
cp .env.example .env
```

Örnek frontend `.env`:

```env
VITE_API_URL=http://localhost:5000
```

Frontend geliştirme sunucusunu başlatın:

```bash
npm run dev
```

Frontend adresi:

```text
http://localhost:5173
```

## Admin Giriş Bilgileri

Seed işleminden sonra giriş için:

```text
Email: admin@depostok.com
Şifre: Admin123!
```

## API Endpoint Özeti

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Products

- `GET /products`
- `GET /products/:id`
- `POST /products`
- `PATCH /products/:id`
- `DELETE /products/:id`

### Stock Movements

- `POST /stock-movements/in`
- `POST /stock-movements/out`
- `GET /stock-movements`
- `GET /stock-movements/:id`

### Master Data

- `GET /categories`, `POST /categories`, `PATCH /categories/:id`, `DELETE /categories/:id`
- `GET /suppliers`, `POST /suppliers`, `PATCH /suppliers/:id`, `DELETE /suppliers/:id`
- `GET /customers`, `POST /customers`, `PATCH /customers/:id`, `DELETE /customers/:id`
- `GET /warehouse-locations`, `POST /warehouse-locations`, `PATCH /warehouse-locations/:id`, `DELETE /warehouse-locations/:id`

### Dashboard ve Reports

- `GET /dashboard/summary`
- `GET /reports/stock`
- `GET /reports/movements`

## Ekran Görüntüleri

GitHub'a ekran görüntüsü eklemek için ileride `docs/screenshots/` klasörü oluşturup aşağıdaki alanları doldurabilirsiniz.

```md
![Dashboard](docs/screenshots/dashboard.png)
![Ürünler](docs/screenshots/products.png)
![Stok Hareketleri](docs/screenshots/stock-movements.png)
```

## Güvenlik Notları

- `.env` dosyaları GitHub'a gönderilmez.
- `node_modules`, `dist`, `build`, loglar ve gerçek upload dosyaları GitHub'a gönderilmez.
- `backend/uploads` klasörü `.gitkeep` ile boş klasör olarak tutulur.
- Production ortamında güçlü bir `JWT_SECRET` kullanılmalıdır.
- Veritabanı şifresi ve gerçek bağlantı bilgileri sadece yerel `.env` dosyasında tutulmalıdır.

## Mülakatta Nasıl Anlatılır?

Bu proje full-stack bir depo yönetim MVP'si olarak anlatılabilir. Backend tarafında NestJS modüler mimarisi kullanıldı; authentication, role guard, Prisma servis katmanı ve stok hareketleri ayrı sorumluluklara bölündü. Stok giriş/çıkış işlemleri transaction mantığıyla ürün stoklarını güncelliyor ve hatalı çıkışları engelliyor.

Frontend tarafında React + TypeScript ile korumalı route yapısı, Axios interceptor, role bazlı menü görünümü, tablo/form ekranları ve Recharts dashboard grafikleri geliştirildi. Kullanıcı deneyimi için Türkçe validasyon mesajları, kritik stok uyarıları ve stok değişimlerinden sonra anlık dashboard yenileme akışı eklendi.

Projede ayrıca dosya upload akışı, seed data, migration komutları, güvenli `.gitignore` yapısı ve kurulum dokümantasyonu yer alıyor. Bu yüzden proje yalnızca demo ekran değil, gerçek kullanım senaryosuna yakın çalışan bir admin panel MVP'sidir.
