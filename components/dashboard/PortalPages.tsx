import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChartNoAxesCombined,
  CircleHelp,
  Clock3,
  Layers3,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Waves,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AuthUser } from "@/lib/auth-types";

const linkButton = "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
const quietLinkButton = "inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-background/10 px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-background/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/40";

type ComingSoonCardProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  compact?: boolean;
};

function ComingSoonCard({ title, description, icon: Icon, compact = false }: ComingSoonCardProps) {
  return (
    <Card aria-disabled="true" className={`group relative flex overflow-hidden border-border/80 bg-gradient-to-br from-background to-muted/50 ${compact ? "min-h-[190px]" : "min-h-[260px]"}`}>
      <div className="pointer-events-none absolute -right-12 -top-14 size-40 rounded-full bg-muted blur-3xl transition-colors group-hover:bg-primary/5" />
      <CardContent className={`relative flex w-full flex-col ${compact ? "p-4" : "p-5"}`}>
        <div className="flex items-start justify-between gap-3">
          <span className={`grid place-items-center rounded-2xl border border-border bg-background text-muted-foreground shadow-sm ${compact ? "size-11" : "size-14"}`}>
            <Icon size={compact ? 21 : 24} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <Badge variant="outline" className="gap-1.5 bg-background/80 text-muted-foreground">
            <LockKeyhole size={12} aria-hidden="true" /> Coming soon
          </Badge>
        </div>
        <div className="mt-5">
          <CardTitle className={compact ? "text-base" : "text-lg"}>{title}</CardTitle>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-muted-foreground/50" />Sedang disiapkan</span>
          <span className="inline-flex items-center gap-1.5"><LockKeyhole size={13} aria-hidden="true" />Terkunci</span>
        </div>
      </CardContent>
    </Card>
  );
}

function IcpArtwork() {
  return (
    <div className="relative flex min-h-[230px] flex-col justify-between overflow-hidden bg-gradient-to-br from-primary via-slate-900 to-slate-950 p-5 text-primary-foreground sm:p-6">
      <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full bg-primary-foreground/10 blur-3xl" />
      <div className="relative flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-lg bg-primary-foreground/10 text-[var(--yellow-400)] ring-1 ring-primary-foreground/10"><Activity size={18} /></span>
          <div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/60">LATISHA · ANALYTICS</p><p className="mt-0.5 text-sm font-semibold">ICP Price Overview</p></div>
        </div>
        <span className="rounded-full border border-primary-foreground/15 bg-primary-foreground/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground/75">Monthly</span>
      </div>
      <div className="relative mt-8">
        <div className="mb-2 flex items-end justify-between">
        <div><p className="text-xs text-primary-foreground/60">Pratinjau visualisasi ICP</p><p className="mt-1 text-xl font-bold tracking-tight">Analisis terintegrasi</p></div>
          <ChartNoAxesCombined size={22} className="text-[var(--yellow-400)]" aria-hidden="true" />
        </div>
        <svg viewBox="0 0 360 105" className="h-24 w-full" aria-hidden="true" preserveAspectRatio="none">
          <defs>
            <linearGradient id="icp-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#f9c800" stopOpacity=".28" /><stop offset="100%" stopColor="#f9c800" stopOpacity="0" /></linearGradient>
          </defs>
          <path d="M0 82 C22 75 28 64 48 68 S83 87 102 60 S132 47 151 56 S180 74 202 43 S233 25 249 39 S282 51 300 24 S336 27 360 8 V105 H0Z" fill="url(#icp-fill)" />
          <path d="M0 82 C22 75 28 64 48 68 S83 87 102 60 S132 47 151 56 S180 74 202 43 S233 25 249 39 S282 51 300 24 S336 27 360 8" fill="none" stroke="#f9c800" strokeWidth="3" strokeLinecap="round" />
          <path d="M0 98 H360 M0 65 H360 M0 32 H360" fill="none" stroke="white" strokeOpacity=".11" strokeDasharray="3 6" />
        </svg>
      </div>
    </div>
  );
}

function IcpFeaturedCard({ compact = false }: { compact?: boolean }) {
  return (
    <Card className={`group overflow-hidden border-primary/15 bg-background shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg ${compact ? "" : "xl:grid xl:grid-cols-[1.08fr_.92fr]"}`}>
      <div className="flex flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="secondary" className="gap-1.5"><span className="size-1.5 rounded-full bg-emerald-500" />Aplikasi aktif</Badge>
          <span className="text-xs font-medium text-muted-foreground">Modul analitik minyak</span>
        </div>
        <div className="mt-5 flex items-start gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/5 text-primary ring-1 ring-primary/10"><BarChart3 size={23} strokeWidth={1.8} /></span>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">ICP</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Analisis dan prediksi Indonesian Crude Price dari data historis.</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {["Statistik", "Machine Learning", "LSTM"].map((item) => <Badge key={item} variant="outline" className="bg-muted/30 font-medium">{item}</Badge>)}
        </div>
        <div className="mt-auto pt-6">
          <Link href="/dashboard/aplikasi/icp" className={linkButton}>Buka modul ICP <ArrowRight size={16} /></Link>
        </div>
      </div>
      <IcpArtwork />
    </Card>
  );
}

