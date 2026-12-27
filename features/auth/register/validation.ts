import type { errorType, userType } from "@/types/register";

export const initialUserData: userType = {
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

export function validateRegistration(userData: userType): errorType {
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

  if (userData.phone.trim()) {
    const phone = userData.phone.trim().replace(/[\s()-]/g, "");
    if (!/^\+?\d{7,15}$/.test(phone)) {
      newErrors.phone = "Enter a valid phone number.";
    }
  }

  if (!userData.password) {
    newErrors.password = "Please enter your password.";
  } else if (userData.password.length < 8) {
    newErrors.password = "Password must contain at least 8 characters.";
  } else if (new TextEncoder().encode(userData.password).length > 72) {
    newErrors.password = "Password is too long.";
  }

  if (!userData.confirmPassword) {
    newErrors.confirmPassword = "Please confirm your password.";
  } else if (userData.confirmPassword !== userData.password) {
    newErrors.confirmPassword = "Passwords do not match.";
  }

  if (!userData.consent) {
    newErrors.consent = "Please accept the Terms and Privacy Policy.";
  }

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

  return newErrors;
}

export function getPasswordStrength(password: string) {
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const label = score <= 2 ? "Weak" : score <= 4 ? "Medium" : "Strong";
  const color =
    score <= 2 ? "bg-red-500" : score <= 4 ? "bg-amber-500" : "bg-emerald-500";

  return { score, label, color };
}
