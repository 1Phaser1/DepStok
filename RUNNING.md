# DepoStok Çalıştırma Notları

## Portlar

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`
- PostgreSQL database: `depostok`

## Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

## Ortam Dosyaları

Backend için:

```bash
cd backend
cp .env.example .env
```

Frontend için:

```bash
cd frontend
cp .env.example .env
```

Windows PowerShell kullanıyorsanız `cp` yerine şu komutu da kullanabilirsiniz:

```powershell
Copy-Item .env.example .env
```

## Admin Girişi

```text
Email: admin@depostok.com
Şifre: Admin123!
```

## Sık Görülen Sorunlar

### PostgreSQL bağlantı hatası

PostgreSQL servisinin çalıştığından ve `.env` içindeki `DATABASE_URL` değerinin doğru olduğundan emin olun.

### Database yok hatası

PostgreSQL içinde `depostok` database'i oluşturun:

```sql
CREATE DATABASE depostok;
```

### Prisma client hatası

Backend klasöründe şu komutu çalıştırın:

```bash
npx prisma generate
```

### Migration veya tablo hatası

Backend klasöründe migration ve seed komutlarını tekrar çalıştırın:

```bash
npx prisma migrate dev
npx prisma db seed
```

### Frontend API'ye bağlanamıyor

`frontend/.env` içinde şu değer olmalı:

```env
VITE_API_URL=http://localhost:5000
```

Backend tarafında CORS açıktır ve `FRONTEND_URL` değeri `http://localhost:5173` olmalıdır.

## GitHub Güvenliği

GitHub'a gönderilmemesi gerekenler:

- `.env`
- `node_modules`
- `dist`
- `build`
- log dosyaları
- gerçek upload/irsaliye dosyaları

GitHub'a gönderilecek örnek ortam dosyaları:

- `backend/.env.example`
- `frontend/.env.example`
