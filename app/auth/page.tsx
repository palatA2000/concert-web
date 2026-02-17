"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { LockKeyhole, Mail, UserRound } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { getMe, login, register } from "@/app/auth/services/auth.service";
import { AUTH_ACCESS_TOKEN_STORAGE_KEY } from "@/app/auth/constants";
import {
  clearAccessTokenCookie,
  setAccessTokenCookie,
} from "@/app/auth/utils/access-token-cookie";

type AuthMode = "login" | "register";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pageTitle = mode === "login" ? "Welcome Back" : "Create Your Account";
  const showErrorToast = (message: string) => {
    void Swal.fire({
      toast: true,
      position: "top-right",
      icon: "error",
      title: message,
      showConfirmButton: false,
      timer: 2600,
      timerProgressBar: false,
      showCloseButton: true,
      customClass: {
        popup: "concert-toast-error",
        title: "concert-toast-title",
        closeButton: "concert-toast-close",
        icon: "concert-toast-icon",
      },
    });
  };

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode);
  };

  useEffect(() => {
    let isCancelled = false;
    const accessToken = localStorage.getItem(AUTH_ACCESS_TOKEN_STORAGE_KEY);
    if (!accessToken) {
      return;
    }

    const validateAuth = async () => {
      setAccessTokenCookie(accessToken);

      try {
        const user = await getMe();
        if (isCancelled) {
          return;
        }

        router.replace(user.role === "admin" ? "/concerts" : "/");
      } catch {
        if (isCancelled) {
          return;
        }

        localStorage.removeItem(AUTH_ACCESS_TOKEN_STORAGE_KEY);
        clearAccessTokenCookie();
      }
    };

    void validateAuth();

    return () => {
      isCancelled = true;
    };
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (!trimmedEmail || !password) {
      showErrorToast("Please fill in email and password.");
      return;
    }

    if (mode === "register") {
      if (!trimmedName) {
        showErrorToast("Please provide your name.");
        return;
      }

      if (password !== confirmPassword) {
        showErrorToast("Passwords do not match.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const data =
        mode === "login"
          ? await login({ email: trimmedEmail, password })
          : await register({
              email: trimmedEmail,
              name: trimmedName,
              password,
            });

      localStorage.setItem(AUTH_ACCESS_TOKEN_STORAGE_KEY, data.accessToken);
      setAccessTokenCookie(data.accessToken);

      router.push("/concerts");
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Unable to authenticate.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen px-6 py-8 sm:px-10">
      <main className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="animate-fade-up rounded-3xl border border-border bg-surface/95 p-7">
          <p className="mb-4 inline-flex rounded-full bg-surface-soft px-3 py-1 text-sm font-medium text-accent-strong">
            Free Concert Access
          </p>
          <h1 className="mb-4 font-display text-4xl leading-tight text-accent-strong sm:text-5xl">
            {pageTitle}
          </h1>
          <p className="max-w-xl text-lg leading-8 text-slate-700">
            Sign in to manage your reservations, or register to claim your seat
            for upcoming events.
          </p>
          <div className="mt-7 rounded-2xl border border-border bg-sky-50/60 p-5">
            <h2 className="mb-2 text-xl font-semibold text-accent-strong">
              Why create an account?
            </h2>
            <ul className="space-y-2 text-slate-700">
              <li>Track your reserve and cancel history.</li>
              <li>Get updates when new concert slots open.</li>
              <li>Switch between user and admin views quickly.</li>
            </ul>
          </div>
          <Link
            href="/"
            className="mt-6 inline-flex cursor-pointer rounded-xl border border-border bg-white px-5 py-3 font-semibold text-accent-strong transition-colors duration-200 hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Back to Landing
          </Link>
        </section>

        <section className="animate-fade-up-delay rounded-3xl border border-border bg-surface/95 p-7">
          <div
            className="mb-6 grid rounded-xl border border-border bg-sky-50/70 p-1"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => handleModeChange("login")}
              className={`min-h-11 cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                mode === "login"
                  ? "bg-white text-accent-strong"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => handleModeChange("register")}
              className={`min-h-11 cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                mode === "register"
                  ? "bg-white text-accent-strong"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              Register
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === "register" && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Name
                </span>
                <span className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-white px-3">
                  <UserRound
                    className="h-4 w-4 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    name="name"
                    placeholder="John Carter"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    disabled={isSubmitting}
                    autoComplete="name"
                    className="w-full bg-transparent py-2 text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </span>
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Email
              </span>
              <span className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-white px-3">
                <Mail className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  disabled={isSubmitting}
                  autoComplete="email"
                  className="w-full bg-transparent py-2 text-slate-900 outline-none placeholder:text-slate-400"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </span>
              <span className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-white px-3">
                <LockKeyhole
                  className="h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  disabled={isSubmitting}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  className="w-full bg-transparent py-2 text-slate-900 outline-none placeholder:text-slate-400"
                />
              </span>
            </label>

            {mode === "register" && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Confirm Password
                </span>
                <span className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-white px-3">
                  <LockKeyhole
                    className="h-4 w-4 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    disabled={isSubmitting}
                    autoComplete="new-password"
                    className="w-full bg-transparent py-2 text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 min-h-11 w-full cursor-pointer rounded-xl bg-accent px-5 py-3 font-semibold text-white transition-colors duration-200 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {isSubmitting
                ? "Please wait..."
                : mode === "login"
                  ? "Login to Continue"
                  : "Create Account"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
