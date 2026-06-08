import { ShieldCheck, Cpu, Database, KeyRound, Radio, ArrowRight, Server, Landmark, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Cpu className="text-primary" size={24} />,
      title: "Protected Questions",
      description: "Keep exam papers safe and lock them until the exam starts."
    },
    {
      icon: <Database className="text-secondary" size={24} />,
      title: "Safe Data Storage",
      description: "All questions, center details, and logs are saved in a clean database."
    },
    {
      icon: <Radio className="text-tertiary" size={24} />,
      title: "Issue Check",
      description: "Quickly track prints and find any paper leaks in a few clicks."
    }
  ];

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col justify-between font-sans selection:bg-primary/30 selection:text-white">
      {/* Glow Effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-[550px] h-[550px] bg-secondary/10 rounded-full blur-[130px] pointer-events-none"></div>

      {/* Header / Navbar */}
      <header className="max-w-[1400px] mx-auto w-full px-6 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-[0_0_15px_rgba(221,183,255,0.4)]">
            <ShieldCheck className="text-white" size={22} />
          </div>
          <span className="font-display-metrics text-xl tracking-wider text-glow-primary">EXAM SHIELD</span>
        </div>
        <button
          onClick={() => navigate("/admin/dashboard")}
          className="px-5 py-2.5 rounded-lg border border-white/10 bg-surface-container/50 text-xs font-bold uppercase tracking-wider hover:bg-surface-variant transition-colors flex items-center gap-2 cursor-pointer"
        >
          Go to App <ArrowRight size={14} />
        </button>
      </header>

      {/* Main Content */}
      <main className="max-w-[1400px] mx-auto w-full px-6 flex-1 flex flex-col justify-center py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left: Hero Info */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-[10px] font-semibold uppercase tracking-widest backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
              <span>Simple Exam Manager</span>
            </div>
            <h1 className="font-headline-lg text-4xl sm:text-5xl lg:text-[56px] text-on-surface tracking-tight leading-[1.1] font-bold text-glow-primary">
              Manage Exams. <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-[#ffade3] to-tertiary">
                Keep Data Safe.
              </span>
            </h1>
            <p className="text-on-surface-variant text-lg max-w-2xl leading-relaxed">
              Exam Shield is a simple and clean dashboard to manage school and national exams. 
              Track questions, control exam papers printing at different centers, and see history logs.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                onClick={() => navigate("/admin/dashboard")}
                className="px-8 py-4 bg-gradient-to-r from-[#FF4FD8] to-[#7C3AED] hover:opacity-90 text-white font-label-sm text-xs py-3 rounded-lg transition-all uppercase tracking-widest font-bold shadow-[0_0_20px_rgba(221,183,255,0.4)] flex items-center gap-3 cursor-pointer"
              >
                <KeyRound size={16} /> Admin Login
              </button>
              <button
                onClick={() => navigate("/admin/analytics")}
                className="px-8 py-4 bg-surface-container/50 border border-white/10 hover:border-white/20 hover:bg-surface-variant text-on-surface rounded-lg font-label-sm text-xs uppercase tracking-widest transition-colors flex items-center gap-2 cursor-pointer"
              >
                View Analytics
              </button>
            </div>
          </div>

          {/* Right: Hub Access Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            <div 
              onClick={() => navigate("/admin/dashboard")}
              className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-primary/30 hover:bg-surface-container/40 transition-all cursor-pointer group flex items-start gap-4"
            >
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary group-hover:scale-105 transition-transform">
                <Server size={22} />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-base text-on-surface group-hover:text-primary transition-colors">
                  Admin Control Panel
                </h3>
                <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                  For administrators to manage examinations, see question review status, and check printing logs.
                </p>
              </div>
            </div>

            <div 
              onClick={() => navigate("/admin/teachers")}
              className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-secondary/30 hover:bg-surface-container/40 transition-all cursor-pointer group flex items-start gap-4"
            >
              <div className="p-3 rounded-xl bg-secondary/10 border border-secondary/20 text-secondary group-hover:scale-105 transition-transform">
                <Users size={22} />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-base text-on-surface group-hover:text-secondary transition-colors">
                  Teacher Question Panel
                </h3>
                <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                  Easy access for teachers to submit questions and review submitted papers.
                </p>
              </div>
            </div>

            <div 
              onClick={() => navigate("/admin/centers")}
              className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-tertiary/30 hover:bg-surface-container/40 transition-all cursor-pointer group flex items-start gap-4"
            >
              <div className="p-3 rounded-xl bg-tertiary/10 border border-tertiary/20 text-tertiary group-hover:scale-105 transition-transform">
                <Landmark size={22} />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-base text-on-surface group-hover:text-tertiary transition-colors">
                  Exam Center Panel
                </h3>
                <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                  For exam centers to check local printing status and confirm room setup.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 border-t border-white/5 pt-12">
          {features.map((f, i) => (
            <div key={i} className="text-left space-y-3 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <div className="mb-2">{f.icon}</div>
              <h4 className="font-bold text-base text-on-surface">{f.title}</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-[1400px] mx-auto w-full px-6 py-6 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 z-10 text-xs text-on-surface-variant">
        <span>© 2026 National Exam Shield Platform. All Rights Reserved.</span>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition-colors">Help Center</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Use</a>
        </div>
      </footer>
    </div>
  );
};
export default LandingPage;
