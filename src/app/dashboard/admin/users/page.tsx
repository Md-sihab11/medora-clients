"use client";

import { useMemo, useState } from "react";
import { Ban, RotateCcw, Search, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminUsers, useSetUserRole, useSetUserStatus } from "@/lib/hooks/admin";
import type { User } from "@/lib/types";

const ROLE_OPTIONS = {
  ALL: "All roles",
  PATIENT: "Patient",
  DOCTOR: "Doctor",
  ADMIN: "Admin",
} as const;

const ROLE_BADGE: Record<User["role"], { label: string; className: string }> = {
  PATIENT: { label: "Patient", className: "border-border text-foreground bg-muted" },
  DOCTOR: { label: "Doctor", className: "bg-primary/10 text-primary ring-primary/20" },
  ADMIN: { label: "Admin", className: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-400 dark:ring-sky-400/20" },
};

function initials(name: string) {
  return name.replace(/^Dr\\.\\s*/, "").split(" ").filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminUsersPage() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<keyof typeof ROLE_OPTIONS>("ALL");
  const [target, setTarget] = useState<User | null>(null);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, "PATIENT" | "DOCTOR">>({});
  const usersQuery = useAdminUsers({ page: 1, limit: 100, role });
  const statusMutation = useSetUserStatus();
  const roleMutation = useSetUserRole();
  const users = usersQuery.data?.items ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((user) =>
      !q || user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q)
    );
  }, [users, query]);

  function handleToggle() {
    if (!target) return;
    const next = target.accountStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    statusMutation.mutate(
      { id: target.id, accountStatus: next },
      {
        onSuccess: () => {
          toast.success(`${target.name} ${next === "SUSPENDED" ? "suspended" : "reactivated"}`);
          setTarget(null);
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User management"
        description="Live accounts retrieved from the Medora API. Changes are saved to the database."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" className="pl-8" aria-label="Search users" />
        </div>
        <Select items={ROLE_OPTIONS} value={role} onValueChange={(value) => setRole(value as keyof typeof ROLE_OPTIONS)}>
          <SelectTrigger className="w-full sm:w-44" aria-label="Filter by role"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All roles</SelectItem>
            <SelectItem value="PATIENT">Patient</SelectItem>
            <SelectItem value="DOCTOR">Doctor</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {usersQuery.isLoading ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading accounts from the backend…</p>
        ) : usersQuery.isError ? (
          <p className="p-8 text-center text-sm text-destructive">{usersQuery.error.message}</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <UsersRound className="size-8 text-muted-foreground" />
            <h3 className="mt-3 text-base font-bold text-foreground">No users found</h3>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">There are no backend accounts matching this search and role.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead><TableHead>Role</TableHead><TableHead>Account status</TableHead><TableHead>Joined</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">{initials(user.name)}</span>
                      <span className="min-w-0"><span className="block truncate text-sm font-bold">{user.name}</span><span className="block truncate text-xs text-muted-foreground">{user.email}</span></span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <Badge variant="outline" className={ROLE_BADGE[user.role].className}>{ROLE_BADGE[user.role].label}</Badge>
                      {user.role === "ADMIN" ? <p className="text-[10px] text-muted-foreground">Protected role</p> : <div className="flex flex-wrap items-center gap-2">
                        <Select value={roleDrafts[user.id] ?? user.role} onValueChange={(value) => setRoleDrafts((current) => ({ ...current, [user.id]: value as "PATIENT" | "DOCTOR" }))}>
                          <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent><SelectItem value="PATIENT">Patient</SelectItem><SelectItem value="DOCTOR">Doctor</SelectItem></SelectContent>
                        </Select>
                        {(roleDrafts[user.id] ?? user.role) !== user.role ? <Button type="button" size="sm" variant="outline" disabled={roleMutation.isPending} onClick={() => roleMutation.mutate({ id: user.id, role: roleDrafts[user.id] }, { onSuccess: () => { toast.success("Account role updated"); setRoleDrafts((current) => { const next = { ...current }; delete next[user.id]; return next; }); }, onError: (error) => toast.error(error.message) })}>Save role</Button> : null}
                      </div>}
                    </div>
                  </TableCell>
                  <TableCell><StatusBadge status={user.accountStatus} /></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    {user.role === "ADMIN" ? <span className="text-xs text-muted-foreground">Protected account</span> : (
                      <Button type="button" size="sm" variant={user.accountStatus === "ACTIVE" ? "destructive" : "outline"} onClick={() => setTarget(user)}>
                        {user.accountStatus === "ACTIVE" ? <><Ban /> Suspend</> : <><RotateCcw /> Reactivate</>}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {usersQuery.data?.meta ? <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">Showing {filtered.length} of {usersQuery.data.meta.total} backend accounts (up to 100 per page).</p> : null}
      </section>

      <ConfirmDialog
        open={target !== null}
        onOpenChange={(open) => { if (!open) setTarget(null); }}
        title={target?.accountStatus === "ACTIVE" ? `Suspend ${target.name}?` : `Reactivate ${target?.name ?? "account"}?`}
        description={target?.accountStatus === "ACTIVE" ? "The backend will suspend this account and block sign-in." : "The backend will reactivate this account."}
        confirmLabel={target?.accountStatus === "ACTIVE" ? "Suspend account" : "Reactivate"}
        destructive={target?.accountStatus === "ACTIVE"}
        onConfirm={handleToggle}
      />
      {statusMutation.isPending ? <p className="text-xs text-muted-foreground">Saving account status…</p> : null}
      {roleMutation.isPending ? <p className="text-xs text-muted-foreground">Saving account role…</p> : null}
      <p className="text-xs text-muted-foreground">Only an approved specialist profile can be assigned the Doctor role. Administrator access is provisioned separately and cannot be granted from this screen.</p>
    </div>
  );
}
