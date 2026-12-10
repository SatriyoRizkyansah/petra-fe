"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Check,
  CircleAlert,
  CircleCheck,
  KeyRound,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UsersRound,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { TablePagination, type TablePageSize } from "@/components/table/TablePagination";

type Role = { id: string; code: string; name: string; description: string };
type User = {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  roles: Role[];
};
type RoleManagementPageProps = { view?: "roles" | "users" };

async function adminApi<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch("/api/backend/" + path, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (response.status === 204) return undefined as T;
  const payload = await response.json();
  if (!response.ok) {
    const detail = payload.detail;
    throw new Error(typeof detail === "string" ? detail : "Permintaan gagal. Periksa data dan coba lagi.");
  }
  return payload as T;
}

function SummaryMetric({ label, value, icon: Icon }: { label: string; value: string | number; icon: typeof KeyRound }) {
  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="flex items-center gap-3 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/5 text-primary"><Icon size={19} aria-hidden="true" /></span>
        <div><p className="text-xl font-bold tracking-tight text-foreground">{value}</p><p className="text-xs font-medium text-muted-foreground">{label}</p></div>
      </CardContent>
    </Card>
  );
}

export default function RoleManagementPage({ view = "roles" }: RoleManagementPageProps) {
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [rolePage, setRolePage] = useState(1);
  const [rolePageSize, setRolePageSize] = useState<TablePageSize>(10);
  const [userPage, setUserPage] = useState(1);
  const [userPageSize, setUserPageSize] = useState<TablePageSize>(10);
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedRoleCodes, setSelectedRoleCodes] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [roleData, firstUserPage] = await Promise.all([
        adminApi<Role[]>("roles"),
        adminApi<User[]>("users?limit=200&offset=0"),
      ]);
      let userData = firstUserPage;
      while (userData.length > 0 && userData.length % 200 === 0) {
        const nextPage = await adminApi<User[]>("users?limit=200&offset=" + userData.length);
        userData = userData.concat(nextPage);
        if (nextPage.length < 200) break;
      }
      setRoles(roleData);
      setUsers(userData);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal memuat data role dan pengguna.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function createRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await adminApi<Role>("roles", {
        method: "POST",
        body: JSON.stringify({ code: newCode, name: newName, description: newDescription }),
      });
      setNewCode("");
      setNewName("");
      setNewDescription("");
      setNotice("Role baru berhasil dibuat.");
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Role gagal dibuat.");
    } finally {
      setSaving(false);
    }
  }

  async function saveRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingRole) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await adminApi<Role>("roles/" + editingRole.id, {
        method: "PUT",
        body: JSON.stringify({ name: editName, description: editDescription }),
      });
      setEditingRole(null);
      setNotice("Informasi role berhasil diperbarui.");
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Role gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  }

  async function removeRole(role: Role) {
    if (!window.confirm("Hapus role \"" + role.name + "\"?")) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await adminApi<void>("roles/" + role.id, { method: "DELETE" });
      setNotice("Role berhasil dihapus.");
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Role gagal dihapus.");
    } finally {
      setSaving(false);
    }
  }

  async function saveUserRoles(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingUser || selectedRoleCodes.length === 0) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await adminApi<User>("users/" + editingUser.id + "/roles", {
        method: "PUT",
        body: JSON.stringify({ role_codes: selectedRoleCodes }),
      });
      setEditingUser(null);
      setNotice("Role pengguna berhasil diperbarui.");
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Role pengguna gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  }

  const roleUserCount = (code: string) => users.filter((user) => user.roles.some((role) => role.code === code)).length;
  const totalAssignments = users.reduce((total, user) => total + user.roles.length, 0);
  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLocaleLowerCase("id-ID");
    if (!query) return users;
    return users.filter((user) => `${user.full_name} ${user.email}`.toLocaleLowerCase("id-ID").includes(query));
  }, [users, userSearch]);
  const rolePageCount = Math.max(1, rolePageSize === "all" ? 1 : Math.ceil(roles.length / rolePageSize));
  const currentRolePage = Math.min(rolePage, rolePageCount);
  const visibleRoles = rolePageSize === "all"
    ? roles
    : roles.slice((currentRolePage - 1) * rolePageSize, currentRolePage * rolePageSize);
  const userPageCount = Math.max(1, userPageSize === "all" ? 1 : Math.ceil(filteredUsers.length / userPageSize));
  const currentUserPage = Math.min(userPage, userPageCount);
  const visibleUsers = userPageSize === "all"
    ? filteredUsers
    : filteredUsers.slice((currentUserPage - 1) * userPageSize, currentUserPage * userPageSize);

  return (
    <section className="dashboard-page space-y-5">
      <PageHeader
        title={view === "roles" ? "Manajemen Role" : "Penugasan Pengguna"}
        description={view === "roles" ? "Atur role dan akses pengguna dalam satu tempat." : "Tentukan role yang dimiliki setiap pengguna."}
        actions={<Badge variant="outline" className="gap-1.5 bg-background"><ShieldCheck size={14} aria-hidden="true" />Admin</Badge>}
        className="dashboard-page-header"
      />

      {error ? <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive"><CircleAlert size={17} className="mt-0.5 shrink-0" />{error}</div> : null}
      {notice ? <div role="status" className="flex items-start gap-2 rounded-lg border border-emerald-600/20 bg-emerald-500/5 px-4 py-3 text-sm text-foreground"><CircleCheck size={17} className="mt-0.5 shrink-0 text-emerald-600" />{notice}</div> : null}

      {view === "roles" ? <>
        <div className="grid gap-3 sm:grid-cols-3">
          <SummaryMetric label="Total role" value={roles.length} icon={KeyRound} />
          <SummaryMetric label="Pengguna terdaftar" value={users.length} icon={UsersRound} />
          <SummaryMetric label="Penugasan role" value={totalAssignments} icon={Check} />
        </div>

        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardHeader className="flex-row items-start justify-between gap-4 border-b border-border/70 bg-muted/20 px-5 py-4">
            <div><CardTitle className="text-base">Tambah role</CardTitle><p className="mt-1 text-sm text-muted-foreground">Kode role menjadi identitas tetap untuk aturan akses.</p></div>
            <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-primary/5 text-primary sm:grid"><KeyRound size={18} /></span>
          </CardHeader>
          <CardContent className="p-5">
            <form onSubmit={createRole}>
              <div className="grid gap-x-4 gap-y-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="new-role-code">Kode role</Label>
                  <Input id="new-role-code" value={newCode} onChange={(event) => setNewCode(event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "-"))} placeholder="contoh: supervisor" minLength={2} maxLength={32} required />
                  <p className="text-xs text-muted-foreground">Huruf kecil, angka, tanda hubung, atau garis bawah.</p>
                </div>
                <div className="space-y-2"><Label htmlFor="new-role-name">Nama role</Label><Input id="new-role-name" value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="contoh: Supervisor" maxLength={80} required /></div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="new-role-description">Deskripsi</Label>
                  <textarea id="new-role-description" value={newDescription} onChange={(event) => setNewDescription(event.target.value)} maxLength={1000} rows={2} placeholder="Jelaskan tanggung jawab dan cakupan akses role ini." className="min-h-20 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40" />
                </div>
              </div>
              <div className="mt-4 flex flex-col-reverse gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">Role admin bawaan tidak bisa dihapus.</p>
                <Button type="submit" disabled={saving || loading} className="sm:min-w-36"><Plus size={16} />{saving ? "Menyimpan..." : "Tambah role"}</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardHeader className="flex-row items-center justify-between gap-4 px-5 py-4">
            <div><CardTitle className="text-base">Daftar role</CardTitle><p className="mt-1 text-sm text-muted-foreground">Role aktif dan jumlah pengguna yang memilikinya.</p></div>
            <Badge variant="secondary" className="shrink-0">{roles.length} role</Badge>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {loading ? <div className="py-12 text-center text-sm text-muted-foreground">Memuat daftar role...</div> : roles.length ? (
              <>
              <div className="overflow-x-auto">
              <Table className="min-w-[720px]">
                <TableHeader><TableRow>
                  <TableHead className="w-[230px] normal-case tracking-normal text-muted-foreground">Role</TableHead>
                  <TableHead className="normal-case tracking-normal text-muted-foreground">Deskripsi</TableHead>
                  <TableHead className="w-[130px] normal-case tracking-normal text-muted-foreground">Pengguna</TableHead>
                  <TableHead className="w-[160px] text-right normal-case tracking-normal text-muted-foreground">Aksi</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {visibleRoles.map((role) => {
                    const assignedUsers = roleUserCount(role.code);
                    return <TableRow key={role.id}>
                      <TableCell>
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><KeyRound size={15} /></span>
                          <div className="min-w-0"><div className="flex flex-wrap items-center gap-1.5"><p className="font-semibold text-foreground">{role.name}</p>{role.code === "admin" ? <Badge variant="outline" className="px-1.5 py-0 text-[10px]">Sistem</Badge> : null}</div><code className="mt-1 inline-block rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">{role.code}</code></div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[400px] whitespace-normal text-sm leading-5 text-muted-foreground">{role.description || "Belum ada deskripsi."}</TableCell>
                      <TableCell><span className="inline-flex min-w-8 items-center justify-center rounded-full bg-muted px-2.5 py-1 text-xs font-semibold tabular-nums text-foreground">{assignedUsers}</span></TableCell>
                      <TableCell><div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" size="sm" disabled={saving} onClick={() => { setEditingRole(role); setEditName(role.name); setEditDescription(role.description); }}><Pencil size={14} />Ubah</Button>
                        <Button type="button" variant="destructive" size="sm" disabled={saving || role.code === "admin" || assignedUsers > 0} title={role.code === "admin" ? "Role admin sistem tidak dapat dihapus" : assignedUsers > 0 ? "Lepaskan role dari pengguna terlebih dahulu" : "Hapus role"} onClick={() => void removeRole(role)}><Trash2 size={14} /></Button>
                      </div></TableCell>
                    </TableRow>;
                  })}
                </TableBody>
              </Table>
              </div>
              <TablePagination
                page={currentRolePage}
                pageSize={rolePageSize}
                totalItems={roles.length}
                onPageChange={setRolePage}
                onPageSizeChange={(value) => { setRolePageSize(value); setRolePage(1); }}
              />
              </>
            ) : <div className="rounded-xl border border-dashed border-border px-4 py-12 text-center"><KeyRound className="mx-auto size-8 text-muted-foreground/60" /><p className="mt-3 text-sm font-semibold text-foreground">Belum ada role</p><p className="mt-1 text-sm text-muted-foreground">Tambahkan role pertama menggunakan form di atas.</p></div>}
          </CardContent>
        </Card>
      </> : <>
        <div className="grid gap-3 sm:grid-cols-3">
          <SummaryMetric label="Total pengguna" value={users.length} icon={UsersRound} />
          <SummaryMetric label="Pengguna aktif" value={users.filter((user) => user.is_active).length} icon={ShieldCheck} />
          <SummaryMetric label="Role tersedia" value={roles.length} icon={KeyRound} />
        </div>
        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardHeader className="flex flex-col gap-3 border-b border-border/70 bg-muted/20 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div><CardTitle className="text-base">Pengguna dan akses</CardTitle><p className="mt-1 text-sm text-muted-foreground">Setiap pengguna harus memiliki minimal satu role.</p></div>
            <label className="relative block w-full sm:max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input value={userSearch} onChange={(event) => { setUserSearch(event.target.value); setUserPage(1); }} placeholder="Cari nama atau email" className="pl-9" aria-label="Cari pengguna" /></label>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {loading ? <div className="py-12 text-center text-sm text-muted-foreground">Memuat pengguna...</div> : filteredUsers.length ? (
              <>
              <div className="overflow-x-auto">
              <Table className="min-w-[720px]">
                <TableHeader><TableRow>
                  <TableHead className="normal-case tracking-normal text-muted-foreground">Pengguna</TableHead>
                  <TableHead className="w-[150px] normal-case tracking-normal text-muted-foreground">Status</TableHead>
                  <TableHead className="normal-case tracking-normal text-muted-foreground">Role</TableHead>
                  <TableHead className="w-[150px] text-right normal-case tracking-normal text-muted-foreground">Aksi</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {visibleUsers.map((user) => <TableRow key={user.id}>
                    <TableCell><div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-sm font-semibold text-foreground">{(user.full_name || user.email).charAt(0).toLocaleUpperCase("id-ID")}</span><div className="min-w-0"><p className="font-semibold text-foreground">{user.full_name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div></div></TableCell>
                    <TableCell><Badge variant={user.is_active ? "secondary" : "outline"} className="gap-1.5">{user.is_active ? <span className="size-1.5 rounded-full bg-emerald-500" /> : null}{user.is_active ? "Aktif" : "Nonaktif"}</Badge></TableCell>
                    <TableCell><div className="flex flex-wrap gap-1.5">{user.roles.map((role) => <Badge variant="outline" key={role.id}>{role.name}</Badge>)}</div></TableCell>
                    <TableCell><div className="flex justify-end"><Button type="button" variant="outline" size="sm" disabled={saving} onClick={() => { setEditingUser(user); setSelectedRoleCodes(user.roles.map((role) => role.code)); }}><Pencil size={14} />Atur role</Button></div></TableCell>
                  </TableRow>)}
                </TableBody>
              </Table>
              </div>
              <TablePagination
                page={currentUserPage}
                pageSize={userPageSize}
                totalItems={filteredUsers.length}
                onPageChange={setUserPage}
                onPageSizeChange={(value) => { setUserPageSize(value); setUserPage(1); }}
              />
              </>
            ) : <div className="rounded-xl border border-dashed border-border px-4 py-12 text-center"><UsersRound className="mx-auto size-8 text-muted-foreground/60" /><p className="mt-3 text-sm font-semibold text-foreground">Pengguna tidak ditemukan</p><p className="mt-1 text-sm text-muted-foreground">Coba kata pencarian yang berbeda.</p></div>}
          </CardContent>
        </Card>
      </>}

      <Dialog open={Boolean(editingRole)} onOpenChange={(open) => { if (!open) setEditingRole(null); }}>
        <DialogContent className="max-w-lg p-6">
          <DialogHeader><DialogTitle>Ubah role</DialogTitle><DialogDescription>Kode role tetap agar aturan akses terkait tidak berubah tanpa sengaja.</DialogDescription></DialogHeader>
          <form onSubmit={saveRole} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="edit-role-code">Kode role</Label><Input id="edit-role-code" value={editingRole?.code ?? ""} disabled /></div>
            <div className="space-y-2"><Label htmlFor="edit-role-name">Nama</Label><Input id="edit-role-name" value={editName} onChange={(event) => setEditName(event.target.value)} maxLength={80} required /></div>
            <div className="space-y-2"><Label htmlFor="edit-role-description">Deskripsi</Label><textarea id="edit-role-description" value={editDescription} onChange={(event) => setEditDescription(event.target.value)} rows={3} maxLength={1000} className="min-h-20 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40" /></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setEditingRole(null)}>Batal</Button><Button type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan perubahan"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingUser)} onOpenChange={(open) => { if (!open) setEditingUser(null); }}>
        <DialogContent className="max-w-lg p-6">
          <DialogHeader><DialogTitle>Atur role pengguna</DialogTitle><DialogDescription>{editingUser?.full_name} - {editingUser?.email}</DialogDescription></DialogHeader>
          <form onSubmit={saveUserRoles} className="space-y-4">
            <div className="max-h-72 space-y-1 overflow-y-auto rounded-xl border border-border p-2">
              {roles.map((role) => <label key={role.id} className="flex cursor-pointer items-start gap-3 rounded-lg p-3 text-sm transition-colors hover:bg-muted/60">
                <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={selectedRoleCodes.includes(role.code)} onChange={(event) => setSelectedRoleCodes((current) => event.target.checked ? [...current, role.code] : current.filter((code) => code !== role.code))} />
                <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2 font-semibold text-foreground">{role.name}<code className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">{role.code}</code></span>{role.description ? <span className="mt-1 block text-xs leading-5 text-muted-foreground">{role.description}</span> : null}</span>
              </label>)}
            </div>
            {!selectedRoleCodes.length ? <p className="text-sm text-destructive">Pilih minimal satu role.</p> : null}
            <DialogFooter><Button type="button" variant="outline" onClick={() => setEditingUser(null)}>Batal</Button><Button type="submit" disabled={saving || selectedRoleCodes.length === 0}>{saving ? "Menyimpan..." : "Simpan role"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
