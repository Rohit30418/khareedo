"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const Login = () => {
  const [loginData, setLoginData] = useState({ userid: '', password: '' });
  const [errorMsg, setErrorMsg] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const returnTo: string = '/';
  const isLoading = false;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    if (errorMsg[name]) setErrorMsg((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!loginData.userid) errors.userid = 'Email is required';
    if (!loginData.password) errors.password = 'Password is required';
    setErrorMsg(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateForm()) setErrorMsg({ general: "Sign-in is not connected yet. This is a frontend preview; do not enter real credentials." });
    setLoginData(prev => ({ ...prev, password: "" }));
  };

  return (
    <div className="kh-auth min-h-screen flex items-center justify-center px-4 py-10 bg-lightBg">
      <div className="kh-auth-panel max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 transition-all duration-300">
        
        {/* Header Section */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
            {/* Font Awesome Icon: Login/User */}
            <i className="fa-solid fa-right-to-bracket text-xl text-red-600 dark:text-red-400"></i>
          </div>
          <h2 className="kh-form-title text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {returnTo === '/order' ? 'Sign in to view your order history.' : 'Sign in to access your account and cart.'}
          </p>
        </div>

        {/* Form Section */}
        <p className="mt-4 text-sm text-gray-600" role="note">Frontend preview only. Do not enter real credentials.</p>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-5">
            
            {/* Email Field */}
            <div>
              <label htmlFor="userid" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  {/* Font Awesome Icon: Envelope */}
                  <i className="fa-solid fa-envelope text-gray-400 group-focus-within:text-red-500 transition-colors"></i>
                </div>
                <input
                  id="userid"
                  name="userid"
                  type="email"
                  autoComplete="email"
                  value={loginData.userid}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-3 border ${errorMsg.userid ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg leading-5 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition duration-150 ease-in-out sm:text-sm`}
                  placeholder="you@example.com"
                />
              </div>
              {errorMsg.userid && <p className="mt-1 text-xs text-red-500 font-medium">{errorMsg.userid}</p>}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   {/* Font Awesome Icon: Lock */}
                   <i className="fa-solid fa-lock text-gray-400 group-focus-within:text-red-500 transition-colors"></i>
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={loginData.password}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-10 py-3 border ${errorMsg.password ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg leading-5 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition duration-150 ease-in-out sm:text-sm`}
                  placeholder="••••••••"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none transition-colors"
                  >
                     {/* Font Awesome Icon: Eye / Eye Slash */}
                    <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
              </div>
              {errorMsg.password && <p className="mt-1 text-xs text-red-500 font-medium">{errorMsg.password}</p>}
            </div>
          </div>

          {/* General Error Message */}
          {errorMsg.general && (
            <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-4 border border-red-200 dark:border-red-800">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800 dark:text-red-200 text-center">
                    {errorMsg.general}
                  </h3>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="kh-auth-submit group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg transform active:scale-[0.98]"
            >
              {isLoading ? (
                <span className="flex items-center">
                   {/* Font Awesome Icon: Spinner */}
                  <i className="fa-solid fa-circle-notch fa-spin mr-2"></i>
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                New here?
              </span>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link 
              href="/Register" 
              state={{ from: location.state?.from }} 
              className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-150"
            >
              Create a new account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;