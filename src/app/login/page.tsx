"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await signIn("credentials", { email, password, redirect: false });
      if (res?.error) {
        setError(res.error);
      } else {
        if (typeof window !== "undefined") {
          localStorage.setItem("user", email);
        }
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md w-full bg-card rounded-lg p-8 border border-border/50 shadow-sm">
        <h2 className="text-2xl font-bold text-primary text-center mb-6">Welcome Back</h2>
        
        {error && (
          <div className="bg-red-100 text-red-800 p-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text/80 mb-2">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              className="w-full border border-border/50 rounded p-3 focus:border-primary transition-colors"
              placeholder="alice@demo.edu"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text/80 mb-2">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              className="w-full border border-border/50 rounded p-3 focus:border-primary transition-colors"
              placeholder="password123"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-white py-3 rounded font-medium hover:bg-secondary transition-colors"
          >
            Sign In
          </button>
          <div className="text-center text-sm text-text/60 mt-4">
            Don't have an account? <Link href="/register" className="underline text-primary hover:text-secondary">Register</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
