"use client";

import Link from "@/components/ui/StoreLink";
import {
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import type {
  loginType,
  LoginErrors,
} from "@/types/login";
import { isSafeCallbackUrl } from "@/lib/wishlist-utils";
import { syncGuestCart } from "@/lib/sync-guest-cart";
import { useIsHydrated } from "@/hooks/useIsHydrated";

const initialCredentials: loginType = {
  email: "",
  password: "",
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass = `
  w-full min-w-0 min-h-12
  rounded-xl border border-[var(--kh-line)]
  bg-[var(--kh-bg)]
  text-[var(--kh-ink)]
  px-4 py-3 text-base sm:text-sm
  placeholder:text-[var(--kh-muted)]
  outline-none transition-colors
  focus:border-[var(--kh-accent)]
  focus:ring-2 focus:ring-[var(--kh-accent)]/15
  aria-invalid:border-red-500
  disabled:opacity-60
`;

const errorClass = "text-xs font-medium text-red-500";

const benefits = [
  {
    icon: "fa-regular fa-heart",
    title: "Your favourites",
    description: "Access all your saved products.",
  },
  {
    icon: "fa-solid fa-bag-shopping",
    title: "Your shopping bag",
    description: "Pick up where you left off.",
  },
  {
    icon: "fa-solid fa-box",
    title: "Your orders",
    description: "View and manage your purchases.",
  },
];

export default function Login() {
  const [credentials, setCredentials] =
    useState<loginType>(initialCredentials);

  const [errors, setErrors] =
    useState<LoginErrors>({});

  const [loading, setLoading] = useState(false);

  const [apiError, setApiError] = useState("");

  const [success, setSuccess] = useState("");
  const hydrated = useIsHydrated();
  const registerHref = hydrated && typeof window !== "undefined" ? `/register${window.location.search}` : "/register";
  const [showPassword, setShowPassword] =
    useState(false);

  // ==========================================
  // HANDLE INPUT CHANGES
  // ==========================================

  function handleInput(
    e: ChangeEvent<HTMLInputElement>
  ): void {
    const { name, value } = e.target;

    const field = name as keyof loginType;

    setCredentials((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear individual field errors
    setErrors((prev) => {
      const updatedErrors = { ...prev };

      delete updatedErrors[field];

      return updatedErrors;
    });

    // Clear previous API messages
    setApiError("");
    setSuccess("");
  }

  // ==========================================
  // FORM VALIDATION
  // ==========================================

  function handleValidation(): boolean {
    const newErrors: LoginErrors = {};

    if (!credentials.email.trim()) {
      newErrors.email = "Please enter your email.";
    } else if (
      !emailRegex.test(credentials.email.trim())
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!credentials.password) {
      newErrors.password = "Please enter your password.";
    } else if (
      new TextEncoder().encode(credentials.password)
        .length > 72
    ) {
      newErrors.password = "Password is too long.";
    }

    setErrors(newErrors);

    // Focus the first invalid field
    const firstInvalidField = Object.keys(newErrors)[0];

    if (firstInvalidField) {
      document
        .getElementById(`login-${firstInvalidField}`)
        ?.focus();
    }

    return Object.keys(newErrors).length === 0;
  }

  // ==========================================
  // FORM SUBMISSION AND API INTEGRATION
  // ==========================================

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ): Promise<void> {
    e.preventDefault();

    // Prevent repeated submissions
    if (loading) return;

    // Clear previous API messages
    setApiError("");
    setSuccess("");

    // Validate form
    const isValid = handleValidation();

    if (!isValid) return;

    try {
      setLoading(true);

      const payload: loginType = {
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      };

      const res = await fetch("/api/auth/login", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      // Handle HTTP errors
      if (!res.ok) {
        throw new Error(
          typeof data?.message === "string"
            ? data.message
            : "Login failed. Please try again."
        );
      }

      // Verify expected API response
      if (data?.success !== true) {
        throw new Error(
          "Unexpected response. Please try again."
        );
      }

      // Handle successful credential verification
      setSuccess(
        typeof data.message === "string"
          ? data.message
          : "Credentials verified successfully."
      );

      // Clear password after successful verification
      setCredentials((prev) => ({
        ...prev,
        password: "",
      }));

      setShowPassword(false);
      setErrors({});

      // Move the guest bag to the account before leaving the page.
      await syncGuestCart();

      const params = new URLSearchParams(window.location.search);
      const target = isSafeCallbackUrl(params.get("callbackUrl"), "/");
      window.location.assign(target);

      // Session management and redirection
      // will be implemented in the next stage.

    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // LOGIN UI
  // ==========================================

  return (
    <div
      className="
        bg-[var(--kh-bg)]
        text-[var(--kh-ink)]
        px-4 py-6 sm:px-6 lg:py-12
      "
    >
      <div
        className="
          mx-auto grid max-w-5xl
          grid-cols-1 items-stretch
          gap-5 lg:grid-cols-2 lg:gap-8
        "
      >
        {/* Left information panel */}

        <aside
          className="
            flex flex-col justify-center
            rounded-2xl border
            border-[var(--kh-line)]
            bg-[var(--kh-soft)]
            p-6 sm:p-8 lg:p-10
          "
        >
          <span
            className="
              text-[10px] font-bold uppercase
              tracking-[0.2em]
              text-[var(--kh-accent)]
            "
          >
            Khareedo / Account
          </span>

          <h1
            className="
              mt-4 text-3xl font-semibold
              leading-tight tracking-tight
              lg:text-5xl
            "
          >
            Good to have you back.
          </h1>

          <p
            className="
              mt-4 text-sm leading-relaxed
              text-[var(--kh-muted)]
            "
          >
            Sign in to discover your favourites,
            manage your orders and enjoy a more
            personal shopping experience.
          </p>

          {/* Account benefits */}

          <div
            className="
              mt-8 hidden flex-col gap-6
              border-t border-[var(--kh-line)]
              pt-8 lg:flex
            "
          >
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="flex items-start gap-4"
              >
                <span
                  className="
                    grid size-11 shrink-0
                    place-items-center rounded-xl
                    border border-[var(--kh-line)]
                    bg-[var(--kh-paper)]
                    text-[var(--kh-accent)]
                  "
                >
                  <i
                    className={benefit.icon}
                    aria-hidden="true"
                  />
                </span>

                <div>
                  <h3 className="text-sm font-semibold">
                    {benefit.title}
                  </h3>

                  <p
                    className="
                      mt-1 text-xs leading-relaxed
                      text-[var(--kh-muted)]
                    "
                  >
                    {benefit.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/products"
            className="
              mt-6 inline-flex items-center gap-2
              text-sm font-semibold
              text-[var(--kh-accent)]
              hover:underline
            "
          >
            Continue shopping

            <i
              className="fa-solid fa-arrow-right text-xs"
              aria-hidden="true"
            />
          </Link>
        </aside>

        {/* Login panel */}

        <section
          className="
            flex min-w-0 flex-col justify-center
            rounded-2xl border
            border-[var(--kh-line)]
            bg-[var(--kh-paper)]
            p-5 sm:p-8 lg:p-10
          "
        >
          {/* Heading */}

          <div className="mb-8">
            <span
              className="
                text-[10px] font-bold uppercase
                tracking-[0.2em]
                text-[var(--kh-accent)]
              "
            >
              Welcome back
            </span>

            <h2
              className="
                mt-3 text-3xl font-semibold
                tracking-tight sm:text-4xl
              "
            >
              Sign in
            </h2>

            <p
              className="
                mt-2 text-sm
                text-[var(--kh-muted)]
              "
            >
              Enter your credentials to access your
              Khareedo account.
            </p>
          </div>

          {/* Login form */}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-5"
          >
            {/* Email field */}

            <div className="flex flex-col gap-2">
              <label
                htmlFor="login-email"
                className="text-sm font-medium"
              >
                Email address
              </label>

              <input
                id="login-email"
                name="email"
                type="email"
                value={credentials.email}
                onChange={handleInput}
                placeholder="Enter your email"
                autoComplete="email"
                required
                disabled={loading}
                className={inputClass}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email
                    ? "email-error"
                    : undefined
                }
              />

              {errors.email && (
                <p
                  id="email-error"
                  role="alert"
                  className={errorClass}
                >
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password field */}

            <div className="flex flex-col gap-2">
              <label
                htmlFor="login-password"
                className="text-sm font-medium"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={
                    showPassword ? "text" : "password"
                  }
                  value={credentials.password}
                  onChange={handleInput}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className={`${inputClass} pr-12`}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? "password-error"
                      : undefined
                  }
                />

                {/* Password visibility */}

                <button
                  type="button"
                  disabled={loading}
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-controls="login-password"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  className="
                    absolute inset-y-0 right-0
                    grid w-12 place-items-center
                    text-[var(--kh-muted)]
                    hover:text-[var(--kh-accent)]
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  <i
                    aria-hidden="true"
                    className={`fa-regular ${
                      showPassword
                        ? "fa-eye-slash"
                        : "fa-eye"
                    }`}
                  />
                </button>
              </div>

              {errors.password && (
                <p
                  id="password-error"
                  role="alert"
                  className={errorClass}
                >
                  {errors.password}
                </p>
              )}
            </div>

            {/* API error message */}

            {apiError && (
              <div
                role="alert"
                className="
                  flex items-center gap-3
                  rounded-xl border border-red-500/30
                  bg-red-500/10 p-4 text-sm
                  text-[var(--kh-ink)]
                "
              >
                <i
                  className="
                    fa-solid fa-circle-exclamation
                    shrink-0 text-red-500
                  "
                  aria-hidden="true"
                />

                <span>{apiError}</span>
              </div>
            )}

            {/* Success message */}

            {success && (
              <div
                role="status"
                className="
                  flex items-center gap-3
                  rounded-xl border border-green-500/30
                  bg-green-500/10 p-4 text-sm
                  text-[var(--kh-ink)]
                "
              >
                <i
                  className="
                    fa-solid fa-circle-check
                    shrink-0 text-green-500
                  "
                  aria-hidden="true"
                />

                <span>{success}</span>
              </div>
            )}

            {/* Submit button */}

            <button
              type="submit"
              disabled={!hydrated || loading}
              aria-busy={loading}
              className="
                flex min-h-12 w-full items-center
                justify-center gap-3 rounded-xl
                bg-[var(--kh-button)]
                px-6 py-3.5 text-sm font-semibold
                text-[var(--kh-button-text)]
                transition-colors
                hover:bg-[var(--kh-accent-bg)]
                hover:text-[var(--kh-accent-text)]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {loading ? (
                <>
                  <span
                    aria-hidden="true"
                    className="
                      size-5 rounded-full
                      border-2 border-current
                      border-t-transparent
                      animate-spin
                      motion-reduce:animate-none
                    "
                  />

                  Signing in...
                </>
              ) : (
                <>
                  Sign in

                  <i
                    className="fa-solid fa-arrow-right"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>

            {/* Registration link */}

            <p
              className="
                text-center text-sm
                text-[var(--kh-muted)]
              "
            >
              New to Khareedo?{" "}

              <Link
                href={registerHref}
                className="
                  font-semibold
                  text-[var(--kh-accent)]
                  hover:underline
                "
              >
                Create an account
              </Link>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}