"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  History,
  LoaderCircle,
  Pencil,
  RefreshCw,
  Save,
  Upload,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPrice } from "@/components/icp/api";
import { TablePagination, type TablePageSize } from "@/components/table/TablePagination";

type Observation = {
  period: string;
  values: Record<string, number>;
  updated_at: string;
};

type Variable = {
  key: string;
  label: string;
  import_header: string;
  unit: string;
  is_required: boolean;
  is_active: boolean;
  min_value: number | null;
  max_value: number | null;
};

type ImportBatch = {
  id: string;
  source_type: "excel" | "manual" | "bootstrap";
  file_name: string | null;
  row_count: number;
  inserted_count: number;
  updated_count: number;
  unchanged_count: number;
  created_at: string;
};

type ImportPreview = {
  file_name: string;
  sha256: string;
  valid: boolean;
  row_count: number;
  inserted_count: number;
  updated_count: number;
  unchanged_count: number;
  errors: { row: number | null; field: string | null; message: string }[];
  warnings: { row: number | null; field: string | null; message: string }[];
  changes: {
    period: string;
    action: "insert" | "update";
    old_values: Record<string, string> | null;
    new_values: Record<string, string>;
  }[];
};

type AuditEntry = {
  action: "created" | "updated";
  old_values: Record<string, string> | null;
  new_values: Record<string, string>;
  changed_by: string | null;
  created_at: string;
};

type ObservationForm = {
  period: string;
  values: Record<string, string>;
};

const EMPTY_FORM: ObservationForm = {
  period: "",
  values: {},
};

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch("/api/backend/icp/" + path, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init?.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...init?.headers,
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload.detail;
    throw new Error(
      typeof detail === "string"
        ? detail
        : "Permintaan gagal. Periksa data dan coba lagi.",
    );
  }
  return payload as T;
}

