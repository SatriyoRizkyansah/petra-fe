# LEMIGAS Super Apps — Frontend

Frontend Next.js untuk portal aplikasi LEMIGAS. Shell, navigasi utama, token warna,
dan komponen UI memakai template yang tersedia. Modul ICP berada di dalam menu
Aplikasi dan mempertahankan susunan halaman sebelumnya.

## Menjalankan lokal

Jalankan backend di terminal pertama dari folder `be`:

```powershell
.\.venv\Scripts\Activate.ps1
python -m uvicorn petra_api.main:app --reload --host 127.0.0.1 --port 8000
```

Jalankan frontend di terminal kedua dari folder `fe`:

```powershell
npm install
npm run dev
```

Buka http://localhost:3000. Next.js meneruskan panggilan API melalui route server
dan menyimpan access token pada cookie HttpOnly. Backend URL default adalah
`http://127.0.0.1:8000`; jika backend berjalan di host lain, salin `.env.example`
menjadi `.env.local` lalu sesuaikan `BACKEND_API_URL`.

Jika database belum memiliki akun, buat akun admin dari folder `be`:

```powershell
python -m petra_api.db.bootstrap_admin
```

## Struktur

- `app/dashboard/` — dashboard shell dan route portal.
- `components/DashboardShell.tsx` — shell template dan navigasi global.
- `components/dashboard/` — halaman portal, katalog aplikasi, administrasi role, dan bantuan.
- `components/dashboard/RoleManagementPage.tsx` — modul admin untuk membuat role, mengubah detail, dan mengatur role pengguna.
- `components/icp/` — navigasi dalam modul ICP, chart, form, dan tabel analitik.
- `components/ui/` dan `components/common/` — komponen reusable dari template.
- `app/api/auth/` — proxy login, sesi, dan logout.
- `app/api/backend/` — proxy backend dengan bearer token dari cookie server.
- `lib/navigation.ts` — menu utama portal: Dashboard, Aplikasi, Pengelolaan, Bantuan.

Menu modul ICP: Home, Exploratory Data Analysis, Statistical Forecasting,
Supervised Learning, Unsupervised Learning, dan Deep Learning.