function SummaryCard({ icon: Icon, label, value, detail }: { icon: LucideIcon; label: string; value: string; detail: string }) {
  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="flex items-center gap-3 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted/70 text-primary"><Icon size={19} aria-hidden="true" /></span>
        <div className="min-w-0"><p className="text-2xl font-bold tracking-tight text-foreground">{value}</p><p className="truncate text-xs font-semibold text-foreground">{label}</p><p className="mt-0.5 truncate text-[11px] text-muted-foreground">{detail}</p></div>
      </CardContent>
    </Card>
  );
}

export function PortalDashboard({ user }: { user: AuthUser }) {
  const firstName = user.full_name.trim().split(/\s+/)[0] || user.email.split("@")[0];

  return (
    <section className="dashboard-page space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Selamat datang, ${firstName}. Ringkasan workspace LATISHA kamu.`}
        actions={<Badge variant="outline" className="gap-1.5 bg-background"><ShieldCheck size={14} aria-hidden="true" />Akun terverifikasi</Badge>}
        className="dashboard-page-header"
      />

      <div className="relative isolate overflow-hidden rounded-2xl border border-primary/10 bg-gradient-to-br from-primary via-slate-900 to-slate-950 px-5 py-7 text-primary-foreground shadow-lg sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-20 -top-28 size-80 rounded-full bg-primary-foreground/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-[var(--yellow-400)]/10 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,.75fr)]">
          <div>
            <Badge variant="outline" className="gap-1.5 border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground"><Sparkles size={13} aria-hidden="true" />Portal Aplikasi LATISHA</Badge>
            <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Insight energi,<br className="hidden sm:block" /> terintegrasi dalam satu workspace.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-primary-foreground/70 sm:text-base">Jelajahi aplikasi analitik yang membantu tim mengolah data dan menyusun prediksi.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard/aplikasi" className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--yellow-400)] px-4 text-sm font-bold text-slate-950 shadow-sm transition-colors hover:bg-[var(--yellow-300)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70">Jelajahi aplikasi <ArrowRight size={16} /></Link>
              <Link href="/dashboard/aplikasi/icp" className={quietLinkButton}>Buka ICP <ArrowUpRight size={16} /></Link>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="relative mx-auto max-w-sm rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-4 shadow-2xl backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-primary-foreground/10 pb-3">
                <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-[var(--yellow-400)] text-slate-950"><Layers3 size={16} /></span><span className="text-sm font-semibold">Modular workspace</span></div>
                <span className="flex gap-1"><i className="size-1.5 rounded-full bg-emerald-400" /><i className="size-1.5 rounded-full bg-primary-foreground/30" /><i className="size-1.5 rounded-full bg-primary-foreground/30" /></span>
              </div>
              <div className="mt-4 space-y-2.5">
                <div className="flex items-center gap-3 rounded-xl bg-primary-foreground/10 p-3"><span className="grid size-9 place-items-center rounded-lg bg-[var(--yellow-400)]/15 text-[var(--yellow-400)]"><BarChart3 size={18} /></span><div className="flex-1"><p className="text-sm font-semibold">ICP Analytics</p><p className="mt-0.5 text-xs text-primary-foreground/55">Analisis dan prediksi</p></div><span className="size-2 rounded-full bg-emerald-400" /></div>
                <div className="flex items-center gap-3 rounded-xl border border-primary-foreground/10 p-3 opacity-65"><span className="grid size-9 place-items-center rounded-lg bg-primary-foreground/10 text-primary-foreground/65"><Waves size={18} /></span><div className="flex-1"><p className="text-sm font-semibold">Corrosion</p><p className="mt-0.5 text-xs text-primary-foreground/55">Segera hadir</p></div><LockKeyhole size={14} className="text-primary-foreground/55" /></div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-primary-foreground/60"><span className="size-1.5 rounded-full bg-[var(--yellow-400)]" />Modul baru dapat ditambahkan bertahap</div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div><h2 className="text-base font-bold tracking-tight text-foreground">Ringkasan workspace</h2><p className="mt-0.5 text-xs text-muted-foreground">Status aplikasi yang tersedia saat ini.</p></div>
          <Link href="/dashboard/aplikasi" className="hidden items-center gap-1 text-xs font-semibold text-primary hover:underline sm:inline-flex">Lihat katalog <ArrowRight size={14} /></Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <SummaryCard icon={Layers3} label="Total modul" value="3" detail="Di dalam portal" />
          <SummaryCard icon={Activity} label="Tersedia" value="1" detail="Siap digunakan" />
          <SummaryCard icon={Clock3} label="Segera hadir" value="2" detail="Sedang dipersiapkan" />
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,.75fr)]">
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-3"><div><h2 className="text-base font-bold tracking-tight text-foreground">Aplikasi unggulan</h2><p className="mt-0.5 text-xs text-muted-foreground">Lanjutkan pekerjaan dari modul yang sudah aktif.</p></div><Link href="/dashboard/aplikasi" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Semua aplikasi <ArrowRight size={14} /></Link></div>
          <IcpFeaturedCard compact />
          <div className="grid gap-3 sm:grid-cols-2">
            <ComingSoonCard title="Corrosion (Pipa Korosi)" description="Analisis kondisi dan potensi korosi pada jaringan pipa." icon={Waves} compact />
            <ComingSoonCard title="Analisis SDM" description="Eksplorasi data dan analisis sumber daya manusia." icon={UsersRound} compact />
          </div>
        </div>

        <aside className="space-y-4">
          <Card className="border-border/70 shadow-sm">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Mulai dari ICP</CardTitle><p className="text-xs text-muted-foreground">Pilih area kerja untuk melanjutkan.</p></CardHeader>
            <CardContent className="space-y-1">
              {[
                { label: "Exploratory Data Analysis", href: "/dashboard/aplikasi/icp/exploratory-data-analysis", icon: Activity },
                { label: "Statistical Forecasting", href: "/dashboard/aplikasi/icp/statistical-forecasting", icon: ChartNoAxesCombined },
              ].map(({ label, href, icon: Icon }) => <Link key={href} href={href} className="group flex items-center gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-muted/70"><span className="grid size-8 place-items-center rounded-lg bg-muted text-primary"><Icon size={16} /></span><span className="flex-1 text-xs font-semibold text-foreground">{label}</span><ArrowRight size={14} className="text-muted-foreground transition-transform group-hover:translate-x-0.5" /></Link>)}
            </CardContent>
          </Card>
          <Card className="border-primary/10 bg-gradient-to-br from-primary/5 to-background shadow-sm">
            <CardContent className="flex items-start gap-3 p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-background text-primary shadow-sm"><CircleHelp size={18} /></span>
              <div><p className="text-sm font-semibold text-foreground">Butuh bantuan?</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Lihat panduan penggunaan aplikasi dan modul ICP.</p><Link href="/dashboard/bantuan" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Buka pusat bantuan <ArrowRight size={13} /></Link></div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
  );
}

