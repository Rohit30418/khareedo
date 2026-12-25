"use client";

import Link from "@/components/ui/StoreLink";
import { useRouter } from "next/navigation";
import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";

import type { userType, errorType } from "@/types/register";
import { useRegister } from "@/services/auth.service";
import { useIsHydrated } from "@/hooks/useIsHydrated";
const initialUserData: userType = {
  name: "",
  email: "",
  phone: "",
  address: "",
  gender: "",
  country: "",
  city: "",
  password: "",
  confirmPassword: "",
  consent: false,
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type TextField = Exclude<keyof userType, "consent">;

// Shared Tailwind classes
const inputClass = `
  w-full min-w-0 min-h-12
  rounded-xl border border-[var(--kh-line)]
  bg-[var(--kh-bg)] text-[var(--kh-ink)]
  px-4 py-3 text-base sm:text-sm
  placeholder:text-[var(--kh-muted)]
  outline-none transition-colors
  focus:border-[var(--kh-accent)]
  focus:ring-2 focus:ring-[var(--kh-accent)]/15
  aria-invalid:border-[var(--kh-accent)]
`;

const errorClass = `
  text-xs font-medium text-[var(--kh-accent)]
`;

// Reusable field component
type FieldProps = {
  name: keyof userType;
  label: string;
  error?: string;
  fullWidth?: boolean;
  children: ReactNode;
};

function Field({
  name,
  label,
  error,
  fullWidth,
  children,
}: FieldProps) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-2 ${
        fullWidth ? "sm:col-span-2" : ""
      }`}
    >
      <label
        htmlFor={name}
        className="text-sm font-medium text-[var(--kh-ink)]"
      >
        {label}
      </label>

      {children}

      {error && (
        <p
          id={`${name}-error`}
          className={errorClass}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// Reusable section heading
function SectionHeading({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span
        className="
          grid size-8 place-items-center rounded-lg
          bg-[var(--kh-soft)]
          text-xs font-semibold
          text-[var(--kh-accent)]
        "
      >
        {number}
      </span>

      <h3 className="text-base font-semibold">
        {title}
      </h3>
    </div>
  );
}

export default function Register() {

 const { Register, loading, error }=useRegister();
 const route=useRouter();
 const hydrated = useIsHydrated();
 const loginHref = hydrated && typeof window !== "undefined" ? `/login${window.location.search}` : "/login";
  const [userData, setUserData] =
    useState<userType>(initialUserData);

  const [errors, setErrors] =
    useState<errorType>({});

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [message, setMessage] = useState("");

  // Handle input, textarea and select
  function handleInput(
    e: ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ): void {
    const { name, value } = e.target;

    const fieldName = name as TextField;

    setUserData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));

    // Remove previous error while editing
    setErrors((prev) => {
      const updatedErrors = { ...prev };

      delete updatedErrors[fieldName];

      if (fieldName === "password") {
        delete updatedErrors.confirmPassword;
      }

      return updatedErrors;
    });

    setMessage("");
  }

  // Handle checkbox separately
  function handleConsent(
    e: ChangeEvent<HTMLInputElement>
  ): void {
    setUserData((prev) => ({
      ...prev,
      consent: e.target.checked,
    }));

    setErrors((prev) => {
      const updatedErrors = { ...prev };
      delete updatedErrors.consent;
      return updatedErrors;
    });

    setMessage("");
  }

  // Custom form validation
  function handleValidation(): errorType {
    const newErrors: errorType = {};

    if (!userData.name.trim()) {
      newErrors.name = "Please enter your full name.";
    } else if (userData.name.trim().length < 2) {
      newErrors.name = "Enter at least 2 characters.";
    }

    if (!userData.email.trim()) {
      newErrors.email = "Please enter your email.";
    } else if (!emailRegex.test(userData.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    // Optional phone number
    if (userData.phone.trim()) {
      const phone = userData.phone
        .trim()
        .replace(/[\s()-]/g, "");

      if (!/^\+?\d{7,15}$/.test(phone)) {
        newErrors.phone = "Enter a valid phone number.";
      }
    }

    if (!userData.password) {
      newErrors.password = "Please enter your password.";
    } else if (userData.password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters.";
    } else if (
      new TextEncoder().encode(userData.password).length > 72
    ) {
      newErrors.password = "Password is too long.";
    }

    if (!userData.confirmPassword) {
      newErrors.confirmPassword =
        "Please confirm your password.";
    } else if (
      userData.confirmPassword !== userData.password
    ) {
      newErrors.confirmPassword =
        "Passwords do not match.";
    }

    if (!userData.consent) {
      newErrors.consent =
        "Please accept the Terms and Privacy Policy.";
    }

    // Address is optional, but must be complete if started
    const hasAddress =
      userData.address.trim() || userData.city.trim() || userData.country;

    if (hasAddress) {
      if (!userData.country) {
        newErrors.country = "Please select your country.";
      }
      if (!userData.city.trim()) {
        newErrors.city = "Please enter your city.";
      }
      if (!userData.address.trim()) {
        newErrors.address = "Please enter your street address.";
      }
    }

    setErrors(newErrors);

    return newErrors;
  }

  // Form submission
  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ): Promise<void> {
    e.preventDefault();
    setMessage("");

    const validationErrors = handleValidation();
    const firstInvalidField = Object.keys(validationErrors)[0];

    if (firstInvalidField) {
      document.getElementById(firstInvalidField)?.focus();
      return;
    }

    const { confirmPassword, ...payload } = userData;

    try {
      const user = await Register({
        ...payload,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone.replace(/[\s()-]/g, ""),
        address: payload.address.trim(),
        city: payload.city.trim(),
      });

      // Stop here if registration failed
      if (!user) return;

      setMessage("Your account has been created.");
      route.push(`/login${window.location.search}`);
    } catch {
      // The error from useRegister is shown below the button
    }
  }

  // Reusable input properties
  function fieldProps(name: TextField) {
    return {
      id: name,
      name,
      value: userData[name],
      onChange: handleInput,
      className: inputClass,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name]
        ? `${name}-error`
        : undefined,
    };
  }

  // Derived state: password strength heuristic
  const passwordStrength = [
    userData.password.length >= 8,
    /[A-Z]/.test(userData.password),
    /[a-z]/.test(userData.password),
    /\d/.test(userData.password),
    /[^A-Za-z0-9]/.test(userData.password),
  ].filter(Boolean).length;

  const strengthLabel =
    passwordStrength <= 2
      ? "Weak"
      : passwordStrength <= 4
        ? "Medium"
        : "Strong";

  const strengthColor =
    passwordStrength <= 2
      ? "bg-red-500"
      : passwordStrength <= 4
        ? "bg-amber-500"
        : "bg-emerald-500";

  const benefits = [
    {
      icon: "fa-regular fa-heart",
      title: "Save your favourites",
      description:
        "Keep your favourite products in one place.",
    },
    {
      icon: "fa-solid fa-bag-shopping",
      title: "Your shopping bag",
      description:
        "Continue shopping whenever you want.",
    },
    {
      icon: "fa-solid fa-box",
      title: "Manage your orders",
      description:
        "Access your purchase and order history.",
    },
  ];

  return (
    <main
      className="
        bg-[var(--kh-bg)]
        text-[var(--kh-ink)]
        px-4 py-6 sm:px-6 lg:py-10
      "
    >
      <div
        className="
          mx-auto grid max-w-6xl
          grid-cols-1 items-start gap-5
          lg:grid-cols-[0.85fr_1.5fr]
          lg:gap-8
        "
      >

        {/* Left information panel */}
        <aside
          className="
            rounded-2xl border
            border-[var(--kh-line)]
            bg-[var(--kh-soft)]
            p-6 sm:p-8 lg:p-10
            lg:sticky lg:top-32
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
            Make shopping more personal.
          </h1>

          <p
            className="
              mt-4 text-sm leading-relaxed
              text-[var(--kh-muted)]
            "
          >
            Discover products you love and enjoy a
            shopping experience built around you.
          </p>

          {/* Benefits */}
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
              mt-6 inline-flex items-center gap-3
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

        {/* Registration panel */}
        <section
          className="
            min-w-0 rounded-2xl border
            border-[var(--kh-line)]
            bg-[var(--kh-paper)]
            p-5 sm:p-8
          "
        >
          {/* Header */}
          <div className="mb-8">
            <span
              className="
                text-[10px] font-bold uppercase
                tracking-[0.2em]
                text-[var(--kh-accent)]
              "
            >
              Get started
            </span>

            <h2
              className="
                mt-3 text-3xl font-semibold
                tracking-tight sm:text-4xl
              "
            >
              Create your account
            </h2>

            <p
              className="
                mt-2 text-sm
                text-[var(--kh-muted)]
              "
            >
              Enter your details to join Khareedo.
            </p>

            <p
              className="
                mt-2 text-xs
                text-[var(--kh-muted)]
              "
            >
              Fields marked * are required.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-7"
          >

            {/* Personal information */}
            <section
              className="
                border-b border-[var(--kh-line)]
                pb-7
              "
              aria-label="Personal information"
            >
              <SectionHeading
                number="01"
                title="Personal information"
              />

              <div
                className="
                  grid grid-cols-1
                  gap-5 sm:grid-cols-2
                "
              >
                <Field
                  name="name"
                  label="Full name *"
                  error={errors.name}
                >
                  <input
                    {...fieldProps("name")}
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </Field>

                <Field
                  name="email"
                  label="Email address *"
                  error={errors.email}
                >
                  <input
                    {...fieldProps("email")}
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </Field>

                <Field
                  name="phone"
                  label="Phone number"
                  error={errors.phone}
                >
                  <input
                    {...fieldProps("phone")}
                    type="tel"
                    placeholder="+91 98765 43210"
                    autoComplete="tel"
                    maxLength={25}
                  />
                </Field>

                <Field
                  name="gender"
                  label="Gender (optional)"
                  error={errors.gender}
                >
                  <select {...fieldProps("gender")}>
                    <option value="">
                      Select gender
                    </option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">
                      Prefer not to say
                    </option>
                  </select>
                </Field>
              </div>
            </section>

            {/* Address information */}
            <section
              className="
                border-b border-[var(--kh-line)]
                pb-7
              "
              aria-label="Address information"
            >
              <SectionHeading
                number="02"
                title="Address information"
              />

              <p
                className="
                  mb-4 text-xs
                  text-[var(--kh-muted)]
                "
              >
                Optional. You can also add your
                address during checkout.
              </p>

              <div
                className="
                  grid grid-cols-1
                  gap-5 sm:grid-cols-2
                "
              >
                <Field
                  name="country"
                  label="Country"
                  error={errors.country}
                >
                  <select
                    {...fieldProps("country")}
                    autoComplete="country-name"
                  >
                    <option value="">
                      Select country
                    </option>
                    <option value="India">India</option>
                    <option value="USA">
                      United States
                    </option>
                    <option value="UK">
                      United Kingdom
                    </option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">
                      Australia
                    </option>
                    <option value="Other">Other</option>
                  </select>
                </Field>

                <Field
                  name="city"
                  label="City"
                  error={errors.city}
                >
                  <input
                    {...fieldProps("city")}
                    placeholder="Enter your city"
                    autoComplete="address-level2"
                  />
                </Field>

                <Field
                  name="address"
                  label="Street address"
                  error={errors.address}
                  fullWidth
                >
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

            {/* Account security */}
            <section
              className="
                border-b border-[var(--kh-line)]
                pb-7
              "
              aria-label="Account security"
            >
              <SectionHeading
                number="03"
                title="Account security"
              />

              <div
                className="
                  grid grid-cols-1
                  gap-5 sm:grid-cols-2
                "
              >
                {/* Password */}
                <Field
                  name="password"
                  label="Password *"
                  error={errors.password}
                >
                  <div className="relative">
                    <input
                      {...fieldProps("password")}
                      className={`${inputClass} pr-12`}
                      type={
                        showPassword ? "text" : "password"
                      }
                      placeholder="Minimum 8 characters"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      aria-controls="password"
                      onClick={() =>
                        setShowPassword((prev) => !prev)
                      }
                      className="
                        absolute inset-y-0 right-0
                        grid w-12 place-items-center
                        text-[var(--kh-muted)]
                        hover:text-[var(--kh-accent)]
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

                  {/* Password strength */}
                  {userData.password && (
                    <div className="mt-1">
                      <div
                        className="flex gap-1"
                        aria-hidden="true"
                      >
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            className={`
                              h-1.5 flex-1 rounded-full
                              transition-colors
                              ${
                                level <= passwordStrength
                                  ? strengthColor
                                  : "bg-[var(--kh-line)]"
                              }
                            `}
                          />
                        ))}
                      </div>

                      <p
                        className="
                          mt-2 text-xs
                          text-[var(--kh-muted)]
                        "
                        role="status"
                      >
                        Password strength: {strengthLabel}
                      </p>
                    </div>
                  )}
                </Field>

                {/* Confirm password */}
                <Field
                  name="confirmPassword"
                  label="Confirm password *"
                  error={errors.confirmPassword}
                >
                  <div className="relative">
                    <input
                      {...fieldProps("confirmPassword")}
                      className={`${inputClass} pr-12`}
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      placeholder="Repeat your password"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirmation password"
                          : "Show confirmation password"
                      }
                      aria-controls="confirmPassword"
                      onClick={() =>
                        setShowConfirmPassword(
                          (prev) => !prev
                        )
                      }
                      className="
                        absolute inset-y-0 right-0
                        grid w-12 place-items-center
                        text-[var(--kh-muted)]
                        hover:text-[var(--kh-accent)]
                      "
                    >
                      <i
                        aria-hidden="true"
                        className={`fa-regular ${
                          showConfirmPassword
                            ? "fa-eye-slash"
                            : "fa-eye"
                        }`}
                      />
                    </button>
                  </div>
                </Field>
              </div>
            </section>

            {/* Consent */}
            <div>
              <div
                className="
                  flex items-start gap-3
                  rounded-xl border
                  border-[var(--kh-line)]
                  bg-[var(--kh-bg)] p-4
                "
              >
                <input
                  type="checkbox"
                  id="consent"
                  name="consent"
                  checked={userData.consent}
                  onChange={handleConsent}
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={
                    errors.consent
                      ? "consent-error"
                      : undefined
                  }
                  required
                  className="
                    mt-1 size-4 shrink-0
                    cursor-pointer
                    accent-[var(--kh-accent)]
                  "
                />

                <div>
                  <label
                    htmlFor="consent"
                    className="
                      cursor-pointer text-sm
                      font-medium leading-relaxed
                    "
                  >
                    I agree to the Terms and Privacy Policy.
                  </label>

                  <p
                    className="
                      mt-1 text-xs leading-relaxed
                      text-[var(--kh-muted)]
                    "
                  >
                    Read our{" "}
                    <Link
                      href="/terms"
                      className="
                        font-medium
                        text-[var(--kh-accent)]
                        underline
                      "
                    >
                      Terms of Service
                    </Link>
                    {" "}and{" "}
                    <Link
                      href="/privacy"
                      className="
                        font-medium
                        text-[var(--kh-accent)]
                        underline
                      "
                    >
                      Privacy Policy
                    </Link>.
                  </p>
                </div>
              </div>

              {errors.consent && (
                <p
                  id="consent-error"
                  role="alert"
                  className={`${errorClass} mt-2`}
                >
                  {errors.consent}
                </p>
              )}
            </div>

            {/* Validation message */}
            {message && (
              <div
                role="status"
                className="
                  rounded-xl border
                  border-[var(--kh-line)]
                  bg-[var(--kh-soft)]
                  p-4 text-sm
                "
              >
                {message}
              </div>
            )}

            {/* Submit button */}
            <button
              disabled={!hydrated || loading}
              type="submit"
              className="
                flex min-h-12 w-full items-center
                justify-center gap-3 rounded-xl
                bg-[var(--kh-button)]
                px-6 py-3.5
                text-sm font-semibold
                text-[var(--kh-button-text)]
                transition-colors
                hover:bg-[var(--kh-accent-bg)]
                hover:text-[var(--kh-accent-text)]
                active:scale-[0.99]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
            {loading?"submitting...":<>Create account

              <i
                className="fa-solid fa-arrow-right"
                aria-hidden="true"
              /></>}
            </button>

          {error && <p className="text-red-600">{error.message}</p>}

            <p
              className="
                text-center text-sm
                text-[var(--kh-muted)]
              "
            >
              Already have an account?{" "}
              <Link
                href={loginHref}
                className="
                  font-semibold
                  text-[var(--kh-accent)]
                  hover:underline
                "
              >
                Sign in
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}