function SummaryCard({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="flex items-start gap-3 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/5 text-primary">
          <Database size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xl font-bold tracking-tight text-foreground">{value}</p>
          <p className="text-xs font-semibold text-foreground">{label}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function periodLabel(period: string) {
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(period + "T00:00:00Z"));
}

function dateTimeLabel(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function IcpDataManagementPage() {
  const [records, setRecords] = useState<Observation[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [imports, setImports] = useState<ImportBatch[]>([]);
  const [variables, setVariables] = useState<Variable[]>([]);
  const [auditPeriod, setAuditPeriod] = useState<string | null>(null);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [form, setForm] = useState<ObservationForm>(EMPTY_FORM);
  const [editingPeriod, setEditingPeriod] = useState<string | null>(null);
  const [recordPage, setRecordPage] = useState(1);
  const [recordPageSize, setRecordPageSize] = useState<TablePageSize>(10);
  const [importPage, setImportPage] = useState(1);
  const [importPageSize, setImportPageSize] = useState<TablePageSize>(10);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [data, batches, variableData] = await Promise.all([
        api<{ count: number; records: Observation[] }>("data?limit=2000"),
        api<ImportBatch[]>("data/imports?limit=2000"),
        api<Variable[]>("data/variables?include_inactive=true"),
      ]);
      setRecords(data.records);
      setTotalCount(data.count);
      setImports(batches);
      setVariables(variableData);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal memuat data ICP.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function previewFile() {
    if (!file) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await api<ImportPreview>("data/imports/preview", {
        method: "POST",
        body: formData,
      });
      setPreview(result);
      if (result.valid) setNotice("Pratinjau selesai. Periksa ringkasan sebelum menerapkan impor.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal memeriksa file Excel.");
    } finally {
      setBusy(false);
    }
  }

  async function showAudit(period: string) {
    setAuditPeriod(period);
    setAuditLoading(true);
    setError("");
    try {
      const entries = await api<AuditEntry[]>(`data/${period}/audit`);
      setAuditEntries(entries);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal memuat riwayat data.");
      setAuditEntries([]);
    } finally {
      setAuditLoading(false);
    }
  }

  async function commitImport() {
    if (!file || !preview?.valid) return;
    if (
      preview.updated_count > 0 &&
      !window.confirm(
        `${preview.updated_count} bulan yang sudah ada akan diperbarui. Riwayat nilai lama tetap disimpan. Lanjutkan?`,
      )
    ) {
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const query = new URLSearchParams({
        expected_sha256: preview.sha256,
        confirm_overwrite: String(preview.updated_count > 0),
      });
      const result = await api<{
        inserted_count: number;
        updated_count: number;
        unchanged_count: number;
      }>(`data/imports/commit?${query.toString()}`, {
        method: "POST",
        body: formData,
      });
      setNotice(
        `Impor selesai: ${result.inserted_count} data baru, ${result.updated_count} diperbarui, ${result.unchanged_count} tetap sama.`,
      );
      setFile(null);
      setPreview(null);
      setRecordPage(1);
      setImportPage(1);
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal menyimpan impor.");
    } finally {
      setBusy(false);
    }
  }

  function startEdit(record: Observation) {
    setEditingPeriod(record.period);
    setForm({
      period: record.period.slice(0, 7),
      values: Object.fromEntries(
        variables
          .filter((variable) => variable.is_active && record.values[variable.key] !== undefined)
          .map((variable) => [variable.key, String(record.values[variable.key])]),
      ),
    });
    setError("");
    setNotice("");
  }

  function resetForm() {
    setEditingPeriod(null);
    setForm(EMPTY_FORM);
  }

  async function saveManualEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const activeKeys = new Set(variables.filter((variable) => variable.is_active).map((variable) => variable.key));
      const values = Object.fromEntries(
        Object.entries(form.values)
          .filter(([key, value]) => activeKeys.has(key) && value !== "")
          .map(([key, value]) => [key, Number(value)]),
      );
      const period = editingPeriod ?? `${form.period}-01`;
      const result = await api<{ changed: boolean }>(
        editingPeriod ? `data/${editingPeriod}` : "data",
        {
          method: editingPeriod ? "PUT" : "POST",
          body: JSON.stringify(editingPeriod ? { values } : { period, values }),
        },
      );
      setNotice(
        result.changed
          ? editingPeriod
            ? `Data ${periodLabel(period)} diperbarui dan perubahan dicatat.`
            : `Data ${periodLabel(period)} ditambahkan.`
          : "Tidak ada perubahan pada data.",
      );
      setRecordPage(1);
      resetForm();
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal menyimpan data ICP.");
    } finally {
      setBusy(false);
    }
  }

  const latestPeriod = records[0]?.period;
  const activeVariables = variables.filter((variable) => variable.is_active);
  const variableLabels = Object.fromEntries(variables.map((variable) => [variable.key, variable.label]));
  const recordPageCount = Math.max(1, recordPageSize === "all" ? 1 : Math.ceil(records.length / recordPageSize));
  const currentRecordPage = Math.min(recordPage, recordPageCount);
  const visibleRecords = recordPageSize === "all"
    ? records
    : records.slice((currentRecordPage - 1) * recordPageSize, currentRecordPage * recordPageSize);
  const importPageCount = Math.max(1, importPageSize === "all" ? 1 : Math.ceil(imports.length / importPageSize));
  const currentImportPage = Math.min(importPage, importPageCount);
  const visibleImports = importPageSize === "all"
    ? imports
    : imports.slice((currentImportPage - 1) * importPageSize, currentImportPage * importPageSize);

  return (
    <section className="dashboard-page space-y-6">
      <PageHeader
        title="Data ICP"
        description="Kelola dataset bulanan ICP. Impor Excel akan divalidasi dan perubahan historis dicatat."
        className="dashboard-page-header"
        actions={(
          <Button variant="outline" onClick={() => void loadData()} disabled={loading || busy}>
            <RefreshCw className={loading ? "animate-spin" : ""} /> Muat ulang
          </Button>
        )}
      />

      {error ? (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" /> {error}
        </div>
      ) : null}
      {notice ? (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm text-foreground">
          <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" /> {notice}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Baris tersimpan" value={totalCount} detail="Satu baris untuk setiap bulan" />
        <SummaryCard label="Periode terbaru" value={latestPeriod ? periodLabel(latestPeriod) : "—"} detail="Berdasarkan data yang tersimpan" />
        <SummaryCard label="Impor tercatat" value={imports.length} detail="Maksimum 2.000 aktivitas terakhir" />
        <SummaryCard label="Variabel aktif" value={activeVariables.length} detail="Field dibaca dari konfigurasi database" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileSpreadsheet size={18} className="text-primary" /> Impor dari Excel</CardTitle>
            <p className="text-sm text-muted-foreground">Kolom Excel mengikuti header yang diatur pada variabel aktif. Kolom yang dikenali: <code className="break-words">{["Month", ...activeVariables.map((variable) => `${variable.import_header || variable.label}${variable.unit ? ` (${variable.unit})` : ""}`)].join(", ")}</code>.</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="icp-file">File Excel (.xlsx, maks. 10 MB)</Label>
              <Input
                id="icp-file"
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                disabled={busy}
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  setPreview(null);
                  setError("");
                  setNotice("");
                }}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => void previewFile()} disabled={!file || busy}>
                {busy ? <LoaderCircle className="animate-spin" /> : <FileSpreadsheet />} Pratinjau & validasi
              </Button>
              {preview?.valid ? (
                <Button type="button" onClick={() => void commitImport()} disabled={busy}>
                  {busy ? <LoaderCircle className="animate-spin" /> : <Upload />} Terapkan impor
                </Button>
              ) : null}
            </div>

            {preview ? (
              <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">{preview.file_name}</p>
                  <p className="mt-1 break-all text-xs text-muted-foreground">SHA-256: {preview.sha256}</p>
                </div>
                {preview.warnings.length ? (
                  <div className="space-y-1 rounded-md border border-amber-300/60 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100">
                    {preview.warnings.map((item, index) => (
                      <p key={`warning-${item.row}-${index}`}>
                        Baris {item.row ?? "-"}{item.field ? ` · ${item.field}` : ""}: {item.message}
                      </p>
                    ))}
                  </div>
                ) : null}
                {preview.valid ? (
                  <>
                    <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                      <p><strong>{preview.row_count}</strong><span className="block text-xs text-muted-foreground">Baris valid</span></p>
                      <p><strong>{preview.inserted_count}</strong><span className="block text-xs text-muted-foreground">Baru</span></p>
                      <p><strong>{preview.updated_count}</strong><span className="block text-xs text-muted-foreground">Diperbarui</span></p>
                      <p><strong>{preview.unchanged_count}</strong><span className="block text-xs text-muted-foreground">Tidak berubah</span></p>
                    </div>
                    {preview.changes.length ? (
                      <div className="space-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
                        <p className="font-semibold text-foreground">Perubahan yang akan diterapkan</p>
                        {preview.changes.map((change) => (
                          <p key={change.period}>
                            {periodLabel(change.period)} · {change.action === "insert" ? "data baru" : "nilai lama akan diperbarui"}
                          </p>
                        ))}
                        {preview.inserted_count + preview.updated_count > preview.changes.length ? (
                          <p>dan {preview.inserted_count + preview.updated_count - preview.changes.length} perubahan lainnya.</p>
                        ) : null}
                      </div>
                    ) : <p className="border-t border-border pt-3 text-xs text-muted-foreground">Semua nilai pada file sudah sama dengan data tersimpan.</p>}
                  </>
                ) : (
                  <div className="max-h-52 space-y-1 overflow-y-auto border-t border-border pt-3 text-sm text-destructive">
                    {preview.errors.map((item, index) => (
                      <p key={`${item.row}-${item.field}-${index}`}>
                        {item.row ? `Baris ${item.row}` : "File"}{item.field ? ` · ${item.field}` : ""}: {item.message}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Pencil size={18} className="text-primary" /> {editingPeriod ? "Koreksi data bulanan" : "Input data bulanan"}</CardTitle>
            <p className="text-sm text-muted-foreground">Field dibentuk dari konfigurasi variabel aktif. Perubahan dicatat bersama pengguna dan waktu perubahan.</p>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={saveManualEntry}>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="icp-period">Bulan</Label>
                  <Input
                    id="icp-period"
                    type="month"
                    value={form.period}
                    required
                    disabled={busy || Boolean(editingPeriod)}
                    onChange={(event) => setForm((value) => ({ ...value, period: event.target.value }))}
                  />
                </div>
                {activeVariables.map((variable) => (
                  <div key={variable.key} className="space-y-2">
                    <Label htmlFor={`icp-${variable.key}`}>
                      {variable.label}{variable.unit ? ` (${variable.unit})` : ""}{variable.is_required ? " *" : ""}
                    </Label>
                    <Input
                      id={`icp-${variable.key}`}
                      type="number"
                      step="any"
                      min={variable.min_value ?? undefined}
                      max={variable.max_value ?? undefined}
                      required={variable.is_required}
                      value={form.values[variable.key] ?? ""}
                      disabled={busy}
                      onChange={(event) => setForm((value) => ({
                        ...value,
                        values: { ...value.values, [variable.key]: event.target.value },
                      }))}
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={busy || !form.period}>
                  {busy ? <LoaderCircle className="animate-spin" /> : <Save />}
                  {editingPeriod ? "Simpan koreksi" : "Tambah data"}
                </Button>
                {editingPeriod ? (
                  <Button type="button" variant="outline" onClick={resetForm} disabled={busy}>
                    <X /> Batal
                  </Button>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle>Dataset tersimpan</CardTitle>
          <p className="text-sm text-muted-foreground">{totalCount > records.length ? `Memuat ${records.length} dari ${totalCount} baris, terbaru lebih dulu.` : `${totalCount} baris, terbaru lebih dulu.`}</p>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground"><LoaderCircle className="animate-spin" size={17} /> Memuat data ICP...</div>
          ) : records.length ? (
            <>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bulan</TableHead>
                  {activeVariables.map((variable) => (
                    <TableHead key={variable.key} className="text-right whitespace-nowrap">
                      {variable.label}{variable.unit ? ` (${variable.unit})` : ""}
                    </TableHead>
                  ))}
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleRecords.map((record) => (
                  <TableRow key={record.period}>
                    <TableCell className="whitespace-nowrap font-medium">{periodLabel(record.period)}</TableCell>
                    {activeVariables.map((variable) => (
                      <TableCell key={variable.key} className="text-right tabular-nums">
                        {record.values[variable.key] === undefined ? "—" : formatPrice(record.values[variable.key])}
                      </TableCell>
                    ))}
                    <TableCell>
                      <div className="flex gap-1.5">
                        <Button type="button" variant="outline" size="sm" onClick={() => startEdit(record)} disabled={busy}>
                          <Pencil /> Ubah
                        </Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => void showAudit(record.period)} disabled={busy || auditLoading} aria-label={`Lihat riwayat ${periodLabel(record.period)}`}>
                          <History /> Riwayat
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
            <TablePagination
              page={currentRecordPage}
              pageSize={recordPageSize}
              totalItems={records.length}
              onPageChange={setRecordPage}
              onPageSizeChange={(value) => { setRecordPageSize(value); setRecordPage(1); }}
            />
            </>
          ) : (
            <div className="py-10 text-center text-sm text-muted-foreground">Belum ada dataset ICP. Impor Excel atau tambahkan data bulanan.</div>
          )}
        </CardContent>
      </Card>

      {auditPeriod ? (
        <Card className="border-border/70 shadow-sm">
          <CardHeader className="flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Riwayat {periodLabel(auditPeriod)}</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Nilai lama dan nilai setelah perubahan.</p>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => setAuditPeriod(null)} aria-label="Tutup riwayat"><X /></Button>
          </CardHeader>
          <CardContent>
            {auditLoading ? (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground"><LoaderCircle className="animate-spin" size={17} /> Memuat riwayat...</div>
            ) : auditEntries.length ? (
              <div className="space-y-3">
                {auditEntries.map((entry, index) => (
                  <div key={`${entry.created_at}-${index}`} className="rounded-lg border border-border p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <p className="font-semibold text-foreground">{entry.action === "created" ? "Data dibuat" : "Data diperbarui"}</p>
                      <p className="text-xs text-muted-foreground">{dateTimeLabel(entry.created_at)}{entry.changed_by ? ` · ${entry.changed_by}` : " · Sistem"}</p>
                    </div>
                    <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                      <div>
                        <p className="mb-1 font-semibold text-muted-foreground">Nilai sebelumnya</p>
                        {entry.old_values ? Object.entries(entry.old_values).map(([key, value]) => <p key={key}>{variableLabels[key] ?? key.replace(/_/g, " ")}: {value}</p>) : <p>—</p>}
                      </div>
                      <div>
                        <p className="mb-1 font-semibold text-muted-foreground">Nilai baru</p>
                        {Object.entries(entry.new_values).map(([key, value]) => <p key={key}>{variableLabels[key] ?? key.replace(/_/g, " ")}: {value}</p>)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">Belum ada perubahan tercatat untuk bulan ini.</p>
            )}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-border/70 shadow-sm">
        <CardHeader><CardTitle>Riwayat impor dan perubahan</CardTitle></CardHeader>
        <CardContent>
          {imports.length ? (
            <>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Sumber</TableHead><TableHead>Waktu</TableHead><TableHead>Baris</TableHead><TableHead>Baru</TableHead><TableHead>Diperbarui</TableHead><TableHead>Tetap</TableHead></TableRow></TableHeader>
              <TableBody>
                {visibleImports.map((batch) => (
                  <TableRow key={batch.id}>
                    <TableCell className="font-medium">{batch.source_type === "excel" ? batch.file_name : batch.source_type === "bootstrap" ? "Dataset awal" : "Input manual"}</TableCell>
                    <TableCell className="whitespace-nowrap">{dateTimeLabel(batch.created_at)}</TableCell>
                    <TableCell>{batch.row_count}</TableCell>
                    <TableCell>{batch.inserted_count}</TableCell>
                    <TableCell>{batch.updated_count}</TableCell>
                    <TableCell>{batch.unchanged_count}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
            <TablePagination
              page={currentImportPage}
              pageSize={importPageSize}
              totalItems={imports.length}
              onPageChange={setImportPage}
              onPageSizeChange={(value) => { setImportPageSize(value); setImportPage(1); }}
            />
            </>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">Belum ada riwayat impor.</p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
