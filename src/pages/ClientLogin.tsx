import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo.png";
import { Lock, Mail } from "lucide-react";

const ClientLogin = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({ title: "Login successful!", description: "Redirecting to your dashboard..." });
      window.location.href = "/client-portal";
    }, 1000);
  };

  return (
    <div className="min-h-screen hero-gradient flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/">
            <img src={logo} alt="Nextzen Softech" className="h-12 w-auto mx-auto mb-4 brightness-0 invert" />
          </Link>
          <h1 className="font-display text-2xl font-bold text-primary-foreground">Client Portal</h1>
          <p className="text-primary-foreground/60 text-sm mt-1">Sign in to access your projects and invoices</p>
        </div>

        <div className="bg-card rounded-2xl p-8 border border-border shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input type="email" placeholder="your@email.com" className="pl-9" required />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input type="password" placeholder="••••••••" className="pl-9" required />
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded border-border" />
                <span className="text-muted-foreground">Remember me</span>
              </label>
              <a href="#" className="text-accent hover:underline">Forgot password?</a>
            </div>
            <Button variant="accent" size="lg" type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-primary-foreground/40 mt-6">
          © 2026 Nextzen Softech. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default ClientLogin;
