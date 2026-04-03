"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { Lock, Mail, Loader2, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      toast.success("Welcome back, Commander.");
      router.push("/admin");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 selection:bg-primary/30">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full animate-pulse delay-700" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        <div className="flex flex-col items-center mb-12">
           <div className="w-16 h-16 bg-gradient-to-br from-primary to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20 mb-6 group">
              <ShieldCheck className="w-8 h-8 text-white group-hover:scale-110 transition-transform duration-500" />
           </div>
           <h1 className="text-4xl font-black tracking-tighter text-white">Security Gate</h1>
           <p className="text-muted-foreground mt-2 font-medium tracking-tight">Authorized access only</p>
        </div>

        <Card className="border-border/50 bg-[#0A0A0A]/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border-2">
          <CardHeader className="space-y-1 pt-10 px-10">
            <CardTitle className="text-2xl font-black tracking-tight underline decoration-primary decoration-4 underline-offset-8">Admin Login</CardTitle>
            <CardDescription className="text-muted-foreground/60 font-medium">Verify your identity to manage the portfolio terminal.</CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-6 px-10 pb-2">
              <div className="space-y-2">
                <div className="relative group">
                  <Mail className="absolute left-4 top-4 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                  <Input
                    type="email"
                    placeholder="admin@terminal.io"
                    className="pl-12 h-14 bg-muted/20 border-border/50 rounded-xl focus-visible:ring-primary focus-visible:border-primary transition-all font-medium"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="relative group">
                  <Lock className="absolute left-4 top-4 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    className="pl-12 h-14 bg-muted/20 border-border/50 rounded-xl focus-visible:ring-primary focus-visible:border-primary transition-all font-medium"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="px-10 pb-10 pt-6">
              <Button 
                type="submit" 
                className="w-full h-14 rounded-xl font-black text-base shadow-xl shadow-primary/20 transition-all hover:translate-y-[-2px] active:translate-y-[0]" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Bypassing Encryption...
                  </>
                ) : (
                  "Identify & Proceed"
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>
        
        <p className="text-center text-xs text-muted-foreground/40 mt-8 font-black uppercase tracking-[0.3em]">
          Restricted Access Console v1.0
        </p>
      </motion.div>
    </div>
  );
}
