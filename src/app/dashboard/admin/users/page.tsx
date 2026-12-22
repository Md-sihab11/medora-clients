"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Ban, RotateCcw, Search, UsersRound } from "lucide-react";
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

/**
 * Sample content used while the dashboard screens are being designed.
 * Phase 2 replaces these constants with live React Query hooks.
 */
type Role = "PATIENT" | "DOCTOR" | "ADMIN";
type AccountStatus = "ACTIVE" | "SUSPENDED";

const SAMPLE_USERS: {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
  joinedAt: string;
}[] = [
  {
    id: "USR-1184",
    name: "Nusrat Islam",
    email: "nusrat.islam@gmail.com",
    role: "PATIENT",
    status: "ACTIVE",
    joinedAt: "2026-12-02",
  },
  {
    id: "USR-1179",
    name: "Dr. Farhana Rahman",
    email: "farhana.rahman@medora.com.bd",
    role: "DOCTOR",
    status: "ACTIVE",
    joinedAt: "2026-11-24",
  },
  {
    id: "USR-1176",
    name: "Sabbir Rahman",
    email: "sabbir.rahman@gmail.com",
    role: "PATIENT",
    status: "ACTIVE",
    joinedAt: "2026-11-21",
  },
  {
    id: "USR-1170",
    name: "Tanvir Ahmed",
    email: "tanvir.ahmed@outlook.com",
    role: "PATIENT",
    status: "SUSPENDED",
    joinedAt: "2026-11-15",
  },
  {
    id: "USR-1165",
    name: "Dr. Kamrul Hasan",
    email: "kamrul.hasan@medora.com.bd",
    role: "DOCTOR",
    status: "ACTIVE",
    joinedAt: "2026-11-08",
  },
  {
    id: "USR-1159",
    name: "Rashedul Karim",
    email: "rashedul.karim@medora.com.bd",
    role: "ADMIN",
    status: "ACTIVE",
    joinedAt: "2026-10-30",
  },
  {
    id: "USR-1151",
    name: "Mehjabin Chowdhury",
    email: "mehjabin.c@yahoo.com",
    role: "PATIENT",
    status: "ACTIVE",
    joinedAt: "2026-10-22",
  },
  {
    id: "USR-1147",
    name: "Dr. Sadia Karim",
    email: "sadia.karim@medora.com.bd",
    role: "DOCTOR",
    status: "SUSPENDED",
    joinedAt: "2026-10-17",
  },
];

const ROLE_OPTIONS = {
  ALL: "All roles",
  PATIENT: "Patient",
  DOCTOR: "Doctor",
  ADMIN: "Admin",
} as const;

const ROLE_BADGE: Record<Role, { label: string; className: string }> = {
  PATIENT: {
    label: "Patient",
    className: "border-border text-foreground bg-muted",
  },
  DOCTOR: {
    label: "Doctor",
    className: "bg-primary/10 text-primary ring-primary/20",
  },
  ADMIN: {
    label: "Admin",
    className: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-400 dark:ring-sky-400/20",
  },
};

function initials(name: string) {
  return name
    .replace(/^Dr\.\s*/, "")
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminUsersPage() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<keyof typeof ROLE_OPTIONS>("ALL");
  const [users, setUsers] = useState(SAMPLE_USERS);
  const [target, setTarget] = useState<(typeof SAMPLE_USERS)[number] | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesRole = role === "ALL" || user.role === role;
      const matchesQuery =
        q.length === 0 ||
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, query, role]);

  function handleToggle() {
    if (!target) return;
    const next: AccountStatus =
      target.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";

    setUsers((prev) =>
      prev.map((user) => (user.id === target.id ? { ...user, status: next } : user))
    );

    if (next === "SUSPENDED") {
      toast.success(`${target.name} suspended`, {
        description: "The account can no longer sign in until reactivated.",
      });
    } else {
      toast.success(`${target.name} reactivated`, {
        description: "The account can sign in again.",
      });
    }
    setTarget(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User management"
        description="Search every account on the platform, check roles and suspend or reactivate access."
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or email"
            className="pl-8"
            aria-label="Search users"
          />
        </div>

        <Select
          items={ROLE_OPTIONS}
          value={role}
          onValueChange={(value) => setRole(value as keyof typeof ROLE_OPTIONS)}
        >
          <SelectTrigger className="w-full sm:w-44" aria-label="Filter by role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All roles</SelectItem>
            <SelectItem value="PATIENT">Patient</SelectItem>
            <SelectItem value="DOCTOR">Doctor</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <section className="rounded-2xl border border-border bg-card shadow-sm">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UsersRound className="size-7" />
            </span>
            <h3 className="mt-4 text-base font-bold text-foreground">
              No users found
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              No account matches “{query || role}”. Adjust the search or role
              filter to see more people.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={() => {
                setQuery("");
                setRole("ALL");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  User
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Role
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Account status
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Joined
                </TableHead>
                <TableHead className="px-4 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="px-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
                        {initials(user.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-foreground">
                          {user.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {user.email}
                        </span>
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={ROLE_BADGE[user.role].className}
                    >
                      {ROLE_BADGE[user.role].label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={user.status} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(user.joinedAt)}
                  </TableCell>
                  <TableCell className="px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      {user.status === "ACTIVE" ? (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => setTarget(user)}
                        >
                          <Ban />
                          Suspend
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setTarget(user)}
                        >
                          <RotateCcw />
                          Reactivate
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <ConfirmDialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
        title={
          target?.status === "ACTIVE"
            ? `Suspend ${target.name}?`
            : `Reactivate ${target?.name ?? ""}?`
        }
        description={
          target?.status === "ACTIVE"
            ? `${target.name} (${target.email}) will be signed out everywhere and blocked from booking or publishing. You can reactivate at any time.`
            : `${target?.name ?? "This account"} will be able to sign in and use Medora again immediately.`
        }
        confirmLabel={
          target?.status === "ACTIVE" ? "Suspend account" : "Reactivate"
        }
        destructive={target?.status === "ACTIVE"}
        onConfirm={handleToggle}
      />

    </div>
  );
}
