import { Truck, Search, Hourglass, Download, ArrowLeft, Hash, Calendar, Users, Building, Copy, SlidersHorizontal, Check, Share2, BellRing, PieChart, Activity, AlertTriangle, Timer, Printer, History, PauseCircle, UserX, Rocket, X, User } from "lucide-react";
import { useState, useEffect } from "react";
import { dbService } from "../../services/dbService";

interface CenterStatus {
  id: string;
  examId: string;
  name: string;
  director: string;
  assignedCopies: number;
  approvedCopies: number;
  printedCopies: number;
  status: "Awaiting Approval" | "Approved" | "Printing" | "Completed";
  assignedAt: string;
  approvedAt?: string;
  printingWindow?: string;
  lastActivity: string;
}


interface AuditLog {
  message: string;
  time: string;
  type: "primary" | "secondary" | "neutral";
}

export const DistributionControl = () => {
  const [view, setView] = useState<"list" | "detail">("list");
  const [drawerCenterId, setDrawerCenterId] = useState<string | null>(null);
  const [centers, setCenters] = useState<CenterStatus[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [selectedExam, setSelectedExam] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [systemState, setSystemState] = useState<"active" | "paused" | "locked">("active");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pipelineStage, setPipelineStage] = useState(4); // default "Dist. Activated"
  
  const [logs, setLogs] = useState<AuditLog[]>([
    { message: "Printing initiated at Dibrugarh Hub.", time: "09:25 AM", type: "primary" },
    { message: "Guwahati Hub received assignment notification.", time: "09:20 AM", type: "neutral" },
    { message: "Silchar Hub activated printing window.", time: "09:12 AM", type: "secondary" },
    { message: "Dibrugarh Hub approved assignment.", time: "09:05 AM", type: "primary" }
  ]);

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      try {
        const examList = await dbService.getExaminations();
        setExams(examList);
        
        const centerList = await dbService.getDistributionStatus();
        setCenters(centerList as CenterStatus[]);

        const allLogs = await dbService.getAuditLogs();
        const distLogs = allLogs
          .filter(l => l.category === "Distribution" || l.category === "Security")
          .map(l => ({
            message: l.title,
            time: l.time,
            type: (l.color === "primary" ? "primary" : l.color === "secondary" ? "secondary" : "neutral") as any
          }));
        if (distLogs.length > 0) {
          setLogs(distLogs);
        }
      } catch (err) {
        console.error("Failed to initialize Distribution data", err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  const handleOpenExam = (exam: any) => {
    setSelectedExam(exam);
    setView("detail");
  };

  const handleBack = () => setView("list");
  
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const addLog = async (message: string, type: "primary" | "secondary" | "neutral" = "neutral") => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLogs(prev => [{ message, time, type }, ...prev]);
    try {
      await dbService.createAuditLog({
        category: "Distribution",
        message,
        user_info: "System Admin"
      });
    } catch (err) {
      console.error("Failed to persist audit log", err);
    }
  };

  const handleSendReminder = (centerName: string) => {
    showToast(`Reminder notification dispatched to ${centerName} director.`);
    addLog(`Emergency reminder pinged to ${centerName}.`, "secondary");
  };

  const handleApproveCenter = async (centerId: string) => {
    const success = await dbService.updateDistributionStatus(centerId, "Approved");
    if (success) {
      setCenters(prev =>
        prev.map(c => {
          if (c.id === centerId) {
            const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return {
              ...c,
              status: "Approved",
              approvedCopies: c.assignedCopies,
              approvedAt: `${nowTime}, Today`,
              lastActivity: nowTime
            };
          }
          return c;
        })
      );
      const center = centers.find(c => c.id === centerId);
      showToast(`Distribution approved for ${center?.name}.`);
      addLog(`Manually approved paper distribution for ${center?.name}.`, "primary");
    } else {
      showToast("Failed to approve distribution.");
    }
    setDrawerCenterId(null);
  };

  const handleToggleState = (newState: "active" | "paused" | "locked") => {
    setSystemState(newState);
    if (newState === "paused") {
      addLog("National paper distribution PAUSED by Admin.", "secondary");
      showToast("Distribution pipeline paused.");
    } else if (newState === "locked") {
      addLog("EMERGENCY LOCKDOWN initiated. All terminals revoked.", "secondary");
      showToast("CRITICAL: Distribution lockdown initiated!");
    } else {
      addLog("National distribution pipeline RESUMED.", "primary");
      showToast("Distribution pipeline active.");
    }
  };

  const handleAdvancePipeline = () => {
    if (pipelineStage < 7) {
      const stages = [
        "Paper Generated", "Centers Assigned", "Awaiting Approval", 
        "Approved", "Dist. Activated", "Printing", "Completed", "Closed"
      ];
      const nextStage = pipelineStage + 1;
      setPipelineStage(nextStage);
      addLog(`Pipeline progressed to stage: ${stages[nextStage]}`, "primary");
      showToast(`Operational pipeline progressed to: ${stages[nextStage]}`);
    }
  };

  const selectedCenter = centers.find(c => c.id === drawerCenterId);

  const examCenters = selectedExam 
    ? centers.filter(c => c.examId === selectedExam.id)
    : centers;

  const filteredCenters = examCenters.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.director.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalAssigned = examCenters.reduce((sum, c) => sum + c.assignedCopies, 0);

  const awaitingCount = examCenters.filter(c => c.status === "Awaiting Approval").length;
  const approvedCount = examCenters.filter(c => c.status === "Approved").length;
  const printingCount = examCenters.filter(c => c.status === "Printing").length;
  const completedCount = examCenters.filter(c => c.status === "Completed").length;

  if (loading) {
    return (
      <div className="max-w-[1600px] mx-auto pt-24 pb-24 text-center text-on-surface-variant font-mono">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-primary border-r-2 mr-2"></div>
        <p className="mt-4 text-xs uppercase tracking-widest text-primary">Loading Distribution Control...</p>
      </div>
    );
  }

  if (view === "list") {
    return (
      <div className="max-w-[1600px] mx-auto pt-4 pb-24">
        {toastMessage && (
          <div className="fixed top-20 right-6 bg-surface-bright border border-primary/50 text-on-surface px-4 py-3 rounded-lg shadow-2xl z-50 flex items-center gap-2 animate-bounce">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
            <span className="text-xs uppercase font-bold tracking-wider">{toastMessage}</span>
          </div>
        )}
        <header className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <Truck className="text-secondary" size={18} />
            <span className="font-label-sm text-secondary uppercase tracking-widest text-[10px]">
              Mission Control Dashboard
            </span>
          </div>
          <h1 className="font-headline-lg lg:text-4xl text-on-surface tracking-tight mb-2">
            Distribution Control
          </h1>
          <p className="text-on-surface-variant text-lg max-w-3xl">
            Monitor and manage examination paper distribution across all
            examination centers.
          </p>
        </header>

        {/* Analytics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4 mb-12">
          <div className="glass-panel p-4 rounded-xl border-t-[3px] border-primary group hover:bg-surface-container/50 transition-colors">
            <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-2">
              Total Exams
            </p>
            <p className="text-3xl font-display-metrics text-on-surface group-hover:text-primary transition-colors">
              {exams.length}
            </p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-t-[3px] border-primary group hover:bg-surface-container/50 transition-colors">
            <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-2">
              Candidates
            </p>
            <p className="text-3xl font-display-metrics text-on-surface group-hover:text-primary transition-colors">
              77K
            </p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-t-[3px] border-secondary group hover:bg-surface-container/50 transition-colors">
            <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-2">
              Assigned Centers
            </p>
            <p className="text-3xl font-display-metrics text-on-surface group-hover:text-secondary transition-colors">
              {centers.length}
            </p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-t-[3px] border-tertiary group hover:bg-surface-container/50 transition-colors">
            <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-2">
              Awaiting Appr.
            </p>
            <p className="text-3xl font-display-metrics text-tertiary">{awaitingCount}</p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-t-[3px] border-secondary group hover:bg-surface-container/50 transition-colors">
            <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-2">
              Printing
            </p>
            <p className="text-3xl font-display-metrics text-secondary flex items-center gap-2">
              {printingCount}{" "}
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse shadow-[0_0_5px_theme('colors.secondary')]"></span>
            </p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-t-[3px] border-[#4ade80] group hover:bg-surface-container/50 transition-colors">
            <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-2">
              Completed
            </p>
            <p className="text-3xl font-display-metrics text-[#4ade80]">{completedCount}</p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-t-[3px] border-surface-variant group hover:bg-surface-container/50 transition-colors">
            <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-2">
              Avg Appr. Time
            </p>
            <p className="text-3xl font-display-metrics text-on-surface">
              1.2h
            </p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-t-[3px] border-surface-variant group hover:bg-surface-container/50 transition-colors">
            <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-2">
              Avg Print Time
            </p>
            <p className="text-3xl font-display-metrics text-on-surface">
              3.8h
            </p>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
            <input
              type="text"
              placeholder="Search by name or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container border border-outline-variant/30 rounded-full py-2.5 pl-10 pr-4 text-sm text-on-surface focus:outline-none"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            <button className="px-5 py-2.5 rounded-full border border-primary/40 bg-primary/10 text-primary text-[10px] uppercase tracking-wider font-bold whitespace-nowrap shadow-[inset_0_0_10px_rgba(221,183,255,0.1)]">
              All Active
            </button>
            <button className="px-5 py-2.5 rounded-full border border-white/10 bg-surface-container text-on-surface-variant hover:text-on-surface text-[10px] uppercase tracking-wider whitespace-nowrap transition-colors">
              Awaiting Approval
            </button>
            <button className="px-5 py-2.5 rounded-full border border-white/10 bg-surface-container text-on-surface-variant hover:text-on-surface text-[10px] uppercase tracking-wider whitespace-nowrap transition-colors">
              Distribution Active
            </button>
          </div>
        </div>

        {/* Exam Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {exams.map((exam) => {
            const examCentersForCard = centers.filter(c => c.examId === exam.id);
            const centersAssigned = examCentersForCard.length;
            const totalCopies = examCentersForCard.reduce((sum, c) => sum + c.assignedCopies, 0);
            const candidates = totalCopies > 0 ? totalCopies.toLocaleString() : "0";
            
            // Calculate progress dynamically
            const progress = totalCopies > 0 
              ? Math.round((examCentersForCard.reduce((sum, c) => {
                  if (c.status === "Completed") return sum + c.assignedCopies;
                  if (c.status === "Printing") return sum + c.printedCopies;
                  if (c.status === "Approved") return sum + (c.assignedCopies * 0.5); // 50% progress once approved
                  return sum;
                }, 0) / totalCopies) * 100)
              : 0;

            const progressStr = `${progress}%`;
            
            // Check if any centers are awaiting approval
            const hasAwaitingApproval = examCentersForCard.some(c => c.status === "Awaiting Approval");
            
            const borderClass = hasAwaitingApproval ? "hover:border-tertiary/30" : "hover:border-secondary/30";
            const badgeClass = hasAwaitingApproval 
              ? "bg-tertiary/10 text-tertiary border border-tertiary/30 shadow-[0_0_15px_rgba(250,188,78,0.2)]" 
              : "bg-secondary/10 text-secondary border border-secondary/30 shadow-[0_0_15px_rgba(255,173,227,0.2)]";
            const statusLabel = hasAwaitingApproval ? "Awaiting Approval" : "Distribution Active";
            const statusIcon = hasAwaitingApproval ? <Hourglass size={14} /> : <Truck size={14} />;
            const progressColor = hasAwaitingApproval ? "bg-primary shadow-[0_0_10px_rgba(221,183,255,0.5)]" : "bg-secondary shadow-[0_0_10px_rgba(255,173,227,0.5)]";

            return (
              <div key={exam.id} className={`glass-panel rounded-xl p-6 md:p-8 group border border-white/5 ${borderClass} transition-colors flex flex-col justify-between min-h-[300px]`}>
                <div>
                  <div className="flex justify-between items-start mb-6 gap-4">
                    <h3 className="font-headline-md text-2xl text-on-surface leading-tight tracking-tight">
                      {exam.title}
                    </h3>
                    <span className={`${badgeClass} px-3 py-1.5 rounded-full text-[9px] uppercase tracking-wider font-bold whitespace-nowrap flex items-center gap-2`}>
                      {statusLabel} {statusIcon}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div>
                      <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">
                        Candidates
                      </p>
                      <p className="font-mono text-xl text-on-surface font-bold">
                        {candidates}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">
                        Centers Assigned
                      </p>
                      <p className="font-mono text-xl text-on-surface font-bold">
                        {centersAssigned}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">
                        Dist Progress
                      </p>
                      <p className={`font-mono text-xl font-bold flex items-center gap-2 ${hasAwaitingApproval ? "text-primary" : "text-[#4ade80]"}`}>
                        {progressStr}
                        {!hasAwaitingApproval && totalCopies > 0 && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded uppercase font-sans tracking-normal border border-emerald-500/30">
                            Stable
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden mb-8 flex">
                    <div
                      className={`${progressColor} h-full`}
                      style={{ width: progressStr }}
                    ></div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => handleOpenExam(exam)}
                    className={`flex-1 hover:opacity-90 text-white font-label-sm text-[11px] py-3 rounded-lg transition-all uppercase tracking-wider font-bold cursor-pointer ${
                      examCentersForCard.length > 0 
                        ? "bg-gradient-to-r from-secondary to-primary shadow-[0_0_15px_rgba(221,183,255,0.3)]" 
                        : "bg-surface-container border border-white/10 hover:border-white/20 hover:bg-surface-variant text-on-surface"
                    }`}
                  >
                    View Distribution
                  </button>
                  <button className="px-6 py-3 bg-surface-container border border-white/10 hover:bg-surface-variant text-on-surface rounded-lg font-label-sm text-[11px] uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer">
                    <Download size={14} /> Export Report
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto pt-4 pb-32">
      {toastMessage && (
        <div className="fixed top-20 right-6 bg-surface-bright border border-primary/50 text-on-surface px-4 py-3 rounded-lg shadow-2xl z-50 flex items-center gap-2 animate-bounce">
          <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping"></span>
          <span className="text-xs uppercase font-bold tracking-wider">{toastMessage}</span>
        </div>
      )}

      {/* State Warning Banners */}
      {systemState === "paused" && (
        <div className="bg-tertiary/10 border border-tertiary/30 text-tertiary px-6 py-3 rounded-xl mb-6 flex items-center gap-3">
          <AlertTriangle className="animate-pulse" size={18} />
          <span className="text-xs uppercase font-bold tracking-wider">Warning: National Distribution Pipeline is currently PAUSED. Operations halted.</span>
        </div>
      )}
      {systemState === "locked" && (
        <div className="bg-error/10 border border-error/30 text-error px-6 py-3 rounded-xl mb-6 flex items-center gap-3">
          <AlertTriangle className="animate-pulse" size={18} />
          <span className="text-xs uppercase font-bold tracking-wider">CRITICAL: emergency lock initiated. local print operations revoked.</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-4 border-b border-white/5 pb-6 mb-8 pt-2">
        <button
          onClick={handleBack}
          className="p-2.5 bg-surface-container/50 border border-white/5 rounded-full text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center group shadow-inner cursor-pointer"
        >
          <ArrowLeft className="group-hover:-translate-x-1 transition-transform" size={18} />
        </button>
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <h1 className="font-headline-lg text-2xl lg:text-3xl text-on-surface tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              {selectedExam?.title || "National Biology Entrance Examination 2026"}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-2">
            <span className="text-[13px] text-on-surface-variant flex items-center gap-2">
              <Hash className="text-primary" size={14} />{" "}
              <span className="font-mono">{selectedExam?.code || "EX-BIO-26"}</span>
            </span>
            <span className="text-[13px] text-on-surface-variant flex items-center gap-2">
              <Calendar className="text-secondary" size={14} />{" "}
              {selectedExam?.exam_date || "May 15, 2026"}
            </span>
            <span className="text-[13px] text-on-surface-variant flex items-center gap-2">
              <Users className="text-tertiary" size={14} />{" "}
              {totalAssigned > 0 ? totalAssigned.toLocaleString() : (selectedExam?.id === "b1020000-0000-0000-0000-000000000000" ? "32,000" : "45,000")} Candidates
            </span>
            <span className="text-[13px] text-on-surface-variant flex items-center gap-2">
              <Building size={14} />{" "}
              {centers.length} Centers
            </span>
            <span className="text-[13px] text-on-surface-variant flex items-center gap-2">
              <Copy className="text-[#4ade80]" size={14} />{" "}
              {totalAssigned.toLocaleString()} Copies Assigned
            </span>
          </div>
        </div>
      </div>

      {/* Distribution Pipeline visual tracker */}
      <section className="glass-panel rounded-xl p-8 mb-8 overflow-x-auto scrollbar-hide border border-white/5 shadow-2xl relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5 opacity-50 pointer-events-none rounded-xl"></div>
        <div className="flex justify-between items-center mb-10">
          <h3 className="font-label-sm flex items-center gap-2 text-[10px] uppercase tracking-widest text-primary">
            <SlidersHorizontal size={14} />{" "}
            Distribution Pipeline
          </h3>
          <button
            onClick={handleAdvancePipeline}
            className="text-primary hover:text-white font-mono text-[10px] uppercase tracking-wider bg-primary/10 border border-primary/20 px-3 py-1 rounded cursor-pointer"
          >
            Advance Stage +
          </button>
        </div>
        <div className="flex justify-between items-center relative min-w-[800px] px-8">
          <div className="absolute left-8 right-8 top-[18px] h-1.5 bg-surface-container-highest rounded-full">
            <div
              className="h-full bg-gradient-to-r from-primary to-secondary rounded-full shadow-[0_0_15px_rgba(255,173,227,0.5)] transition-all duration-500"
              style={{ width: `${(pipelineStage / 7) * 100}%` }}
            ></div>
          </div>
          {[
            "Paper Generated",
            "Centers Assigned",
            "Awaiting Approval",
            "Approved",
            "Dist. Activated",
            "Printing",
            "Completed",
            "Closed",
          ].map((stage, idx) => {
            const isActive = idx === pipelineStage;
            const isPast = idx < pipelineStage;
            return (
              <div
                key={idx}
                className="flex flex-col items-center gap-4 relative z-10 w-24"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-[3px] transition-all bg-background shadow-lg ${isPast ? "border-primary text-primary" : isActive ? "border-secondary text-secondary shadow-[0_0_20px_rgba(255,173,227,0.6)] scale-110" : "border-surface-container-highest text-on-surface-variant"}`}
                >
                  {isPast ? (
                    <Check className="font-bold" size={14} />
                  ) : isActive ? (
                    <span className="w-3 h-3 rounded-full bg-secondary shadow-[0_0_8px_theme('colors.secondary')] animate-pulse"></span>
                  ) : (
                    <span className="font-mono text-xs font-bold">
                      {idx + 1}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[9px] text-center uppercase tracking-wider leading-relaxed ${isActive ? "text-secondary font-bold" : isPast ? "text-on-surface" : "text-on-surface-variant"}`}
                >
                  {stage}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 mb-8">
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="flex justify-between items-end border-b border-white/5 pb-4">
            <h2 className="font-headline-md text-2xl text-on-surface flex items-center gap-3">
              <Share2 className="text-primary" size={18} />{" "}
              Center Distribution Status
            </h2>
            <div className="flex gap-4 items-center">
              <div className="relative w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={14} />
                <input
                  type="text"
                  placeholder="Filter centers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg py-1.5 pl-8 pr-3 text-xs text-on-surface outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredCenters.map((c) => {
              let statusColor = "bg-tertiary/10 text-tertiary border-tertiary/30";
              let borderTop = "border-t-tertiary";
              if (c.status === "Approved") {
                statusColor = "bg-primary/10 text-primary border-primary/30";
                borderTop = "border-t-primary";
              } else if (c.status === "Printing") {
                statusColor = "bg-secondary/10 text-secondary border-secondary/30";
                borderTop = "border-t-secondary";
              } else if (c.status === "Completed") {
                statusColor = "bg-[#4ade80]/10 text-[#4ade80] border-[#4ade80]/20";
                borderTop = "border-t-[#4ade80]";
              }

              return (
                <div key={c.id} className={`bg-surface-container/30 border border-white/5 rounded-xl p-6 border-t-[3px] ${borderTop} hover:bg-surface-container/60 transition-colors group shadow-lg`}>
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="font-headline-md text-[18px] text-on-surface font-bold tracking-tight">
                      {c.name}
                    </h3>
                    <span className={`border px-2.5 py-1 rounded-full text-[9px] uppercase tracking-wider font-bold flex items-center gap-1.5 ${statusColor}`}>
                      {c.status === "Printing" && <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>}
                      {c.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-y-5 gap-x-3 mb-6">
                    <div>
                      <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-1">
                        Assigned Copies
                      </p>
                      <p className="font-mono text-[14px] text-on-surface font-bold">
                        {c.assignedCopies.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-1">
                        Director
                      </p>
                      <p className="text-[14px] text-on-surface">{c.director}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-[9px] text-on-surface-variant uppercase tracking-wider mb-1.5">
                        Assigned At
                      </p>
                      <p className="font-mono text-[11px] text-on-surface bg-background/50 px-2.5 py-1.5 rounded inline-block border border-white/5 shadow-inner">
                        {c.assignedAt}
                      </p>
                    </div>
                  </div>

                  {c.status === "Printing" && (
                    <div className="mb-6">
                      <div className="flex justify-between items-end mb-1.5">
                        <span className="text-[9px] text-on-surface-variant uppercase tracking-wider">Printed</span>
                        <span className="font-mono text-[12px] text-secondary font-bold tracking-wider">
                          {c.printedCopies.toLocaleString()} / {c.assignedCopies.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden flex shadow-inner">
                        <div
                          className="bg-secondary h-full shadow-[0_0_10px_rgba(255,173,227,0.6)]"
                          style={{ width: `${(c.printedCopies / c.assignedCopies) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 mt-auto">
                    <button
                      onClick={() => setDrawerCenterId(c.id)}
                      className="flex-1 bg-surface-container hover:bg-surface-variant text-on-surface text-[10px] uppercase tracking-wider font-bold py-2.5 rounded border border-white/5 transition-colors cursor-pointer"
                    >
                      View Details
                    </button>
                    {c.status === "Awaiting Approval" && (
                      <button
                        onClick={() => handleSendReminder(c.name)}
                        className="flex-1 bg-tertiary/10 border border-tertiary/30 hover:bg-tertiary/20 text-tertiary text-[10px] uppercase tracking-wider font-bold py-2.5 rounded transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <BellRing size={14} /> Reminder
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-6">
          {/* Progress Metrics Sub-section */}
          <div className="glass-panel p-6 rounded-xl border-l-[4px] border-l-primary flex flex-col relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <PieChart size={18} />
            </div>
            <h3 className="font-label-sm text-[10px] uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
              <Activity size={14} /> Progress Status
            </h3>
            <div className="space-y-4 relative z-10 w-full">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-sm text-on-surface-variant">Total Centers</span>
                <span className="font-mono text-[15px] text-on-surface font-bold">{centers.length}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-sm text-on-surface-variant">Approved</span>
                <span className="font-mono text-[15px] text-primary font-bold">{approvedCount}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-sm text-on-surface-variant">Pending</span>
                <span className="font-mono text-[15px] text-tertiary font-bold">{awaitingCount}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-sm text-on-surface-variant">Printing</span>
                <span className="font-mono text-[15px] text-secondary font-bold">{printingCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-on-surface-variant">Completed</span>
                <span className="font-mono text-[15px] text-[#4ade80] font-bold">{completedCount}</span>
              </div>
            </div>
          </div>

          {/* Alerts & Exceptions */}
          <div className="flex flex-col gap-3">
            <h3 className="font-label-sm text-[10px] uppercase tracking-widest text-on-surface mb-2 flex items-center gap-2 mt-2">
              <AlertTriangle className="text-error" size={14} /> Alerts & Exceptions
            </h3>

            {awaitingCount > 0 && (
              <div className="bg-error/5 border border-error/20 rounded-xl p-4 flex gap-4 relative overflow-hidden shadow-lg backdrop-blur-sm">
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-error shadow-[0_0_8px_theme('colors.error')]"></div>
                <div className="bg-error/10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                  <Timer className="text-error" size={16} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-error">Approval Delay</h4>
                  <p className="text-xs text-on-surface font-bold mt-1">Guwahati Hub</p>
                  <p className="text-[11px] text-error/80 mt-1.5 leading-relaxed">
                    Awaiting approval for 4 hours. Exceeds standard SLA timeframe.
                  </p>
                </div>
              </div>
            )}

            {printingCount > 0 && (
              <div className="bg-tertiary/5 border border-tertiary/20 rounded-xl p-4 flex gap-4 relative overflow-hidden shadow-lg backdrop-blur-sm">
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-tertiary shadow-[0_0_8px_theme('colors.tertiary')]"></div>
                <div className="bg-tertiary/10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                  <Printer className="text-tertiary" size={16} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-tertiary">Printing Delay</h4>
                  <p className="text-xs text-on-surface font-bold mt-1">Silchar Hub</p>
                  <p className="text-[11px] text-tertiary/80 mt-1.5 leading-relaxed">
                    Printing progress below expected rate. Current: 30%, Expected: 50%.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Audit Logs */}
          <div className="glass-panel p-6 rounded-xl flex-1 max-h-[380px] flex flex-col border border-white/5 shadow-xl mt-2">
            <h3 className="font-label-sm text-[10px] uppercase tracking-widest text-on-surface mb-5 flex items-center gap-2 border-b border-white/5 pb-3">
              <History className="text-on-surface-variant" size={14} /> Audit Logs
            </h3>
            <div className="overflow-y-auto pr-2 space-y-6 flex-1 scrollbar-hide flex flex-col pt-2 relative">
              <div className="absolute left-[5px] top-2 bottom-2 w-px bg-white/10"></div>
              {logs.map((l, i) => (
                <div key={i} className="flex gap-4 relative z-10 w-full pl-6 group">
                  <div className={`absolute left-[0px] top-1.5 w-2.5 h-2.5 rounded-full ring-4 ring-background ${
                    l.type === "primary" ? "bg-primary shadow-[0_0_8px_theme('colors.primary')]" :
                    l.type === "secondary" ? "bg-secondary shadow-[0_0_8px_theme('colors.secondary')]" : "bg-white/20 border border-white/15"
                  }`}></div>
                  <div className="w-full">
                    <p className="text-[13px] text-on-surface leading-snug">{l.message}</p>
                    <p className="font-mono text-[10px] text-on-surface-variant mt-1.5">{l.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 right-0 left-0 md:left-[360px] bg-surface-container-highest/95 backdrop-blur-2xl border-t border-white/10 p-5 px-8 z-40 flex justify-end gap-4 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] flex-wrap">
        <button
          onClick={() => {
            showToast("Distribution report exported successfully.");
            addLog("Exported operational report pdf.", "neutral");
          }}
          className="px-6 py-3 rounded-lg border border-white/20 bg-surface-container hover:bg-surface-variant text-on-surface transition-colors font-label-sm text-[11px] uppercase tracking-wider flex items-center gap-2 group cursor-pointer"
        >
          <Download className="group-hover:-translate-y-0.5 transition-transform" size={14} /> Export Report
        </button>
        <button
          onClick={() => handleToggleState(systemState === "paused" ? "active" : "paused")}
          className={`px-6 py-3 rounded-lg border font-label-sm text-[11px] uppercase tracking-wider flex items-center gap-2 font-bold cursor-pointer transition-colors ${
            systemState === "paused" ? "bg-[#4ade80]/20 text-[#4ade80] border-[#4ade80]/30" : "text-tertiary border-tertiary/30 bg-tertiary/10 hover:bg-tertiary/20"
          }`}
        >
          <PauseCircle size={14} /> {systemState === "paused" ? "Resume Pipeline" : "Pause Distribution"}
        </button>
        <button
          onClick={() => handleToggleState(systemState === "locked" ? "active" : "locked")}
          className={`px-6 py-3 rounded-lg border font-label-sm text-[11px] uppercase tracking-wider flex items-center gap-2 font-bold cursor-pointer transition-colors ${
            systemState === "locked" ? "bg-[#4ade80]/20 text-[#4ade80] border-[#4ade80]/30" : "text-error border-error/30 bg-error/10 hover:bg-error/20"
          }`}
        >
          <UserX size={14} /> {systemState === "locked" ? "Revoke Lockdown" : "Lock Distribution"}
        </button>
        <button
          onClick={() => {
            showToast("Operational network activation complete.");
            addLog("Triggered national network active state.", "primary");
          }}
          className="bg-gradient-to-r from-primary to-secondary hover:from-secondary hover:to-primary text-white font-label-sm text-[12px] py-3 px-10 rounded-lg transition-all uppercase tracking-widest font-bold flex items-center gap-2 shadow-[0_0_20px_rgba(221,183,255,0.4)] hover:shadow-[0_0_30px_rgba(255,173,227,0.6)] hover:-translate-y-0.5 ml-2 cursor-pointer"
        >
          <Rocket size={14} /> Activate
        </button>
      </div>

      {/* Center Detail Drawer overlay */}
      {drawerCenterId && selectedCenter && (
        <>
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 transition-opacity"
            onClick={() => setDrawerCenterId(null)}
          ></div>
          <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-surface border-l border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] z-50 flex flex-col">
            <div className="p-8 border-b border-white/5 flex justify-between items-start bg-surface-container/50">
              <div>
                <p className="font-label-sm text-[10px] uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                  <Share2 size={14} /> Center Details
                </p>
                <h2 className="font-headline-md text-2xl font-bold text-on-surface capitalize tracking-tight">
                  {selectedCenter.name}
                </h2>
              </div>
              <button
                onClick={() => setDrawerCenterId(null)}
                className="p-2.5 bg-surface-container hover:bg-surface-variant border border-white/5 rounded-full text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <div className="p-8 flex-1 overflow-y-auto space-y-10">
              <section>
                <h4 className="font-label-sm text-[10px] uppercase tracking-widest text-on-surface-variant mb-5 border-b border-white/5 pb-3">
                  Information
                </h4>
                <div className="space-y-6">
                  <div className="flex flex-col gap-1.5 glass-panel p-4 rounded-lg bg-surface-container/30 border border-white/5">
                    <span className="text-[10px] text-on-surface-variant uppercase tracking-wider">
                      Center Director
                    </span>
                    <span className="text-base font-bold text-on-surface flex items-center gap-2">
                      <User className="text-primary" size={14} /> {selectedCenter.director}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5 bg-surface-container/30 p-4 rounded-lg border border-white/5">
                      <span className="text-[10px] text-on-surface-variant uppercase tracking-wider">
                        Assigned Copies
                      </span>
                      <span className="font-mono text-[15px] text-on-surface font-bold">
                        {selectedCenter.assignedCopies.toLocaleString()}
                      </span>
                    </div>
                    <div className={`flex flex-col gap-1.5 bg-surface-container/30 p-4 rounded-lg border border-t-2 ${
                      selectedCenter.status === "Awaiting Approval" ? "border-white/5" : "border-primary/20 border-t-primary"
                    }`}>
                      <span className="text-[10px] text-on-surface-variant uppercase tracking-wider">
                        Approved Copies
                      </span>
                      <span className="font-mono text-[15px] text-primary font-bold">
                        {selectedCenter.approvedCopies.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5 bg-surface-container/30 p-4 rounded-lg border border-white/5">
                      <span className="text-[10px] text-on-surface-variant uppercase tracking-wider">
                        Printing Window
                      </span>
                      <span className="font-mono text-[12px] bg-primary/10 text-primary px-2 py-1 rounded w-max border border-primary/20">
                        {selectedCenter.printingWindow || "N/A"}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5 bg-surface-container/30 p-4 rounded-lg border border-white/5">
                      <span className="text-[10px] text-on-surface-variant uppercase tracking-wider">
                        Last Activity
                      </span>
                      <span className="font-mono text-[12px] text-on-surface bg-background/50 px-2 py-1 rounded border border-white/5 w-max">
                        {selectedCenter.lastActivity}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {selectedCenter.status === "Awaiting Approval" && (
                <div className="pt-4 border-t border-white/5">
                  <button
                    onClick={() => handleApproveCenter(selectedCenter.id)}
                    className="w-full bg-primary text-on-primary hover:bg-primary/95 font-bold text-xs uppercase tracking-wider py-3 rounded-lg shadow-lg cursor-pointer"
                  >
                    Approve Paper Release
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DistributionControl;
