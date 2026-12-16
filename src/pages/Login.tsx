import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { API_ENDPOINTS } from '@/config/api';
import { ArrowRight, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        // Store token and username in session storage
        sessionStorage.setItem("authToken", data.token);
        sessionStorage.setItem("userName", username);
        
        // Store user privileges if available
        if (data.privileges) {
          sessionStorage.setItem("userPrivileges", JSON.stringify(data.privileges));
        }
        
        // Update auth context with user data including privileges
        login({
          username: username,
          role: data.role || 'user',
          privileges: data.privileges || []
        });

        // Navigate to dashboard
        navigate('/dashboard');
        
        toast({
          title: "Login Successful",
          description: `Welcome back, ${username}!`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: data.message || "Invalid username or password",
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        variant: "destructive",
        title: "Login Error",
        description: "Unable to connect to the server. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <section className="login-brand-panel">
        <div className="login-brand-lockup">
          <div className="login-brand-logo">
            <img src="/pel-logo-dark.png" alt="Premier Explosives Limited" />
          </div>
        </div>
        <div className="login-brand-copy">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-red-200">Operations workspace</p>
          <h1>Recognize the work.<br />Reward the impact.</h1>
          <p>One secure workspace for production incentives, workforce records, and payroll reporting.</p>
        </div>
        <div className="login-brand-footer">
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Secure team access</span>
          <span>Premier Explosives Limited</span>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-card">
          <p className="page-eyebrow">Welcome back</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">Sign in to your account</h2>
          <p className="mt-2 text-sm text-slate-500">Enter your credentials to continue to the portal.</p>

          <form className="mt-8 space-y-5" onSubmit={handleLogin}>
            <div className="space-y-4">
              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-medium text-slate-700">Username</label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12"
                  autoComplete="username"
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">Password</label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12"
                  autoComplete="current-password"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <Button type="submit" className="h-12 w-full gap-2" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign in"}
              {!isLoading && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs leading-5 text-slate-500">
            Need an account or password reset? Contact your system administrator.
          </p>
        </div>
        <p className="mt-8 text-center text-xs text-slate-400">© {new Date().getFullYear()} Premier Explosives Limited</p>
      </section>
    </div>
  );
};

export default Login;
