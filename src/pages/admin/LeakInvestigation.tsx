import { TrendingUp, Building, AlertTriangle, FileUp, ScanText, FolderOpen, Play, Cpu, Focus, Hash, Printer, Fingerprint, CheckCircle2, Droplet, Route, FileSearch, Flag, Eye, PieChart, FileEdit, FileText } from "lucide-react";
import { useState, useEffect } from "react";
import { dbService } from "../../services/dbService";

export const LeakInvestigation = () => {
  const [investigationData, setInvestigationData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Ingestion & File State
  const [evidenceFile, setEvidenceFile] = useState<string | null>(null);
  const [analysisStatus, setAnalysisStatus] = useState<"idle" | "uploading" | "analyzing" | "completed">("idle");
  const [analysisProgress, setAnalysisProgress] = useState(0);
  
  // Investigation Case Notes State
  const [notes, setNotes] = useState("");
  const [notesSaved, setNotesSaved] = useState(false);

  // System Escalation / Threat State
  const [threatLevel, setThreatLevel] = useState<"CRITICAL" | "NATIONAL ALARM">("CRITICAL");
  const [suspectConfidence, setSuspectConfidence] = useState(98);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvestigation = async () => {
      setLoading(true);
      try {
        const data = await dbService.getLeakInvestigations();
        setInvestigationData(data);
        if (data.threat_level) {
          setThreatLevel(data.threat_level);
        }
        if (data.confidence_score) {
          setSuspectConfidence(data.confidence_score);
        }
      } catch (err) {
        console.error("Failed to fetch investigation details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInvestigation();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUploadFile = () => {
    setAnalysisStatus("uploading");
    setAnalysisProgress(0);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setEvidenceFile("intercepted_paper_leak_08.pdf");
          setAnalysisStatus("idle");
          triggerToast("Evidence file successfully uploaded.");
          return 100;
        }
        return prev + 25;
      });
    }, 300);
  };

  const handleStartAnalysis = () => {
    if (!evidenceFile) {
      triggerToast("Please upload an evidence file first.");
      return;
    }
    setAnalysisStatus("analyzing");
    setAnalysisProgress(0);

    // Simulate analysis stages
    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setAnalysisStatus("completed");
          setSuspectConfidence(99);
          triggerToast("Forensic analysis complete. Primary source located.");
          return 100;
        }
        return prev + 10;
      });
    }, 400);
  };

  const handleSaveNotes = () => {
    setNotesSaved(true);
    triggerToast("Investigator notes saved.");
    setTimeout(() => setNotesSaved(false), 2000);
  };

  const handleEscalate = () => {
    setThreatLevel("NATIONAL ALARM");
    triggerToast("CASE ESCALATED: Threat level raised to National Alarm!");
  };

  if (loading) {
    return (
      <div className="max-w-[1600px] mx-auto pt-24 pb-24 text-center text-on-surface-variant font-mono">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-primary border-r-2 mr-2"></div>
        <p className="mt-4 text-xs uppercase tracking-widest text-primary">Loading Leak Investigations...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto pb-24 pt-4">
      {toastMessage && (
        <div className="fixed top-20 right-6 bg-surface-bright border border-primary/50 text-on-surface px-4 py-3 rounded-lg shadow-2xl z-50 flex items-center gap-2 animate-bounce">
          <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping"></span>
          <span className="text-xs uppercase font-bold tracking-wider">{toastMessage}</span>
        </div>
      )}

      {/* Header Section */}
      <header className="mb-12">
        <h1 className="font-headline-lg lg:text-4xl text-on-surface mb-2 tracking-tight">
          Leak Investigation Center
        </h1>
        <p className="font-body-lg text-lg text-on-surface-variant max-w-3xl">
          Analyze leaked examination content, identify sources, track distribution
          history and assess security impact.
        </p>
      </header>

      {/* Hero HUD: Intelligence Metrics */}
      <section className="glass-panel rounded-xl p-6 mb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-20"></div>
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-error/20 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
          <div className="md:border-r border-white/5 md:pr-6">
            <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider mb-2">
              Active Investigations
            </p>
            <div className="flex items-end gap-3">
              <span className="font-display-metrics text-4xl text-primary">{investigationData?.active || 12}</span>
              <div className="w-full max-w-[80px] h-8 mb-1 flex items-end gap-1">
                <div className="w-1/4 bg-primary/40 h-1/3 rounded-t-sm"></div>
                <div className="w-1/4 bg-primary/60 h-2/3 rounded-t-sm"></div>
                <div className="w-1/4 bg-primary/80 h-1/2 rounded-t-sm"></div>
                <div className="w-1/4 bg-primary h-full rounded-t-sm"></div>
              </div>
            </div>
          </div>
          <div className="md:border-r border-white/5 md:px-6">
            <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider mb-2">
              Leaks Detected Today
            </p>
            <div className="flex items-end gap-3">
              <span className="font-display-metrics text-4xl text-tertiary">
                {String(investigationData?.detected_today || 3).padStart(2, '0')}
              </span>
              <TrendingUp className="text-tertiary mb-1" size={18} />
            </div>
          </div>
          <div className="md:border-r border-white/5 md:px-6">
            <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider mb-2">
              Centers Under Review
            </p>
            <div className="flex items-end gap-3">
              <span className="font-display-metrics text-4xl text-on-surface">{investigationData?.under_review || 47}</span>
              <Building className="text-on-surface-variant mb-1" size={18} />
            </div>
          </div>
          <div className="md:pl-6 flex flex-col justify-center">
            <p className="font-label-sm text-[10px] text-error uppercase tracking-wider mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-error animate-pulse shadow-[0_0_8px_theme('colors.error')]"></span>
              Threat Level
            </p>
            <div className={`inline-flex items-center gap-2 border px-4 py-2 rounded-full w-max transition-colors duration-500 ${
              threatLevel === "CRITICAL" ? "bg-error/10 border-error/30 text-error" : "bg-red-600/20 border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.4)]"
            }`}>
              <AlertTriangle className="text-error" size={18} />
              <span className="font-label-sm text-xs tracking-widest uppercase font-bold">
                {threatLevel}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Forensics Grid Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-12">
        {/* Left Column: Ingestion & Analysis (7 cols) */}
        <div className="xl:col-span-7 flex flex-col gap-6">
          {/* 1. Leak Evidence Ingestion */}
          <section className="glass-panel p-[1px] rounded-xl bg-gradient-to-b from-white/10 to-transparent">
            <div className="bg-surface-container/90 rounded-[10px] p-6 h-full border border-white/5">
              <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
                <h2 className="font-headline-md text-lg font-bold text-on-surface flex items-center gap-2">
                  <FileUp className="text-primary" size={18} />
                  Leak Evidence Ingestion
                </h2>
              </div>
              
              {analysisStatus === "uploading" ? (
                <div className="border-2 border-dashed border-primary/50 rounded-lg bg-surface-container-highest/30 p-8 flex flex-col items-center justify-center text-center h-48">
                  <span className="w-8 h-8 rounded-full border-2 border-t-primary border-white/10 animate-spin mb-3"></span>
                  <p className="text-sm text-on-surface">Uploading intercepted packets... {analysisProgress}%</p>
                </div>
              ) : (
                <div className="border-2 border-dashed border-outline-variant/50 hover:border-primary/50 transition-colors rounded-lg bg-surface-container-highest/30 p-8 flex flex-col items-center justify-center text-center group h-48 relative overflow-hidden">
                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <ScanText className="text-on-surface-variant mb-3 group-hover:text-primary transition-colors" size={24} />
                  
                  {evidenceFile ? (
                    <div>
                      <p className="font-body-md text-base text-primary font-bold mb-1">
                        {evidenceFile}
                      </p>
                      <p className="font-label-sm text-[10px] uppercase tracking-wider text-on-surface-variant mb-4">
                        Ready for OCR and forensic watermarking scan
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-body-md text-base text-on-surface mb-1">
                        Drag and drop intercepted files here
                      </p>
                      <p className="font-label-sm text-[10px] uppercase tracking-wider text-on-surface-variant mb-4">
                        Supports PDF, JPG, PNG, TIFF (Max 50MB)
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 relative z-10 w-full sm:w-auto flex-col sm:flex-row justify-center">
                    <button
                      onClick={handleUploadFile}
                      className="bg-surface-container hover:bg-surface-variant text-on-surface font-label-sm text-xs uppercase tracking-wider px-4 py-2.5 rounded-md border border-white/10 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FolderOpen size={14} />
                      {evidenceFile ? "Replace File" : "Upload Evidence"}
                    </button>
                    <button
                      onClick={handleStartAnalysis}
                      disabled={analysisStatus === "analyzing"}
                      className="bg-gradient-to-r from-primary/80 to-secondary/80 hover:from-primary hover:to-secondary text-white font-label-sm text-xs uppercase tracking-wider px-4 py-2.5 rounded-md transition-all shadow-[0_0_15px_rgba(221,183,255,0.3)] flex items-center justify-center gap-2 font-bold cursor-pointer disabled:opacity-55"
                    >
                      <Play size={14} />
                      Start Analysis
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 2. Forensic Analysis Engine */}
          <section className="glass-panel p-[1px] rounded-xl bg-gradient-to-b from-white/10 to-transparent flex-1">
            <div className="bg-surface-container/90 rounded-[10px] p-6 h-full border border-white/5 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 border-b border-white/5 pb-4">
                <h2 className="font-headline-md text-lg font-bold text-on-surface flex items-center gap-2">
                  <Cpu className="text-tertiary" size={18} />
                  Forensic Analysis Engine
                </h2>
                <span className={`border px-2 py-1 rounded text-[10px] uppercase tracking-wider font-mono flex items-center gap-1 w-max ${
                  analysisStatus === "analyzing" ? "bg-primary/20 text-primary border-primary/30" : "bg-white/5 text-on-surface-variant border-white/10"
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${analysisStatus === "analyzing" ? "bg-primary animate-pulse" : "bg-white/20"}`}></span>
                  {analysisStatus === "analyzing" ? `ANALYZING... ${analysisProgress}%` : analysisStatus === "completed" ? "ANALYSIS COMPLETED" : "ENGINE STANDBY"}
                </span>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative">
                {/* Visual Simulation Area */}
                <div className="bg-surface-container-highest/20 rounded-lg border border-white/5 p-4 relative h-64 flex items-center justify-center group overflow-hidden">
                  {analysisStatus === "analyzing" && (
                    <div
                      className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-80 z-20"
                      style={{ animation: "scan-line 1.5s linear infinite" }}
                    ></div>
                  )}
                  
                  {/* Abstract document representation */}
                  <div className={`w-3/4 h-[90%] bg-surface-container border border-outline-variant/30 rounded shadow-lg p-3 relative transition-all ${
                    analysisStatus === "analyzing" ? "animate-pulse" : ""
                  }`}>
                    <div className="w-full h-2 bg-on-surface-variant/20 rounded mb-4"></div>
                    <div className="w-3/4 h-2 bg-on-surface-variant/20 rounded mb-8"></div>
                    
                    {/* Highlighted OCR Area */}
                    <div className={`border p-2 rounded mb-4 relative cursor-pointer transition-colors ${
                      analysisStatus === "completed" ? "border-error bg-error/10" : "border-secondary/35 bg-secondary/5"
                    }`}>
                      <div className={`absolute -right-1 -top-1 w-2 h-2 rounded-full ${
                        analysisStatus === "completed" ? "bg-error shadow-[0_0_8px_#ffb4ab]" : "bg-secondary shadow-[0_0_8px_#ffade3]"
                      }`}></div>
                      <div className="w-full h-1.5 bg-on-surface-variant/30 rounded mb-2"></div>
                      <div className="w-5/6 h-1.5 bg-on-surface-variant/30 rounded"></div>
                      <div className="absolute -right-6 top-1/2 w-6 h-px bg-secondary/50"></div>
                    </div>
                    
                    <div className="w-full h-1.5 bg-on-surface-variant/20 rounded mb-2"></div>
                    <div className="w-full h-1.5 bg-on-surface-variant/20 rounded mb-2"></div>
                    <div className="w-4/5 h-1.5 bg-on-surface-variant/20 rounded"></div>
                  </div>

                  {/* Floating OCR Nodes */}
                  <div className="absolute right-4 top-12 bg-surface-container border border-white/10 rounded p-2 text-[10px] font-mono text-secondary shadow-lg backdrop-blur-sm z-30 flex flex-col gap-1">
                    <span className="flex items-center gap-1 text-on-surface-variant">
                      <Focus size={14} /> Extracted:
                    </span>
                    <span>"Calculate the derivative..."</span>
                    {analysisStatus === "completed" && (
                      <span className="text-error mt-1 border-t border-white/10 pt-1 font-bold">
                        Match: Q-4921
                      </span>
                    )}
                  </div>
                </div>

                {/* Analysis Results Data */}
                <div className="flex flex-col gap-4">
                  <div className="bg-surface-container-highest/20 rounded-lg p-4 border border-white/5">
                    <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">
                      Detected Subject
                    </p>
                    <h3 className="font-headline-md text-[16px] font-bold text-on-surface mb-2">
                      {analysisStatus === "completed" ? "Advanced Mathematics - Paper II" : "Pending Scanning..."}
                    </h3>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-surface-container h-1.5 rounded-full overflow-hidden flex">
                        <div
                          className="bg-tertiary h-full rounded-full transition-all duration-1000"
                          style={{ width: analysisStatus === "completed" ? "98.4%" : "0%" }}
                        ></div>
                      </div>
                      <span className="font-label-sm text-[10px] text-tertiary">
                        {analysisStatus === "completed" ? "98.4%" : "0%"}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 bg-surface-container-highest/20 rounded-lg p-4 border border-white/5 overflow-y-auto">
                    <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider mb-3">
                      Extracted Question ID Mapping
                    </p>
                    <ul className="flex flex-col gap-2">
                      <li className={`flex items-center justify-between p-2 rounded bg-surface-container/50 border border-white/5 transition-opacity ${
                        analysisStatus === "completed" ? "opacity-100" : "opacity-40"
                      }`}>
                        <div className="flex items-center gap-2">
                          <Hash className="text-secondary" size={14} />
                          <span className="font-mono text-xs text-on-surface">Q-4921</span>
                        </div>
                        <span className="bg-secondary/10 text-secondary text-[9px] px-2 py-0.5 rounded uppercase tracking-wider font-bold border border-secondary/20">
                          VERIFIED
                        </span>
                      </li>
                      <li className={`flex items-center justify-between p-2 rounded bg-surface-container/50 border border-white/5 transition-opacity ${
                        analysisStatus === "completed" ? "opacity-100" : "opacity-40"
                      }`}>
                        <div className="flex items-center gap-2">
                          <Hash className="text-secondary" size={14} />
                          <span className="font-mono text-xs text-on-surface">Q-4925</span>
                        </div>
                        <span className="bg-secondary/10 text-secondary text-[9px] px-2 py-0.5 rounded uppercase tracking-wider font-bold border border-secondary/20">
                          VERIFIED
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Attribution & Trace (5 cols) */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          {/* 3. Source Attribution */}
          <section className="glass-panel rounded-xl p-6 relative overflow-hidden border border-error/30">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-error to-tertiary"></div>
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="font-label-sm text-[10px] text-error uppercase tracking-wider mb-1">
                  Primary Suspect Source
                </p>
                <h2 className="font-headline-md text-xl font-bold text-on-surface">
                  {investigationData?.primary_suspect || "Center #4092-B"}
                </h2>
                <p className="font-body-md text-sm text-on-surface-variant">
                  {investigationData?.suspect_details || "Northern District, Region 4"}
                </p>
              </div>
              <div className="w-16 h-16 rounded-full border-4 border-error/20 flex items-center justify-center relative">
                <svg
                  className="absolute inset-0 w-full h-full transform -rotate-90"
                  viewBox="0 0 36 36"
                >
                  <path
                    className="text-error"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray={`${suspectConfidence}, 100`}
                    strokeWidth="3"
                  ></path>
                </svg>
                <span className="font-headline-md text-sm font-bold text-on-surface">
                  {suspectConfidence}%
                </span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container/50 border border-white/5">
                <div className="flex items-center gap-3">
                  <Printer className="text-on-surface-variant" size={18} />
                  <span className="font-body-md text-sm text-on-surface">
                    Print Timestamp Match
                  </span>
                </div>
                <span className="font-mono text-xs text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                  08:42:15 AM
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container/50 border border-white/5">
                <div className="flex items-center gap-3">
                  <Fingerprint className="text-on-surface-variant" size={18} />
                  <span className="font-body-md text-sm text-on-surface">
                    Printer Micro-dots Match
                  </span>
                </div>
                <CheckCircle2 className="text-error" size={18} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container/50 border border-white/5">
                <div className="flex items-center gap-3">
                  <Droplet className="text-on-surface-variant" size={18} />
                  <span className="font-body-md text-sm text-on-surface">
                    Invisible Watermark ID
                  </span>
                </div>
                <span className="font-mono text-xs text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                  W-992-K4
                </span>
              </div>
            </div>
          </section>

          {/* 4. Distribution Trace */}
          <section className="glass-panel rounded-xl p-6 flex-1 flex flex-col">
            <h2 className="font-headline-md text-lg font-bold text-on-surface flex items-center gap-2 mb-6 border-b border-white/5 pb-4">
              <Route className="text-primary" size={18} />
              Distribution Trace
            </h2>
            <div className="relative pl-6 space-y-6 before:absolute before:inset-y-0 before:left-[11px] before:w-0.5 before:bg-surface-variant py-2 flex-1">
              {(investigationData?.trace || []).map((t: any, index: number) => {
                const isAnomaly = t.status === "anomaly";
                const isLeak = t.status === "leak";
                const borderClass = (isAnomaly || isLeak) ? "border-error shadow-[0_0_10px_rgba(255,180,171,0.5)]" : "border-primary";
                const dotClass = (isAnomaly || isLeak) ? "bg-error animate-pulse shadow-[0_0_8px_theme('colors.error')]" : "bg-primary";
                const cardClass = (isAnomaly || isLeak) ? "bg-error/5 border-error/30" : "bg-surface-container/30 border-white/5";
                const titleClass = (isAnomaly || isLeak) ? "text-error font-bold" : "text-on-surface";

                return (
                  <div key={index} className="relative">
                    <div className={`absolute -left-[31px] w-6 h-6 rounded-full bg-surface-container border-2 ${borderClass} flex items-center justify-center z-10`}>
                      <div className={`w-2 h-2 rounded-full ${dotClass}`}></div>
                    </div>
                    <div className={`p-3 rounded-lg border ml-2 ${cardClass}`}>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className={`font-label-sm text-[10px] uppercase tracking-wider ${titleClass}`}>
                          {t.stage}
                        </h4>
                        <span className={`font-mono text-[10px] ${(isAnomaly || isLeak) ? "text-error font-bold" : "text-on-surface-variant"}`}>{t.time}</span>
                      </div>
                      <p className="text-xs text-on-surface-variant">{t.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Lower Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        {/* 5. Suspect Centers & Question Matching */}
        <section className="glass-panel rounded-xl p-6 lg:col-span-2">
          <h2 className="font-headline-md text-lg font-bold text-on-surface mb-6 flex items-center gap-2">
            <FileSearch className="text-on-surface-variant" size={18} />
            Question Setter Matching
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-on-surface-variant font-label-sm text-[10px] uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">Q-ID</th>
                  <th className="py-3 px-4 font-semibold">Subject Matter</th>
                  <th className="py-3 px-4 font-semibold">Teacher Contributor</th>
                  <th className="py-3 px-4 font-semibold text-right">Match %</th>
                  <th className="py-3 px-4 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {(investigationData?.questions || []).map((q: any) => {
                  const isFlagged = q.status === "Flagged";
                  return (
                    <tr key={q.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-mono text-primary text-xs">{q.id}</td>
                      <td className="py-3 px-4 text-on-surface">{q.subject}</td>
                      <td className="py-3 px-4 text-on-surface-variant">{q.author}</td>
                      <td className={`py-3 px-4 text-right font-mono font-bold ${isFlagged ? "text-tertiary" : "text-on-surface"}`}>{q.match}</td>
                      <td className="py-3 px-4 text-center">
                        {isFlagged ? (
                          <span className="inline-flex items-center gap-1 bg-error/10 border border-error/20 text-error px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
                            <Flag size={14} /> Flagged
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-surface-variant border border-white/10 text-on-surface-variant px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
                            <Eye size={14} /> Review
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. Print Intelligence & Impact */}
        <section className="glass-panel rounded-xl p-6 flex flex-col">
          <h2 className="font-headline-md text-lg font-bold text-on-surface mb-6 flex items-center gap-2">
            <PieChart className="text-on-surface-variant" size={18} />
            Print Impact Analysis
          </h2>
          <div className="flex-1 flex flex-col justify-center items-center gap-6">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-variant"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                ></path>
                <path
                  className="text-primary"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="75, 100"
                  strokeWidth="4"
                ></path>
                <path
                  className="text-error"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="15, 100"
                  strokeDashoffset="-75"
                  strokeWidth="4"
                ></path>
              </svg>
              <div className="absolute text-center flex flex-col items-center">
                <span className="font-headline-md text-2xl font-bold text-on-surface leading-none">+15%</span>
                <span className="text-[10px] text-on-surface-variant uppercase tracking-wider mt-1">Over-print</span>
              </div>
            </div>
            <div className="w-full space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary"></span> Authorized Copies
                </span>
                <span className="font-mono text-on-surface font-bold">1,200</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-error"></span> Actual Printed
                </span>
                <span className="font-mono text-error font-bold">1,380</span>
              </div>
            </div>
            <div className="w-full mt-auto pt-4 border-t border-white/5">
              <p className="font-label-sm text-[10px] text-error uppercase tracking-wider mb-2">
                System Recommendation
              </p>
              <div className="bg-error/10 border border-error/20 rounded p-3 flex items-start gap-2">
                <AlertTriangle className="text-error" size={18} />
                <p className="text-xs text-error font-medium leading-relaxed">
                  Reprint Required for Center #4092-B. Void all current paper hashes for Subject Code 882.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 7. Investigation Workspace */}
      <section className="glass-panel rounded-xl p-6 border-l-2 border-l-tertiary">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-headline-md text-lg font-bold text-on-surface flex items-center gap-2">
            <FileEdit className="text-tertiary" size={18} />
            Investigator Workspace
          </h2>
          <div className="flex items-center gap-3">
            <span className="bg-tertiary/10 text-tertiary border border-tertiary/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Case Status: Open
            </span>
            <button
              onClick={handleSaveNotes}
              className="px-4 py-1.5 bg-tertiary text-on-surface-variant hover:opacity-90 font-bold text-[10px] uppercase tracking-wider rounded-lg transition-opacity cursor-pointer"
            >
              {notesSaved ? "Saved!" : "Save Notes"}
            </button>
          </div>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full h-32 bg-surface-container-highest/20 border border-outline-variant/30 focus:outline-none focus:border-tertiary focus:ring-1 focus:ring-tertiary/50 rounded-lg p-4 text-sm text-on-surface placeholder-on-surface-variant/50 transition-colors resize-none"
          placeholder="Enter investigative notes, hypotheses, or external correlation data here..."
        ></textarea>
      </section>

      {/* Bottom Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-4 mt-8 border-t border-white/5 pt-6">
        <button
          onClick={() => triggerToast("Evidence database exported.")}
          className="w-full sm:w-auto bg-surface-container hover:bg-surface-variant border border-white/5 text-on-surface font-label-sm text-xs uppercase tracking-wider px-6 py-2.5 rounded-lg transition-colors cursor-pointer"
        >
          Export Evidence
        </button>
        <button
          onClick={handleEscalate}
          className="w-full sm:w-auto bg-error/10 hover:bg-error/20 border border-error/30 text-error font-label-sm text-xs uppercase tracking-wider px-6 py-2.5 rounded-lg transition-colors font-bold cursor-pointer"
        >
          Escalate Case
        </button>
        <button
          onClick={() => triggerToast("Investigation report generated.")}
          className="w-full sm:w-auto bg-gradient-to-r from-primary/80 to-secondary/80 hover:from-primary hover:to-secondary text-white font-label-sm text-xs uppercase tracking-wider px-8 py-2.5 rounded-lg transition-all shadow-[0_0_20px_rgba(183,109,255,0.4)] flex items-center justify-center gap-2 font-bold cursor-pointer"
        >
          <FileText size={18} />
          Generate Investigation Report
        </button>
      </div>
    </div>
  );
};

export default LeakInvestigation;
