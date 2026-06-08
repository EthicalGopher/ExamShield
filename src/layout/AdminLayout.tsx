import { Menu, Search, Bell, Shield, AlertTriangle, LogOut, LayoutDashboard, FileText, GraduationCap, Building2, Truck, ShieldAlert, History, BarChart3, Settings, Sun, Moon } from "lucide-react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const TopNavBar = ({ theme, toggleTheme }: { theme: string; toggleTheme: () => void }) => (
  <header className="sticky top-0 z-50 flex justify-between items-center px-8 py-4 w-full bg-surface/80 backdrop-blur-xl border-b border-white/5 shadow-2xl">
    <button className="md:hidden text-on-surface-variant hover:text-primary mr-4">
      <Menu size={18} />
    </button>
    <div className="flex-1 max-w-md relative hidden sm:block">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" size={18} />
      <input
        className="w-full bg-surface-dim border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-on-surface-variant/40 shadow-inner"
        placeholder="Search operational data..."
        type="text"
      />
    </div>
    <div className="flex items-center space-x-6 ml-auto">
      <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-tertiary/10 border border-tertiary/20">
        <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse shadow-[0_0_8px_theme('colors.tertiary')]"></span>
        <span className="font-label-sm text-xs text-tertiary uppercase tracking-wider">
          National Network Operational
        </span>
      </div>
      <div className="flex items-center space-x-2 text-on-surface-variant">
        <button
          onClick={toggleTheme}
          className="p-2 hover:text-primary hover:bg-white/5 rounded-full transition-colors cursor-pointer"
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="p-2 hover:text-primary hover:bg-white/5 rounded-full transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error box-glow"></span>
        </button>
        <button className="p-2 hover:text-primary hover:bg-white/5 rounded-full transition-colors">
          <Shield size={18} />
        </button>
      </div>
      <div className="w-9 h-9 rounded-full bg-surface-bright border border-white/10 overflow-hidden cursor-pointer hover:border-primary transition-colors">
        <img
          alt="Profile"
          className="w-full h-full object-cover"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCbEHJfbAm6QPWWVeb71IBKwAAQ9Xb7StdaTw4oz7LCZC8pb4ZmDu2y8RTbt6goQOwOA4C_3xVgf_S5CGFDLVVmus3XBOOb2cszxdYU8M8Z9H2qlCiRbAl4pQ4_MV9W4whgzeVLjwbYEx0BECOyKc6M8mcxqHf34FG20iBzNAhYFlf3OxDHTV-5i87C-nvppUDajCx7pqSYSlTwv2mg6JpFWRJ9862ddOt7B0PNPbP7Z9nBmFUZL8_kh6DU70XJxFbXwkqT_78h6j0"
        />
      </div>
    </div>
  </header>
);

const NAV_ITEMS = [
  { id: "Dashboard", icon: <LayoutDashboard size={18} />, label: "Dashboard", path: "/admin/dashboard" },
  { id: "Examinations", icon: <FileText size={18} />, label: "Examinations", path: "/admin/examinations" },
  { id: "Teacher Management", icon: <GraduationCap size={18} />, label: "Teacher Management", path: "/admin/teachers" },
  {
    id: "Examination Centers",
    icon: <Building2 size={18} />,
    label: "Examination Centers",
    path: "/admin/centers",
  },
  {
    id: "Distribution Control",
    icon: <Truck size={18} />,
    label: "Distribution Control",
    path: "/admin/distribution",
  },
  { id: "Leak Investigation", icon: <ShieldAlert size={18} />, label: "Leak Investigation", path: "/admin/leaks" },
  {
    id: "Audit Intelligence Center",
    icon: <History size={18} />,
    label: "Audit Intelligence Center",
    path: "/admin/audit",
  },
  { id: "Analytics", icon: <BarChart3 size={18} />, label: "Analytics", path: "/admin/analytics" },
  { id: "System Settings", icon: <Settings size={18} />, label: "System Settings", path: "/admin/settings" },
];

const SideNavBar = () => {
  const navigate = useNavigate();
  const handleSignOut = () => {
    sessionStorage.removeItem("examshield_auth");
    sessionStorage.removeItem("examshield_user");
    navigate("/");
  };

  return (
    <nav className="hidden md:flex flex-col h-[calc(100vh-2rem)] py-8 px-5 fixed left-4 top-4 bottom-4 w-80 rounded-xl bg-surface-container-high/60 backdrop-blur-2xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)] z-[60]">
      <div className="mb-8 px-4 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#FF4FD8] to-[#7C3AED] flex items-center justify-center neon-glow">
          <Shield className="text-white" size={18} />
        </div>
        <div>
          <h1 className="font-headline-md text-lg font-black tracking-tighter text-primary">
            ExamShield
          </h1>
          <p className="font-label-sm text-xs text-on-surface-variant mt-1 uppercase tracking-widest">
            National Security Grade
          </p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-hide space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) =>
              `w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-300 ${
                isActive
                  ? "bg-primary/10 text-primary border-r-4 border-primary rounded-r-none"
                  : "text-on-surface-variant hover:bg-white/5 hover:text-primary"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`transition-colors duration-300 ${isActive ? "text-primary" : "text-on-surface-variant"}`}>
                  {item.icon}
                </span>
                 <span className="font-label-sm text-sm uppercase text-left tracking-wider font-semibold">
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-white/5 space-y-1">
        <button className="w-full flex items-center justify-start space-x-3 px-4 py-3 text-error bg-error/10 border border-error/20 hover:bg-error/20 rounded-lg transition-colors duration-300 mb-2">
          <AlertTriangle size={18} />
          <span className="font-label-sm text-sm uppercase tracking-wider font-semibold">
            Emergency Lockdown
          </span>
        </button>
        <button 
          onClick={handleSignOut}
          className="w-full flex items-center justify-start space-x-3 px-4 py-3 text-on-surface-variant hover:bg-white/5 hover:text-primary rounded-lg transition-colors duration-300 cursor-pointer"
        >
          <LogOut size={18} />
          <span className="font-label-sm text-sm uppercase tracking-wider font-semibold">Sign Out</span>
        </button>
      </div>
    </nav>
  );
};

export default function AdminLayout() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("examshield_theme") || "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("examshield_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex font-sans">
      <SideNavBar />
      <div className="flex-1 md:ml-[360px] flex flex-col h-screen overflow-hidden">
        <TopNavBar theme={theme} toggleTheme={toggleTheme} />
        <main className="flex-1 overflow-y-auto px-6 md:px-8 py-6 scrollbar-hide relative bg-background">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none z-0">
            <Shield size={18} />
          </div>
          <div className="relative z-10 h-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
