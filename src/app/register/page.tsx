"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("University of Tech");
  const [city, setCity] = useState("Campus City");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const colleges = ["University of Tech", "Community College Downtown", "State University"];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          college,
          city,
          role: "STUDENT",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      // Auto-login after registration
      const loginRes = await signIn("credentials", { email, password, redirect: false });
      if (!loginRes?.error) {
        if (typeof window !== "undefined") {
          localStorage.setItem("user", email);
        }
      }
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md w-full bg-card rounded-lg p-8 border border-border/50 shadow-sm">
        <h2 className="text-2xl font-bold text-primary text-center mb-6">Create Account</h2>
        
        {error && (
          <div className="bg-red-100 text-red-800 p-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text/80 mb-2">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              required
              className="w-full border border-border/50 rounded p-3 focus:border-primary transition-colors"
              placeholder="Alice Johnson"
            />
          </div>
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
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text/80 mb-2">College</label>
            <select
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full border border-border/50 rounded p-3 focus:border-primary transition-colors bg-card"
            >
              {colleges.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text/80 mb-2">City</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              type="text"
              className="w-full border border-border/50 rounded p-3 focus:border-primary transition-colors"
              placeholder="Campus City"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-white py-3 rounded font-medium hover:bg-secondary transition-colors"
          >
            Create Account
          </button>
          <div className="text-center text-sm text-text/60 mt-4">
            Already have an account? <Link href="/login" className="underline text-primary hover:text-secondary">Sign In</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
