"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Lock, LogIn, Mail, ShieldCheck, Stethoscope, UserRound } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth, dashboardPathFor } from "@/lib/auth";
import type { AuthUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GoogleOAuthButton } from "@/components/auth/google-oauth-button";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;
type AccountRole = "PATIENT" | "DOCTOR" | "ADMIN";

function AccountRolePicker({
  value,
  onChange,
}: {
  value: AccountRole;
  onChange: (role: AccountRole) => void;
}) {
  const options = [
    {
      value: "PATIENT" as const,
      title: "Patient",
      description: "Book care and manage appointments",
      icon: UserRound,
    },
    {
      value: "DOCTOR" as const,
      title: "Care Provider",
      description: "Manage your profile and consultations",
      icon: Stethoscope,
    },
    {
      value: "ADMIN" as const,
      title: "Admin",
      description: "Manage the Medora platform",
      icon: ShieldCheck,
    },
  ];

  return (
    <fieldset>
      <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        Sign in as
      </legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((option) => {
          const Icon = option.icon;
          const active = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <span
                className={`flex size-8 items-center justify-center rounded-lg ${
                  active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                <Icon className="size-4" />
              </span>
              <span className="mt-2 block text-sm font-bold text-foreground">
                {option.title}
              </span>
              <span className="mt-1 block text-[11px] leading-4 text-muted-foreground">
                {option.description}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Only allow same-origin relative redirects. */
function safeNext(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [role, setRole] = useState<AccountRole>("PATIENT");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    const oauthError = searchParams.get("oauth_error");
    if (!oauthError) return;

    const descriptions: Record<string, string> = {
      cancelled: "Google sign-in was cancelled.",
      not_configured: "Google sign-in is not configured on the server yet.",
      invalid_state: "The sign-in session expired. Please try again.",
      unverified_email: "Google did not return a verified email address.",
      failed: "Google could not complete sign-in. Please try again.",
      role_mismatch: "This Google account belongs to a different Medora account type. Choose the matching category and try again.",
      account_not_found: "No account exists for this category yet. Please sign up first.",
      account_unavailable: "This account cannot sign in right now. Contact Medora support if the issue continues.",
      admin_signup_disabled: "Admin accounts are created by an authorized administrator. Public admin signup is disabled.",
      admin_google_disabled: "Admin accounts use provisioned email and password credentials. Google sign-in is disabled for Admin.",
    };

    toast.error("Google sign-in failed", {
      description: descriptions[oauthError] ?? "Please try again.",
    });
  }, [searchParams]);

  const onSubmit = async (values: LoginValues) => {
    setSubmitting(true);
    try {
      const result = await api.post<{ user: AuthUser }>("/api/auth/login", { ...values, role });
      await refresh();

      toast.success("Welcome back", {
        description: `Signed in as ${result.user?.name ?? result.user?.email ?? "you"}.`,
      });

      const next = safeNext(searchParams.get("next"));
      router.replace(next ?? dashboardPathFor(result.user?.role));
    } catch (error) {
      toast.error("Sign-in failed", {
        description: error instanceof ApiError ? error.message : "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-primary lg:hidden">
        ← Back to home
      </Link>

      <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1.5 text-xs font-bold text-primary">
        <LogIn className="size-3.5" />
        Role-based Medora login
      </span>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground">
        Welcome back
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Sign in to manage appointments, slots, prescriptions and payments.
      </p>

      <div className="mt-6 space-y-3">
        <AccountRolePicker value={role} onChange={setRole} />
        <p className="text-xs leading-5 text-muted-foreground">
          Choose the category already assigned to your account. Medora checks it during sign-in.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-12 pl-10"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </div>
          {errors.email ? (
            <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.email.message}</p>
          ) : null}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Password
            </label>
            <Link href="/contact" className="text-xs font-bold text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className="h-12 pl-10 pr-11"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password ? (
            <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.password.message}</p>
          ) : null}
        </div>

        <Button type="submit" disabled={submitting} className="h-12 w-full text-sm font-bold">
          {submitting ? <Loader2 className="animate-spin" /> : null}
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      {role === "ADMIN" ? (
        <p className="rounded-xl border border-border bg-muted/40 p-3 text-center text-xs leading-5 text-muted-foreground">
          Admin accounts use credentials issued by Medora. Google sign-in is disabled for administrators.
        </p>
      ) : (
        <GoogleOAuthButton role={role} mode="login" />
      )}

      <p className="mt-8 text-center text-sm text-muted-foreground">
        New to Medora?{" "}
        <Link href="/register" className="font-bold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

function LoginFallback() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
