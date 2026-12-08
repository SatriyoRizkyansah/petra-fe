import Link from "next/link";
import { ArrowRight, BarChart3, CircleHelp, LayoutGrid, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AuthUser } from "@/lib/auth-types";

export function PortalDashboard({ user }: { user: AuthUser }) {
  return (
    <section className="dashboard-page space-y-6">
      <PageHeader title="Dashboard" description={"Selamat datang, " + (user.full_name || user.email) + ". Pilih aplikasi untuk mulai bekerja."} className="dashboard-page-header" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary"><BarChart3 size={22} /></span>
            <div><CardTitle>Aplikasi ICP</CardTitle><p className="mt-1 text-sm text-muted-foreground">Analisis data dan prediksi harga Indonesian Crude Price.</p></div>
          </CardHeader>
          <CardContent><Link href="/dashboard/aplikasi/icp" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Buka aplikasi <ArrowRight size={16} /></Link></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-lg bg-muted text-foreground"><LayoutGrid size={22} /></span>
            <div><CardTitle>Workspace aplikasi</CardTitle><p className="mt-1 text-sm text-muted-foreground">Lihat modul yang tersedia di portal.</p></div>
          </CardHeader>
          <CardContent><Link href="/dashboard/aplikasi" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Lihat aplikasi <ArrowRight size={16} /></Link></CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Akun Anda</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="font-medium text-foreground">{user.full_name || "Nama belum diatur"}</p><p className="text-sm text-muted-foreground">{user.email}</p></div>
          <div className="flex flex-wrap gap-2">{user.roles.map((role) => <Badge variant="outline" key={role.id}>{role.name}</Badge>)}</div>
        </CardContent>
      </Card>
    </section>
  );
}

export function ApplicationCatalog({ user }: { user: AuthUser }) {
  const isAdmin = user.roles.some((role) => role.code === "admin");
  return (
    <section className="dashboard-page space-y-6">
      <PageHeader title="Aplikasi" description="Pilih modul yang ingin digunakan." className="dashboard-page-header" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card className="flex flex-col">
          <CardHeader className="flex-row items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary"><BarChart3 size={22} /></span>
            <div><CardTitle>ICP</CardTitle><p className="mt-1 text-sm text-muted-foreground">Analisis & Prediksi Indonesian Crude Price</p></div>
          </CardHeader>
          <CardContent className="mt-auto"><Link href="/dashboard/aplikasi/icp" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Buka modul <ArrowRight size={16} /></Link></CardContent>
        </Card>
        {isAdmin ? <Card className="flex flex-col">
          <CardHeader className="flex-row items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><ShieldCheck size={22} /></span>
            <div><CardTitle>Manajemen Role</CardTitle><p className="mt-1 text-sm text-muted-foreground">Kelola role akses dan penugasannya kepada pengguna.</p></div>
          </CardHeader>
          <CardContent className="mt-auto"><Link href="/dashboard/aplikasi/manajemen-role" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Kelola role <ArrowRight size={16} /></Link></CardContent>
        </Card> : null}
      </div>
    </section>
  );
}

export function ProfilePage({ user }: { user: AuthUser }) {
  return (
    <section className="dashboard-page space-y-6">
      <PageHeader title="Profil" description="Informasi akun dan peran yang diberikan kepada Anda." className="dashboard-page-header" />
      <Card>
        <CardHeader><CardTitle>Informasi Akun</CardTitle></CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nama</p><p className="mt-1 font-medium">{user.full_name || "Belum diatur"}</p></div>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Email</p><p className="mt-1 font-medium">{user.email}</p></div>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</p><p className="mt-1 inline-flex items-center gap-2 font-medium"><ShieldCheck size={16} className="text-primary" />{user.is_active ? "Aktif" : "Nonaktif"}</p></div>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Terdaftar</p><p className="mt-1 font-medium">{new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(user.created_at))}</p></div>
          <div className="sm:col-span-2"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Role</p><div className="mt-2 flex flex-wrap gap-2">{user.roles.map((role) => <Badge variant="secondary" key={role.id} title={role.description}>{role.name}</Badge>)}</div></div>
        </CardContent>
      </Card>
    </section>
  );
}

export function HelpPage() {
  return (
    <section className="dashboard-page space-y-6">
      <PageHeader title="Bantuan" description="Panduan singkat menggunakan portal dan modul ICP." className="dashboard-page-header" />
      <Card>
        <CardHeader className="flex-row items-center gap-3"><CircleHelp size={22} className="text-primary" /><CardTitle>Memulai</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>Buka menu <strong className="text-foreground">Aplikasi</strong>, lalu pilih <strong className="text-foreground">ICP</strong>. Di dalam modul ICP, pilih Home, Exploratory Data Analysis, Statistical Forecasting, Supervised Learning, Unsupervised Learning, atau Deep Learning.</p>
          <p>Analisis prediksi dijalankan saat tombol Jalankan ditekan. Hasil dan metrik yang ditampilkan dihitung dari data historis ICP di backend.</p>
          <p>Untuk kendala akses akun, hubungi administrator portal.</p>
        </CardContent>
      </Card>
    </section>
  );
}
