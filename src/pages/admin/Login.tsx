import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo.png";
import { Shield, Mail, Lock, ArrowLeft } from "lucide-react";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const { signIn, resetPassword ,isAdmin} = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
 
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const { error } = await signIn(email, password);
    setIsLoading(false);
  //   if (!isAdmin) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-background">
  //       <div className="text-center space-y-3">
  //         <h1 className="text-2xl font-display font-bold text-destructive">Access Denied</h1>
  //         <p className="text-muted-foreground">You don't have permission to access the admin panel.</p>
  //       </div>
  //     </div>
  //   );
  // }
    if (error) {
      toast({ title: "Login Failed", description: error, variant: "destructive" });
  
    } else {
      navigate("/admin");
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const { error } = await resetPassword(forgotEmail);
    setIsLoading(false);
    if (error) {
      toast({ title: "Error", description: error, variant: "destructive" });
    } else {
      toast({ title: "Email Sent", description: "Check your email for a password reset link." });
      setShowForgot(false);
    }
  };

  return (
    <div className="min-h-screen flex hero-gradient">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-1 flex-col justify-center items-center text-primary-foreground p-12">
        <img src={logo} alt="Nextzen Softech" className="h-16 mb-8 brightness-0 invert" />
        <h1 className="font-display text-4xl font-bold mb-4">Admin Panel</h1>
        <p className="text-primary-foreground/70 text-center max-w-sm text-lg">
          Manage your website, content, leads, and more from one powerful dashboard.
        </p>
        <div className="mt-12 flex gap-6 text-primary-foreground/50 text-sm">
          <div className="flex items-center gap-2"><Shield size={16} /> Secure Login</div>
          <div className="flex items-center gap-2"><Lock size={16} /> Encrypted</div>
        </div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex items-center justify-center bg-background p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-8">
            <img src={logo} alt="Nextzen Softech" className="h-10" />
          </div>

          {!showForgot ? (
            <>
              <div className="mb-8">
                <h2 className="font-display text-2xl font-bold">Welcome back</h2>
                <p className="text-muted-foreground text-sm mt-1">Sign in to your admin account</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@nextzensoftech.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <button
                      type="button"
                      onClick={() => setShowForgot(true)}
                      className="text-xs text-accent hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowForgot(false)}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
              >
                <ArrowLeft size={14} /> Back to login
              </button>

              <div className="mb-8">
                <h2 className="font-display text-2xl font-bold">Reset Password</h2>
                <p className="text-muted-foreground text-sm mt-1">Enter your email to receive a reset link</p>
              </div>

              <form onSubmit={handleForgotPassword} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="forgot-email">Email</Label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="forgot-email"
                      type="email"
                      placeholder="admin@nextzensoftech.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                  {isLoading ? "Sending..." : "Send Reset Link"}
                </Button>
              </form>
            </>
          )}

          <p className="text-center text-xs text-muted-foreground mt-8">
            © 2026 Nextzen Softech. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