export function ApplicationCatalog() {
  return (
    <section className="dashboard-page space-y-6">
      <PageHeader
        title="Aplikasi"
        description="Pilih modul kerja LATISHA. Modul baru akan tersedia secara bertahap."
        actions={<Badge variant="outline" className="gap-1.5"><span className="size-1.5 rounded-full bg-emerald-500" />1 aktif · 2 segera hadir</Badge>}
        className="dashboard-page-header"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,.85fr)]">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"><span className="size-1.5 rounded-full bg-emerald-500" />Tersedia sekarang</div>
          <IcpFeaturedCard />
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"><span className="size-1.5 rounded-full bg-muted-foreground/50" />Dalam pengembangan</div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <ComingSoonCard title="Corrosion (Pipa Korosi)" description="Modul untuk analisis kondisi dan potensi korosi pada jaringan pipa." icon={Waves} />
            <ComingSoonCard title="Analisis SDM" description="Modul untuk eksplorasi data dan analisis sumber daya manusia." icon={UsersRound} />
          </div>
        </div>
      </div>
      <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-sm text-muted-foreground"><CircleHelp size={17} className="mt-0.5 shrink-0 text-primary" /><p>Modul yang terkunci akan dibuka setelah data dan fitur terkait siap digunakan.</p></div>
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
          <p>Buka menu <strong className="text-foreground">Aplikasi</strong>, lalu pilih <strong className="text-foreground">ICP</strong>. Di dalam modul ICP, pilih halaman analisis dari navigasi modul. Administrator juga dapat membuka menu <strong className="text-foreground">Data ICP</strong> dari navigasi yang sama untuk mengelola dataset.</p>
          <p>Analisis prediksi dijalankan saat tombol Jalankan ditekan. Hasil dan metrik yang ditampilkan dihitung dari data historis ICP di backend.</p>
          <p>Untuk kendala akses akun, hubungi administrator portal.</p>
        </CardContent>
      </Card>
    </section>
  );
}
