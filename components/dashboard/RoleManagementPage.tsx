"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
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

type Role = { id: string; code: string; name: string; description: string };
type User = {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  roles: Role[];
};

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

export default function RoleManagementPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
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
    if (!window.confirm("Hapus role “" + role.name + "”?")) return;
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

  const roleUserCount = (code: string) =>
    users.filter((user) => user.roles.some((role) => role.code === code)).length;

  return (
    <section className="dashboard-page space-y-6">
      <PageHeader
        title="Manajemen Role"
        description="Kelola role akses dan penugasannya kepada pengguna. Halaman ini hanya tersedia untuk admin."
        className="dashboard-page-header"
      />

      {error ? <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">{error}</div> : null}
      {notice ? <div role="status" className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2.5 text-sm text-foreground">{notice}</div> : null}

      <Card>
        <CardHeader><CardTitle>Tambah Role</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={createRole} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="new-role-code">Kode role</Label>
              <Input id="new-role-code" value={newCode} onChange={(event) => setNewCode(event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "-"))} placeholder="contoh: supervisor" minLength={2} maxLength={32} required />
              <p className="text-xs text-muted-foreground">Gunakan huruf kecil, angka, tanda hubung, atau garis bawah.</p>
            </div>
            <div className="space-y-2"><Label htmlFor="new-role-name">Nama role</Label><Input id="new-role-name" value={newName} onChange={(event) => setNewName(event.target.value)} maxLength={80} required /></div>
            <div className="space-y-2"><Label htmlFor="new-role-description">Deskripsi</Label><Input id="new-role-description" value={newDescription} onChange={(event) => setNewDescription(event.target.value)} maxLength={1000} placeholder="Tanggung jawab role" /></div>
            <div className="flex items-end"><Button type="submit" className="w-full" disabled={saving}>{saving ? "Menyimpan…" : "Tambah role"}</Button></div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Daftar Role</CardTitle></CardHeader>
        <CardContent>
          {loading ? <p className="py-8 text-center text-sm text-muted-foreground">Memuat role…</p> : roles.length ? (
            <Table>
              <TableHeader><TableRow><TableHead>Kode</TableHead><TableHead>Nama</TableHead><TableHead>Deskripsi</TableHead><TableHead>Pengguna</TableHead><TableHead className="text-right">Aksi</TableHead></TableRow></TableHeader>
              <TableBody>
                {roles.map((role) => {
                  const assignedUsers = roleUserCount(role.code);
                  return <TableRow key={role.id}>
                    <TableCell><code className="rounded bg-muted px-1.5 py-1 text-xs">{role.code}</code></TableCell>
                    <TableCell className="font-medium">{role.name}{role.code === "admin" ? <Badge variant="outline" className="ml-2">Sistem</Badge> : null}</TableCell>
                    <TableCell className="min-w-48 text-muted-foreground">{role.description || "—"}</TableCell>
                    <TableCell>{assignedUsers}</TableCell>
                    <TableCell><div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" size="sm" disabled={saving} onClick={() => { setEditingRole(role); setEditName(role.name); setEditDescription(role.description); }}>Ubah</Button>
                      <Button type="button" variant="destructive" size="sm" disabled={saving || role.code === "admin" || assignedUsers > 0} title={role.code === "admin" ? "Role admin sistem tidak dapat dihapus" : assignedUsers > 0 ? "Lepaskan role dari pengguna terlebih dahulu" : "Hapus role"} onClick={() => void removeRole(role)}>Hapus</Button>
                    </div></TableCell>
                  </TableRow>;
                })}
              </TableBody>
            </Table>
          ) : <p className="py-8 text-center text-sm text-muted-foreground">Belum ada role.</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Penugasan Role Pengguna</CardTitle><p className="text-sm text-muted-foreground">Setiap pengguna harus memiliki minimal satu role.</p></CardHeader>
        <CardContent>
          {loading ? <p className="py-8 text-center text-sm text-muted-foreground">Memuat pengguna…</p> : users.length ? (
            <Table>
              <TableHeader><TableRow><TableHead>Nama</TableHead><TableHead>Email</TableHead><TableHead>Status</TableHead><TableHead>Role</TableHead><TableHead className="text-right">Aksi</TableHead></TableRow></TableHeader>
              <TableBody>
                {users.map((user) => <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.full_name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell><Badge variant={user.is_active ? "secondary" : "outline"}>{user.is_active ? "Aktif" : "Nonaktif"}</Badge></TableCell>
                  <TableCell><div className="flex flex-wrap gap-1.5">{user.roles.map((role) => <Badge variant="outline" key={role.id}>{role.name}</Badge>)}</div></TableCell>
                  <TableCell><div className="flex justify-end"><Button type="button" variant="outline" size="sm" disabled={saving} onClick={() => { setEditingUser(user); setSelectedRoleCodes(user.roles.map((role) => role.code)); }}>Ubah role</Button></div></TableCell>
                </TableRow>)}
              </TableBody>
            </Table>
          ) : <p className="py-8 text-center text-sm text-muted-foreground">Belum ada pengguna.</p>}
        </CardContent>
      </Card>

      <Dialog open={Boolean(editingRole)} onOpenChange={(open) => { if (!open) setEditingRole(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Ubah Role</DialogTitle><DialogDescription>Kode role dibuat tetap agar kebijakan akses yang menggunakannya tidak berubah tanpa sengaja.</DialogDescription></DialogHeader>
          <form onSubmit={saveRole} className="space-y-4">
            <div className="space-y-2"><Label>Kode</Label><Input value={editingRole?.code ?? ""} disabled /></div>
            <div className="space-y-2"><Label htmlFor="edit-role-name">Nama</Label><Input id="edit-role-name" value={editName} onChange={(event) => setEditName(event.target.value)} maxLength={80} required /></div>
            <div className="space-y-2"><Label htmlFor="edit-role-description">Deskripsi</Label><Input id="edit-role-description" value={editDescription} onChange={(event) => setEditDescription(event.target.value)} maxLength={1000} /></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setEditingRole(null)}>Batal</Button><Button type="submit" disabled={saving}>{saving ? "Menyimpan…" : "Simpan perubahan"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingUser)} onOpenChange={(open) => { if (!open) setEditingUser(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Atur Role Pengguna</DialogTitle><DialogDescription>{editingUser?.full_name} · {editingUser?.email}</DialogDescription></DialogHeader>
          <form onSubmit={saveUserRoles} className="space-y-4">
            <div className="space-y-3 rounded-md border border-border p-3">
              {roles.map((role) => <label key={role.id} className="flex cursor-pointer items-start gap-3 text-sm">
                <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={selectedRoleCodes.includes(role.code)} onChange={(event) => setSelectedRoleCodes((current) => event.target.checked ? [...current, role.code] : current.filter((code) => code !== role.code))} />
                <span><span className="font-medium text-foreground">{role.name}</span><span className="ml-2 text-xs text-muted-foreground">{role.code}</span>{role.description ? <span className="mt-0.5 block text-xs text-muted-foreground">{role.description}</span> : null}</span>
              </label>)}
            </div>
            {!selectedRoleCodes.length ? <p className="text-sm text-destructive">Pilih minimal satu role.</p> : null}
            <DialogFooter><Button type="button" variant="outline" onClick={() => setEditingUser(null)}>Batal</Button><Button type="submit" disabled={saving || selectedRoleCodes.length === 0}>{saving ? "Menyimpan…" : "Simpan role"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
