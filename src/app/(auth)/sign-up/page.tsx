"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  const handleGoogleSignUp = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  if (success) {
    return (
      <div className="bg-bg-content rounded-[10px] border border-border-subtle p-8 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] text-center">
        <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2D7F4E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 className="text-[18px] font-semibold text-text-primary mb-2">Check your email</h2>
        <p className="text-[13px] text-text-secondary">
          We&apos;ve sent a confirmation link to <strong>{email}</strong>. Click the link to activate your account.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-bg-content rounded-[10px] border border-border-subtle p-8 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
      <h1 className="text-[18px] font-semibold text-text-primary mb-1">
        Create your account
      </h1>
      <p className="text-[13px] text-text-secondary mb-6">
        Start monitoring compliance in minutes
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-[8px] bg-red-50 border border-red-200 text-[13px] text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSignUp} className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Jane Smith"
            required
            className="w-full px-3 py-2 text-[14px] text-text-primary bg-bg-content border border-border-default rounded-[8px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20 focus:border-accent-primary transition-[border-color,box-shadow] duration-[120ms]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            required
            className="w-full px-3 py-2 text-[14px] text-text-primary bg-bg-content border border-border-default rounded-[8px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20 focus:border-accent-primary transition-[border-color,box-shadow] duration-[120ms]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            minLength={6}
            className="w-full px-3 py-2 text-[14px] text-text-primary bg-bg-content border border-border-default rounded-[8px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20 focus:border-accent-primary transition-[border-color,box-shadow] duration-[120ms]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 text-[13px] font-medium text-accent-cta-text bg-accent-cta rounded-[8px] hover:bg-accent-cta-hover transition-colors duration-[120ms] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border-subtle" />
        </div>
        <div className="relative flex justify-center text-[12px]">
          <span className="bg-bg-content px-3 text-text-tertiary">or</span>
        </div>
      </div>

      <button
        onClick={handleGoogleSignUp}
        className="w-full py-2.5 px-4 text-[13px] font-medium text-text-primary bg-bg-content border border-border-default rounded-[8px] hover:bg-bg-hover transition-colors duration-[120ms] flex items-center justify-center gap-2"
      >
        <svg width="16" height="16" viewBox="0 0 16 16">
          <path d="M15.68 8.18c0-.57-.05-1.12-.15-1.64H8v3.1h4.3a3.68 3.68 0 0 1-1.6 2.41v2h2.59c1.51-1.4 2.39-3.45 2.39-5.87z" fill="#4285F4"/>
          <path d="M8 16c2.16 0 3.97-.72 5.3-1.94l-2.59-2a4.82 4.82 0 0 1-7.18-2.54H.96v2.06A8 8 0 0 0 8 16z" fill="#34A853"/>
          <path d="M3.53 9.52a4.8 4.8 0 0 1 0-3.04V4.42H.96a8 8 0 0 0 0 7.16l2.57-2.06z" fill="#FBBC05"/>
          <path d="M8 3.18a4.33 4.33 0 0 1 3.07 1.2l2.3-2.3A7.72 7.72 0 0 0 8 0 8 8 0 0 0 .96 4.42l2.57 2.06A4.77 4.77 0 0 1 8 3.18z" fill="#EA4335"/>
        </svg>
        Continue with Google
      </button>

      <p className="mt-6 text-center text-[13px] text-text-secondary">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-accent-cta hover:text-accent-cta-hover font-medium"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
