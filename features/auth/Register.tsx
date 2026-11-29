"use client";
import React, { useState } from "react";
import Link from "next/link";
import { toast } from "@/lib/toast";

const Register = () => {

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Field Configuration for the loop
  const fields = [
    { label: "First Name", name: "firstName", type: "text", icon: "fa-user" },
    { label: "Last Name", name: "lastName", type: "text", icon: "fa-user" },
    { label: "Email", name: "email", type: "email", icon: "fa-envelope" },
    { label: "Phone", name: "phone", type: "tel", icon: "fa-phone" },
    { label: "Country", name: "country", type: "text", icon: "fa-flag" },
    { label: "State", name: "state", type: "text", icon: "fa-map" },
    { label: "City", name: "city", type: "text", icon: "fa-city" },
    { label: "Address", name: "address", type: "text", icon: "fa-location-dot" },
    { label: "Password", name: "password", type: "password", icon: "fa-lock", isPassword: true },
    { label: "Confirm Password", name: "confirmPassword", type: "password", icon: "fa-shield-halved", isPassword: true },
  ];

  return (
    <div className="kh-auth min-h-screen flex items-center justify-center px-4 py-10 bg-lightBg">
      <div className="kh-auth-panel w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-10 border border-gray-100 dark:border-gray-700 transition-all duration-300">
        
        {/* Header */}
        <div className="text-center mb-10">
          <div className="mx-auto h-14 w-14 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
            <i className="fa-solid fa-user-plus text-2xl text-red-600 dark:text-red-400"></i>
          </div>
          <h2 className="kh-form-title text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Create an Account
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Join us to manage your orders and profile
          </p>
        </div>

        <p className="mb-4 text-sm text-gray-600" role="note">Frontend preview only. Registration is not connected; do not enter real personal information or passwords.</p>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
          event.preventDefault(); toast.info("Registration will be connected during the backend phase."); event.currentTarget.reset();
        }}>
              
              {fields.map(({ label, name, type, icon, isPassword }) => {
                // Determine active type based on showPassword state
                let inputType = type;
                if (isPassword) {
                  if (name === "password") inputType = showPassword ? "text" : "password";
                  if (name === "confirmPassword") inputType = showConfirmPassword ? "text" : "password";
                }

                return (
                  <div key={name} className="relative">
                    <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {label}
                    </label>
                    <div className="relative group">
                      {/* Left Icon */}
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <i className={`fa-solid ${icon} text-gray-400 group-focus-within:text-red-500 transition-colors`}></i>
                      </div>

                      {/* Input Field */}
                      <input
                        type={inputType}
                        name={name}
                        id={name}
                        maxLength={name === "phone" ? 10 : undefined}
                        required={["firstName","lastName","email","phone","password","confirmPassword"].includes(name)}
                        onInput={name === "phone" ? (e: React.FormEvent<HTMLInputElement>) => { e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, ""); } : undefined}
                        className={`block w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition duration-150`}
                      />

                      {/* Password Toggle Icon (Right Side) */}
                      {isPassword && (
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                          <button
                            type="button"
                            onClick={() => name === "password" ? setShowPassword(!showPassword) : setShowConfirmPassword(!showConfirmPassword)}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none"
                          >
                             <i className={`fa-solid ${
                               (name === "password" ? showPassword : showConfirmPassword) 
                               ? 'fa-eye-slash' 
                               : 'fa-eye'
                             }`}></i>
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}

              {/* Submit Button Area */}
              <div className="md:col-span-2 mt-4">
                <button
                  type="submit"
                  
                  className="kh-auth-submit w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200 transform active:scale-[0.99]"
                >
                  Register
                </button>

                <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-6">
                  Already have an account?{" "}
                  <Link href="/login" className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 hover:underline transition-colors">
                    Login here
                  </Link>
                </p>
              </div>

        </form>
      </div>
    </div>
  );
};

export default Register;