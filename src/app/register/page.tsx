"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/auth-provider";

const registerSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterForm = z.infer<typeof registerSchema>;

function friendlyAuthError(err: unknown, fallback: string): string {
  if (err instanceof TypeError && /failed to fetch|networkerror|load failed/i.test(err.message)) {
    return "Cannot connect to the server. Make sure the app is running and try again.";
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

function passwordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length >= 12) score++;
  if (!pw) return { label: "", score: 0, color: "bg-slate-200", width: "0%" };
  if (score <= 1) return { label: "Weak", score: 1, color: "bg-amber-400", width: "33%" };
  if (score <= 2) return { label: "Fair", score: 2, color: "bg-blue-500", width: "66%" };
  return { label: "Strong", score: 3, color: "bg-emerald-500", width: "100%" };
}

export default function RegisterPage() {
  const router = useRouter();
  const { setAuthUser, refreshSession } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const reduce = useReducedMotion();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const pw = watch("password") || "";
  const strength = useMemo(() => passwordStrength(pw), [pw]);

  const onSubmit = async (data: RegisterForm) => {
    setServerError(null);
    try {
      const { data: resData, error } = await authClient.signUp.email({ name: data.name, email: data.email, password: data.password });
      if (error) { setServerError(error.message ?? "Could not create account"); return; }
      if (resData?.user) {
        setAuthUser({ id: resData.user.id, name: resData.user.name, email: resData.user.email, role: (resData.user as { role?: string }).role ?? "passenger" });
      }
      await refreshSession();
      router.push("/dashboard");
    } catch (err) {
      setServerError(friendlyAuthError(err, "Could not create account. Please try again."));
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="w-full max-w-md"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6">
            <p className="text-sm font-semibold text-[#2563EB]">Get started</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Create Account</h1>
            <p className="mt-1 text-sm text-slate-600">Join AeroTrack to book tickets and access smart station services.</p>
          </div>

          <AnimatePresence>
            {serverError && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-sm text-red-700">{serverError}</div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Full name</label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input {...register("name")} type="text" placeholder="Akash Kumar" className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/20" />
              </div>
              {errors.name && <p className="mt-1.5 text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input {...register("email")} type="email" placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/20" />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Password</label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input {...register("password")} type={showPassword ? "text" : "password"} placeholder="Create a password" className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/20" />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
              <div className="mt-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Password strength</span>
                  <span className={strength.label === "Strong" ? "font-medium text-emerald-600" : strength.label === "Fair" ? "font-medium text-blue-600" : "text-slate-500"}>{strength.label || "—"}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <motion.div className={`h-full rounded-full ${strength.color}`} initial={false} animate={{ width: strength.width }} transition={{ type: "spring", stiffness: 260, damping: 24 }} />
                </div>
              </div>
            </div>

            <motion.button type="submit" disabled={isSubmitting} whileHover={reduce ? undefined : { scale: 1.01 }} whileTap={reduce ? undefined : { scale: 0.99 }} className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] disabled:opacity-70">
              {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account...</> : "Create Account"}
            </motion.button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account? <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </main>
  );
}