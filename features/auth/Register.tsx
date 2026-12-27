"use client";

import Link from "@/components/ui/StoreLink";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { errorType, userType } from "@/types/register";
import { useRegister } from "@/services/auth.service";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { RegisterAside } from "./register/RegisterAside";
import {
  errorClass,
  Field,
  inputClass,
  PasswordField,
  SectionHeading,
} from "./register/RegisterFields";
import {
  getPasswordStrength,
  initialUserData,
  validateRegistration,
} from "./register/validation";

type TextField = Exclude<keyof userType, "consent">;

export default function Register() {
  const { Register: submitRegistration, loading, error } = useRegister();
  const route = useRouter();
  const hydrated = useIsHydrated();
  const loginHref =
    hydrated && typeof window !== "undefined"
      ? `/login${window.location.search}`
      : "/login";

  const [userData, setUserData] = useState<userType>(initialUserData);
  const [errors, setErrors] = useState<errorType>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleInput(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ): void {
    const fieldName = e.target.name as TextField;
    const { value } = e.target;

    setUserData((prev) => ({ ...prev, [fieldName]: value }));
    setErrors((prev) => {
      const updated = { ...prev };
      delete updated[fieldName];
      if (fieldName === "password") delete updated.confirmPassword;
      return updated;
    });
    setMessage("");
  }

  function handleConsent(e: ChangeEvent<HTMLInputElement>): void {
    setUserData((prev) => ({ ...prev, consent: e.target.checked }));
    setErrors((prev) => {
      const updated = { ...prev };
      delete updated.consent;
      return updated;
    });
    setMessage("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setMessage("");

    const validationErrors = validateRegistration(userData);
    setErrors(validationErrors);
    const firstInvalidField = Object.keys(validationErrors)[0];
    if (firstInvalidField) {
      document.getElementById(firstInvalidField)?.focus();
      return;
    }

    try {
      const user = await submitRegistration({
        name: userData.name.trim(),
        email: userData.email.trim().toLowerCase(),
        phone: userData.phone.replace(/[\s()-]/g, ""),
        gender: userData.gender,
        country: userData.country,
        city: userData.city.trim(),
        address: userData.address.trim(),
        password: userData.password,
        consent: userData.consent,
      });

      if (user && user.success !== false) {
        setMessage("Your account has been created.");
        route.push(`/login${window.location.search}`);
      }
    } catch {
      // Error state from useRegister is displayed below the submit button
    }
  }

  function fieldProps(name: TextField) {
    return {
      id: name,
      name,
      value: userData[name],
      onChange: handleInput,
      className: inputClass,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
    };
  }

  const strength = getPasswordStrength(userData.password);

  return (
    <main className="bg-[var(--kh-bg)] px-4 py-6 text-[var(--kh-ink)] sm:px-6 lg:py-10">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-5 lg:grid-cols-[0.85fr_1.5fr] lg:gap-8">
        <RegisterAside />

        <section className="min-w-0 rounded-2xl border border-[var(--kh-line)] bg-[var(--kh-paper)] p-5 sm:p-8">
          <div className="mb-8">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--kh-accent)]">
              Get started
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Create your account
            </h2>
            <p className="mt-2 text-sm text-[var(--kh-muted)]">
              Enter your details to join Khareedo.
            </p>
            <p className="mt-2 text-xs text-[var(--kh-muted)]">
              Fields marked * are required.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-7">
            <section className="border-b border-[var(--kh-line)] pb-7" aria-label="Personal information">
              <SectionHeading number="01" title="Personal information" />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field name="name" label="Full name *" error={errors.name}>
                  <input {...fieldProps("name")} type="text" placeholder="Enter your full name" autoComplete="name" required />
                </Field>
                <Field name="email" label="Email address *" error={errors.email}>
                  <input {...fieldProps("email")} type="email" placeholder="you@example.com" autoComplete="email" required />
                </Field>
                <Field name="phone" label="Phone number" error={errors.phone}>
                  <input {...fieldProps("phone")} type="tel" placeholder="+91 98765 43210" autoComplete="tel" maxLength={25} />
                </Field>
                <Field name="gender" label="Gender (optional)" error={errors.gender}>
                  <select {...fieldProps("gender")}>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </Field>
              </div>
            </section>

            <section className="border-b border-[var(--kh-line)] pb-7" aria-label="Address information">
              <SectionHeading number="02" title="Address information" />
              <p className="mb-4 text-xs text-[var(--kh-muted)]">
                Optional. You can also add your address during checkout.
              </p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field name="country" label="Country" error={errors.country}>
                  <select {...fieldProps("country")} autoComplete="country-name">
                    <option value="">Select country</option>
                    <option value="India">India</option>
                    <option value="USA">United States</option>
                    <option value="UK">United Kingdom</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                    <option value="Other">Other</option>
                  </select>
                </Field>
                <Field name="city" label="City" error={errors.city}>
                  <input {...fieldProps("city")} placeholder="Enter your city" autoComplete="address-level2" />
                </Field>
                <Field name="address" label="Street address" error={errors.address} fullWidth>
                  <textarea
                    {...fieldProps("address")}
                    className={`${inputClass} min-h-24 resize-y`}
                    placeholder="House number, building and street"
                    autoComplete="street-address"
                    rows={3}
                  />
                </Field>
              </div>
            </section>

            <section className="border-b border-[var(--kh-line)] pb-7" aria-label="Account security">
              <SectionHeading number="03" title="Account security" />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <PasswordField
                  name="password"
                  label="Password *"
                  placeholder="Minimum 8 characters"
                  value={userData.password}
                  error={errors.password}
                  visible={showPassword}
                  onToggleVisibility={() => setShowPassword((prev) => !prev)}
                  onChange={handleInput}
                  showLabel="Show password"
                  hideLabel="Hide password"
                >
                  {userData.password && (
                    <div className="mt-1">
                      <div className="flex gap-1" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                              level <= strength.score ? strength.color : "bg-[var(--kh-line)]"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-[var(--kh-muted)]" role="status">
                        Password strength: {strength.label}
                      </p>
                    </div>
                  )}
                </PasswordField>

                <PasswordField
                  name="confirmPassword"
                  label="Confirm password *"
                  placeholder="Repeat your password"
                  value={userData.confirmPassword}
                  error={errors.confirmPassword}
                  visible={showConfirmPassword}
                  onToggleVisibility={() => setShowConfirmPassword((prev) => !prev)}
                  onChange={handleInput}
                  showLabel="Show confirmation password"
                  hideLabel="Hide confirmation password"
                />
              </div>
            </section>

            <div>
              <div className="flex items-start gap-3 rounded-xl border border-[var(--kh-line)] bg-[var(--kh-bg)] p-4">
                <input
                  type="checkbox"
                  id="consent"
                  name="consent"
                  checked={userData.consent}
                  onChange={handleConsent}
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={errors.consent ? "consent-error" : undefined}
                  required
                  className="mt-1 size-4 shrink-0 cursor-pointer accent-[var(--kh-accent)]"
                />
                <div>
                  <label htmlFor="consent" className="cursor-pointer text-sm font-medium leading-relaxed">
                    I agree to the Terms and Privacy Policy.
                  </label>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--kh-muted)]">
                    Read our{" "}
                    <Link href="/terms" className="font-medium text-[var(--kh-accent)] underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="font-medium text-[var(--kh-accent)] underline">
                      Privacy Policy
                    </Link>.
                  </p>
                </div>
              </div>
              {errors.consent && (
                <p id="consent-error" role="alert" className={`${errorClass} mt-2`}>
                  {errors.consent}
                </p>
              )}
            </div>

            {message && (
              <div role="status" className="rounded-xl border border-[var(--kh-line)] bg-[var(--kh-soft)] p-4 text-sm">
                {message}
              </div>
            )}

            <button
              disabled={!hydrated || loading}
              type="submit"
              className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[var(--kh-button)] px-6 py-3.5 text-sm font-semibold text-[var(--kh-button-text)] transition-colors hover:bg-[var(--kh-accent-bg)] hover:text-[var(--kh-accent-text)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Submitting..."
              ) : (
                <>
                  Create account
                  <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                </>
              )}
            </button>

            {error && <p className="text-red-600">{error.message}</p>}

            <p className="text-center text-sm text-[var(--kh-muted)]">
              Already have an account?{" "}
              <Link href={loginHref} className="font-semibold text-[var(--kh-accent)] hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}