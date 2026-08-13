"use client";

import React, { useState, Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import {
  AlertCircle,
  Loader2,
  Mail,
  Shield,
  ShieldCheck,
  UtensilsCrossed,
  Lock,
  User,
  GraduationCap,
  Hash
} from "lucide-react";

type PanelType = "customer" | "admin" | "superadmin";

interface PanelConfig {
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle: string;
  showNameField: boolean;
  showFacultyField: boolean;
  redirectTo: string;
}

const panelConfig: Record<PanelType, PanelConfig> = {
  customer: {
    icon: <UtensilsCrossed className="w-8 h-8 text-primary" />,
    title: (
      <>
        School Cafeteria <br />
        <span className="text-primary">Pre-Order</span>
      </>
    ),
    subtitle: "Enter your details to continue",
    showNameField: true,
    showFacultyField: true,
    redirectTo: "/customer",
  },
  admin: {
    icon: <Shield className="w-8 h-8 text-primary" />,
    title: (
      <>
        Admin <span className="text-primary">Access</span>
      </>
    ),
    subtitle: "Sign in to the management portal",
    showNameField: false,
    showFacultyField: false,
    redirectTo: "/dashboard",
  },
  superadmin: {
    icon: <ShieldCheck className="w-8 h-8 text-primary" />,
    title: (
      <>
        Super Admin <span className="text-primary">Access</span>
      </>
    ),
    subtitle: "Root access — authorised personnel only",
    showNameField: false,
    showFacultyField: false,
    redirectTo: "/superadmin",
  },
};

function LoginForm({ panel }: { panel: PanelType }) {
  const config = panelConfig[panel];
  const { user, loading: authLoading, login } = useAuth();
  const router = useRouter();

  const searchParams = useSearchParams();
  const urlAdminId = searchParams.get("adminId") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [faculty, setFaculty] = useState("");
  const [canteenCode, setCanteenCode] = useState("");
  const [step, setStep] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect if already logged in with the correct role
  React.useEffect(() => {
    if (!authLoading && user && user.role === panel) {
      router.replace(config.redirectTo);
    }
  }, [user, authLoading, panel, config.redirectTo, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, loginPanel: panel }),
      });
      if (res.ok) {
        const data = await res.json();
        login(data.user, config.redirectTo);
      } else {
        const data = await res.json();
        setError(data.error || "Login failed");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register-customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name, 
          email, 
          password,
          faculty, 
          canteenCode: urlAdminId ? undefined : canteenCode,
          adminId: urlAdminId || undefined
        }),
      });

      if (res.ok) {
        const data = await res.json();
        login(data.user, config.redirectTo);
      } else {
        const data = await res.json();
        setError(data.error || "Registration failed");
      }
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#0a0a0a]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20">
              {config.icon}
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2 leading-tight">
            {config.title}
          </h1>
          <p className="text-sm sm:text-base text-gray-400">{config.subtitle}</p>
        </div>

        <Card className="border-white/5 bg-black/40 backdrop-blur-xl shadow-2xl">
          <CardContent className="pt-8 p-5 sm:p-8">
            <AnimatePresence mode="wait">
              {step === "login" ? (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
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

                  {panel === "customer" && (
                    <button
                      type="button"
                      onClick={() => {
                        setStep("register");
                        setError("");
                      }}
                      className="w-full text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      Don't have an account? Register
                    </button>
                  )}
                </motion.form>
              ) : (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleRegister}
                  className="space-y-6"
                >
                  <div className="space-y-4">
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                      <Input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="pl-12"
                        required
                      />
                    </div>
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
                        placeholder="Password (min 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-12"
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="relative group">
                      <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                      <Input
                        type="text"
                        placeholder="Faculty/Department"
                        value={faculty}
                        onChange={(e) => setFaculty(e.target.value)}
                        className="pl-12"
                        required
                      />
                    </div>
                    {!urlAdminId && (
                      <div className="relative group">
                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                        <Input
                          type="text"
                          placeholder="Canteen Code"
                          value={canteenCode}
                          onChange={(e) => setCanteenCode(e.target.value.toUpperCase())}
                          className="pl-12"
                          required
                        />
                      </div>
                    )}
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 text-red-500 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                      <AlertCircle className="w-4 h-4" />
                      {error}
                    </div>
                  )}

                  <Button type="submit" className="w-full h-14 text-lg font-bold" disabled={loading}>
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Register"}
                  </Button>

                  <button
                    type="button"
                    onClick={() => {
                      setStep("login");
                      setError("");
                    }}
                    className="w-full text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    Already have an account? Sign In
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default function PanelLoginPage({ panel }: { panel: PanelType }) {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
      <LoginForm panel={panel} />
    </Suspense>
  );
}
