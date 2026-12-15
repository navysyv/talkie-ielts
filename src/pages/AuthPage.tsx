import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import TalkieCat from "@/components/TalkieCat";
import DecorativeBackground from "@/components/DecorativeBackground";
import { toast } from "sonner";
import { playClick } from "@/lib/sounds";
import { Button } from "@/components/ui/button";
import { safeAuthRedirect, rememberAuthRedirect } from "@/lib/authRedirect";

export default function AuthPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = safeAuthRedirect(params.get("redirect"));
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate(redirect, { replace: true });
    });
  }, [navigate, redirect]);

  const google = async () => {
    playClick();
    setBusy(true);
    rememberAuthRedirect(redirect);
    try {
      const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth/callback` });
      if (result.error) throw result.error;
      if (result.redirected) return;
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw new Error("Sign in has not completed. Please try again.");
      navigate(redirect, { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Google sign-in failed");
    } finally { setBusy(false); }
  };

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || cleanEmail.length > 255) { toast.error("Please enter a valid email"); return; }
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Check your email for a reset link");
        setMode("signin");
      } else if (mode === "signup") {
        if (password.length < 8 || password.length > 72) { toast.error("Password must be 8–72 characters"); setBusy(false); return; }
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: `${window.location.origin}${redirect}` },
        });
        if (error) throw error;
        toast.success("Account created — check your email to verify");
      } else {
        if (!password) { toast.error("Enter your password"); setBusy(false); return; }
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        navigate(redirect, { replace: true });
      }
    } catch (err: any) {
      toast.error(err?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <DecorativeBackground />
      <div className="relative z-10 max-w-md mx-auto px-6 py-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft size={16} /> Back to practice
        </Link>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-3 mb-6">
          <TalkieCat state="idle" size={96} />
          <h1 className="text-2xl font-bold font-display text-foreground">Sign in to Talkie IELTS</h1>
          <p className="text-sm text-muted-foreground text-center">Save your progress, streaks and mock results across devices.</p>
        </motion.div>

        <div className="bg-card rounded-3xl p-6 shadow-medium flex flex-col gap-4">
          <Button type="button" variant="outline" onClick={google} disabled={busy} className="w-full gap-2.5 py-6 font-medium google-sign-in">
            {busy ? <Loader2 size={18} className="animate-spin" /> : <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>}
            Continue with Google
          </Button>

          <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-muted-foreground">
            <div className="flex-1 h-px bg-border" /> or email <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={submitEmail} className="flex flex-col gap-3">
            <input
              type="email" required autoComplete="email" placeholder="you@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255}
              className="w-full rounded-2xl bg-background border border-border px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            {mode !== "forgot" && (
              <input
                type="password" required autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder={mode === "signup" ? "Create a password (min. 8 chars)" : "Your password"}
                value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} maxLength={72}
                className="w-full rounded-2xl bg-background border border-border px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            )}
            <button type="submit" disabled={busy}
              className="w-full flex items-center justify-center gap-2 bg-foreground text-background rounded-2xl py-3 text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
              {mode === "signin" && "Sign in"}
              {mode === "signup" && "Create account"}
              {mode === "forgot" && "Send reset link"}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            {mode !== "forgot" ? (
              <button type="button" onClick={() => setMode("forgot")} className="hover:text-foreground underline">
                Forgot password?
              </button>
            ) : (
              <button type="button" onClick={() => setMode("signin")} className="hover:text-foreground underline">
                Back to sign in
              </button>
            )}
            {mode === "signin" && (
              <button type="button" onClick={() => setMode("signup")} className="hover:text-foreground underline">
                Create account
              </button>
            )}
            {mode === "signup" && (
              <button type="button" onClick={() => setMode("signin")} className="hover:text-foreground underline">
                Have an account? Sign in
              </button>
            )}
          </div>

          <p className="text-xs text-muted-foreground text-center px-2">
            By continuing, you agree to use Talkie IELTS for personal practice. We only store your name, email and progress.
          </p>
        </div>

        <button type="button" onClick={() => navigate("/")} className="w-full text-center text-xs text-muted-foreground mt-4 hover:text-foreground">
          Continue as guest
        </button>
      </div>
    </div>
  );
}