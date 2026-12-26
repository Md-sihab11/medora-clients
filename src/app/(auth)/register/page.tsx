"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowRight,
  BadgeCheck,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Stethoscope,
  User,
  UserRound,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AuthUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GoogleOAuthButton } from "@/components/auth/google-oauth-button";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Use at least 6 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[a-z]/, "Include at least one lowercase letter"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    role: z.enum(["PATIENT", "DOCTOR"]),
    profileImageUrl: z.string().url("Enter a valid image URL").optional().or(z.literal("")),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

function RolePicker({
  value,
  onChange,
}: {
  value: RegisterValues["role"];
  onChange: (role: RegisterValues["role"]) => void;
}) {
  const options = [
    {
      value: "PATIENT" as const,
      icon: UserRound,
      title: "I need care",
      description: "Book consultations and keep my records",
    },
    {
      value: "DOCTOR" as const,
      icon: Stethoscope,
      title: "I provide care",
      description: "Publish a specialist profile and manage slots",
    },
  ];

  return (
    <div>
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
        I am registering as
      </span>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const Icon = option.icon;
          const active = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={`rounded-xl border p-3.5 text-left transition ${
                active
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <span
                className={`flex size-9 items-center justify-center rounded-lg ${
                  active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                <Icon className="size-4.5" />
              </span>
              <p className="mt-2.5 text-sm font-bold text-foreground">{option.title}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RegisterForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "PATIENT",
    },
  });

  const role = watch("role");

  const onSubmit = async (values: RegisterValues) => {
    setSubmitting(true);
    try {
      // The API assigns the PATIENT role server-side; specialist access is
      // granted later through the verified application flow.
      const result = await api.post<{ user: AuthUser }>("/api/auth/register", {
        name: values.name,
        email: values.email,
        password: values.password,
        profileImageUrl: values.profileImageUrl || undefined,
      });
      await refresh();

      if (values.role === "DOCTOR") {
        toast.success("Account created", {
          description:
            "Next step: submit your specialist application for administrator verification.",
        });
        router.replace("/profile?apply=1");
        return;
      }

      toast.success("Welcome to Medora", {
        description: "Your patient account is ready.",
      });
      router.replace("/dashboard/patient");
    } catch (error) {
      toast.error("Registration failed", {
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
        <BadgeCheck className="size-3.5" />
        Free forever · no card required
      </span>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground">
        Create your account
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Patients book instantly. Specialists go through a quick credential
        review before publishing.
      </p>

      <div className="mt-6">
        <RolePicker
          value={role}
          onChange={(next) => setValue("role", next, { shouldValidate: true })}
        />
      </div>

      <div className="mt-5">
        <GoogleOAuthButton role={role} mode="signup" />
        <p className="mt-2 text-center text-xs text-muted-foreground">
          {role === "DOCTOR"
            ? "Google creates your account first. Next, complete your professional profile and submit it for verification."
            : "Google sign-up creates a patient account."}
        </p>
        <p className="text-center text-[11px] text-muted-foreground">
          Admin accounts are provisioned separately. Public admin signup is not available.
        </p>
      </div>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">or register with email</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>

        <div>
          <label htmlFor="name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Full name
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Nusrat Jahan"
              className="h-12 pl-10"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
          </div>
          {errors.name ? (
            <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.name.message}</p>
          ) : null}
        </div>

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
          <label htmlFor="password" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Min. 8 characters"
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
          ) : (
            <p className="mt-1.5 text-xs text-muted-foreground">
              At least 8 characters with one uppercase and one lowercase letter.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Confirm password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat your password"
              className="h-12 pl-10"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />
          </div>
          {errors.confirmPassword ? (
            <p className="mt-1.5 text-xs font-semibold text-rose-600">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="profileImageUrl" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Profile image URL (optional)
          </label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="profileImageUrl"
              type="url"
              autoComplete="url"
              placeholder="https://example.com/avatar.png"
              className="h-12 pl-10"
              aria-invalid={Boolean(errors.profileImageUrl)}
              {...register("profileImageUrl")}
            />
          </div>
          {errors.profileImageUrl ? (
            <p className="mt-1.5 text-xs font-semibold text-rose-600">
              {errors.profileImageUrl.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" disabled={submitting} className="h-12 w-full text-sm font-bold">
          {submitting ? <Loader2 className="animate-spin" /> : null}
          {submitting ? "Creating account…" : "Create account"}
          {submitting ? null : <ArrowRight className="size-4" />}
        </Button>

        <p className="text-center text-[11px] leading-5 text-muted-foreground">
          Specialist accounts are published only after an administrator verifies
          your license and qualifications.
        </p>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

function RegisterFallback() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-muted" />
      <div className="h-24 animate-pulse rounded-xl bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFallback />}>
      <RegisterForm />
    </Suspense>
  );
}
