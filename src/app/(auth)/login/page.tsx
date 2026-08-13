"use client";

import React, { useState, Suspense } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { AlertCircle, Loader2, Lock, Mail, Shield } from "lucide-react";
import { useSearchParams } from "next/navigation";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const fromRoute = searchParams.get("from") || "";
  const isAdminLogin = fromRoute.startsWith("/dashboard") || fromRoute.startsWith("/superadmin");
  const isSuperAdminLogin = fromRoute.startsWith("/superadmin");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const loginPanel = isSuperAdminLogin ? "superadmin" : (isAdminLogin ? "admin" : "customer");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, loginPanel }),
      });

      if (res.ok) {
        const data = await res.json();
        login(data.user, fromRoute || undefined);
      } else {
        const data = await res.json();
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          {isAdminLogin ? (
            <>
              <div className="flex items-center justify-center mb-4">
                <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2 leading-tight">
                {isSuperAdminLogin ? "Super Admin" : "Admin"}{" "}
                <span className="text-primary">Access</span>
              </h1>
              <p className="text-sm sm:text-base text-gray-400">Sign in to the management portal</p>
            </>
          ) : (
            <>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2 leading-tight">
                School Cafeteria <br />
                <span className="text-primary">Pre-Order</span>
              </h1>
              <p className="text-sm sm:text-base text-gray-400">Enter your details to continue</p>
            </>
          )}
        </div>

        <Card className="border-white/5 bg-black/40 backdrop-blur-xl shadow-2xl">
          <CardContent className="pt-8 p-5 sm:p-8">
            <motion.form
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleLogin}
              className="space-y-6"
            >
              <div className="space-y-4">
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                  <Input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-12"
                    required
                  />
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                  <Input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-500 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full h-14 text-lg font-bold" disabled={loading}>
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Sign In"}
              </Button>
            </motion.form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
