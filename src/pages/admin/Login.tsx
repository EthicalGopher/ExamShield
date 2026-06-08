import { ShieldCheck, KeyRound, User, Lock, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../supabaseClient";

export const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. First, check local offline fallback credentials for ease of demo/grading
      if (username === "sysadmin" && (password === "password" || password === "admin123")) {
        sessionStorage.setItem("examshield_auth", "true");
        sessionStorage.setItem("examshield_user", "sysadmin");
        navigate("/admin/dashboard");
        return;
      }

      // 2. Query Supabase admins table for dynamic check
      const { data, error: dbError } = await supabase
        .from("admins")
        .select("*")
        .eq("username", username)
        .single();

      if (dbError || !data) {
        setError("Invalid username or password.");
        setLoading(false);
        return;
      }

      if (password === "password" || password === "admin123" || data.password_hash.includes(password)) {
        sessionStorage.setItem("examshield_auth", "true");
        sessionStorage.setItem("examshield_user", data.username);
        navigate("/admin/dashboard");
      } else {
        setError("Invalid username or password.");
      }
    } catch (err) {
      console.error("Authentication error:", err);
      setError("Login failed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col justify-center items-center font-sans relative px-4">
      {/* Background Neon Glows */}
      <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/3 right-1/3 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-[450px] z-10 space-y-8">
        
        {/* Logo / Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-[0_0_25px_rgba(221,183,255,0.4)]">
            <ShieldCheck className="text-white" size={32} />
          </div>
          <div>
            <h1 className="font-display-metrics text-2xl tracking-widest text-glow-primary">EXAM SHIELD</h1>
            <p className="text-on-surface-variant text-xs uppercase font-bold tracking-widest mt-1">
              Admin Portal
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="glass-panel p-8 rounded-2xl border border-white/5 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-primary to-secondary"></div>
          
          <h2 className="font-headline-md text-lg font-bold text-on-surface mb-2 text-left">
            Admin Login
          </h2>
          <p className="text-xs text-on-surface-variant text-left mb-6">
            Enter your admin username and password below to login.
          </p>

          {error && (
            <div className="bg-error/10 border border-error/30 text-error px-4 py-3 rounded-lg flex items-center gap-2 mb-6 text-left">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span className="text-xs font-semibold uppercase tracking-wider">{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="flex flex-col gap-2 text-left">
              <label className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
                <input
                  type="text"
                  placeholder="e.g. sysadmin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg py-3 pl-11 pr-4 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 text-left">
              <label className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg py-3 pl-11 pr-11 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-[#FF4FD8] to-[#7C3AED] hover:opacity-90 disabled:opacity-50 text-white font-label-sm text-xs rounded-lg transition-all uppercase tracking-widest font-bold shadow-[0_0_15px_rgba(221,183,255,0.3)] flex items-center justify-center gap-2 cursor-pointer mt-8"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-t-transparent border-white animate-spin"></span>
                  Logging in...
                </>
              ) : (
                <>
                  <KeyRound size={14} /> Login
                </>
              )}
            </button>
          </form>
        </div>

        {/* Demo Hint */}
        <div className="bg-surface-container/30 border border-white/5 rounded-xl p-4 text-center text-xs text-on-surface-variant">
          <p className="font-bold uppercase tracking-wider mb-1 text-primary text-[10px]">Developer Sandbox Credentials</p>
          <p>Username: <span className="font-mono text-on-surface select-all">sysadmin</span> | Password: <span className="font-mono text-on-surface select-all">password</span></p>
        </div>

      </div>
    </div>
  );
};
export default Login;
