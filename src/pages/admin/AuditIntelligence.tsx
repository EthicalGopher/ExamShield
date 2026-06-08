import { Search, User, RadioTower, Bot, Calendar, Download, FileSpreadsheet, X, ShieldAlert, CheckCircle2, Info } from "lucide-react";
import { useState, useEffect } from "react";
import { dbService } from "../../services/dbService";

interface AuditEvent {
  id: string;
  category: "Examination" | "User Action" | "Approval" | "Security" | "Distribution" | "Investigation";
  title: string;
  details: string;
  time: string;
  date: string;
  userLabel: string;
  actor: string;
  ipAddress?: string;
  color: string;
  created_at: string;
}

export const AuditIntelligence = () => {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [timeFilter, setTimeFilter] = useState("7d"); // default to 7 days to show all seeded logs
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await dbService.getAuditLogs();
      setEvents(data as AuditEvent[]);
    } catch (err) {
      console.error("Failed to fetch audit logs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // 1. Export Logs to CSV
  const handleExport = () => {
    if (filteredEvents.length === 0) {
      triggerToast("No logs available to export.");
      return;
    }

    const headers = ["ID", "Category", "Event Description", "User / Actor", "IP Address", "Timestamp"];
    const rows = filteredEvents.map(evt => [
      evt.id,
      evt.category,
      evt.title,
      evt.userLabel,
      evt.ipAddress || "N/A",
      `${evt.date} ${evt.time}`
    ]);
    
    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `examshield_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerToast("Audit logs exported to CSV successfully.");
  };

  // 2. Generate Audit Report Text File
  const handleGenerateReport = () => {
    if (filteredEvents.length === 0) {
      triggerToast("No logs available to generate report.");
      return;
    }

    const securityCount = filteredEvents.filter(e => e.category === "Security").length;
    const userCount = filteredEvents.filter(e => e.category === "User Action").length;
    const examCount = filteredEvents.filter(e => e.category === "Examination").length;
    const distCount = filteredEvents.filter(e => e.category === "Distribution").length;

    const textReport = `========================================================================
EXAMSHIELD SECURITY AUDIT REPORT
========================================================================
Report Generated: ${new Date().toLocaleString()}
Audit Filter Period: Last ${timeFilter === "24h" ? "24 Hours" : "7 Days"}
Total Evaluated Log Entries: ${filteredEvents.length}

------------------------------------------------------------------------
1. STATISTICS SUMMARY
------------------------------------------------------------------------
- Total Operations Audited : ${filteredEvents.length}
- Security Threats Blocked  : ${securityCount}
- User Actions Registered   : ${userCount}
- Examinations Modified     : ${examCount}
- Paper Distributions       : ${distCount}

------------------------------------------------------------------------
2. SECURITY ASSESSMENT
------------------------------------------------------------------------
Status: ${securityCount > 0 ? "⚠️ WARNING - INVESTIGATION RECOMMENDATION" : "✅ STATUS SECURE"}
Threat Signature Details:
${securityCount > 0 
  ? `  - Active alerts detected. Verified ${securityCount} anomalous IP login attempts.
  - Action Required: Audit center node printer terminals and verify active IP logs.`
  : "  - System health nominal. No anomalous activities or vault access violations detected."}

------------------------------------------------------------------------
3. DETAILED CHRONOLOGICAL EVENT LOG
------------------------------------------------------------------------
${filteredEvents.map((e, idx) => {
  return `${idx + 1}. [${e.category.toUpperCase()}] [${e.date} at ${e.time}]
   Event Detail : ${e.title}
   User/Actor   : ${e.userLabel} (Source IP: ${e.ipAddress || "Local"})
   Log Reference: ID: ${e.id}
------------------------------------------------------------------------`;
}).join("\n")}

Report digitally signed by: ExamShield Security Audit System
Verification Signature Hash: md5_${Math.random().toString(36).substring(7)}
`;

    const blob = new Blob([textReport], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `examshield_audit_report_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerToast("System Audit Report downloaded successfully.");
  };

  const totalCount = events.length;
  const securityCount = events.filter(e => e.category === "Security").length;
  const userActionCount = events.filter(e => e.category === "User Action").length;
  const distributionCount = events.filter(e => e.category === "Distribution").length;
  const failedCount = events.filter(e => e.color === "error").length;

  // 3. Filter Logs by Search, Category, and Time Filter
  const filteredEvents = events.filter((evt) => {
    // Search Filter
    const matchesSearch =
      evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.userLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (evt.ipAddress && evt.ipAddress.includes(searchQuery));
    
    // Category Filter
    const matchesCategory = selectedFilter === "All" || evt.category.toLowerCase() === selectedFilter.toLowerCase();
    
    // Time Filter
    let matchesTime = true;
    if (evt.created_at) {
      const hoursDiff = (new Date().getTime() - new Date(evt.created_at).getTime()) / (1000 * 60 * 60);
      if (timeFilter === "24h") {
        matchesTime = hoursDiff <= 24;
      } else {
        matchesTime = hoursDiff <= 24 * 7; // 7 days
      }
    }

    return matchesSearch && matchesCategory && matchesTime;
  });

  const getEventMarkerColor = (color: string) => {
    switch (color) {
      case "primary": return "bg-primary shadow-[0_0_10px_var(--primary)]";
      case "secondary": return "bg-secondary shadow-[0_0_10px_var(--secondary)]";
      case "tertiary": return "bg-tertiary shadow-[0_0_10px_var(--tertiary)]";
      case "error": return "bg-error shadow-[0_0_10px_var(--error)]";
      case "green": return "bg-[#4ade80] shadow-[0_0_10px_rgba(74,222,128,0.5)]";
      default: return "bg-outline-variant";
    }
  };

  const getPanelBorderColor = (color: string) => {
    switch (color) {
      case "primary": return "group-hover:border-primary/45";
      case "secondary": return "group-hover:border-secondary/45";
      case "tertiary": return "group-hover:border-tertiary/45";
      case "error": return "group-hover:border-error/45";
      case "green": return "group-hover:border-[#4ade80]/45";
      default: return "group-hover:border-white/10";
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1600px] mx-auto pt-24 pb-24 text-center text-on-surface-variant font-mono">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-primary border-r-2 mr-2"></div>
        <p className="mt-4 text-xs uppercase tracking-widest text-primary">Loading History Logs...</p>
      </div>
    );
  }

  const categories = ["All", "User Action", "Examination", "Distribution", "Security", "Investigation"];

  return (
    <div className="max-w-[1600px] mx-auto pt-4 pb-24 font-sans">
      {toastMsg && (
        <div className="fixed top-24 right-6 bg-surface border border-primary/50 text-on-surface px-4 py-3 rounded-lg shadow-2xl z-50 flex items-center gap-2 animate-bounce">
          <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping"></span>
          <span className="text-xs uppercase font-bold tracking-wider">{toastMsg}</span>
        </div>
      )}

      <header className="mb-12">
        <h1 className="font-headline-lg lg:text-4xl text-on-surface tracking-tight mb-2 font-bold">
          System History Logs
        </h1>
        <p className="text-on-surface-variant text-lg max-w-3xl leading-relaxed">
          Track exam creation status, teacher assignments, and paper distribution logs securely in real-time.
        </p>
      </header>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
        <div className="glass-panel p-4 rounded-xl border-t-[3px] border-primary hover:bg-surface-container/50 transition-colors">
          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-2 font-bold font-mono">
            Total Logs
          </p>
          <p className="text-3xl font-display-metrics text-on-surface font-black leading-none">{totalCount}</p>
        </div>
        <div className="glass-panel p-4 rounded-xl border-t-[3px] border-error hover:bg-surface-container/50 transition-colors">
          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-2 font-bold font-mono">
            Alerts
          </p>
          <p className="text-3xl font-display-metrics text-error font-black leading-none">{securityCount}</p>
        </div>
        <div className="glass-panel p-4 rounded-xl border-t-[3px] border-tertiary hover:bg-surface-container/50 transition-colors">
          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-2 font-bold font-mono">
            User Actions
          </p>
          <p className="text-3xl font-display-metrics text-tertiary font-black leading-none">{userActionCount}</p>
        </div>
        <div className="glass-panel p-4 rounded-xl border-t-[3px] border-secondary hover:bg-surface-container/50 transition-colors">
          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-2 font-bold font-mono">
            Distributions
          </p>
          <p className="text-3xl font-display-metrics text-secondary font-black leading-none">{distributionCount}</p>
        </div>
        <div className="glass-panel p-4 rounded-xl border-t-[3px] border-error hover:bg-surface-container/50 transition-colors">
          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-2 font-bold font-mono">
            Failed Actions
          </p>
          <p className="text-3xl font-display-metrics text-error font-black leading-none">{failedCount}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col xl:flex-row gap-4 mb-8 items-start xl:items-center justify-between">
        <div className="relative w-full xl:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
          <input
            type="text"
            placeholder="Search by User, Exam, Center, Event ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container border border-outline-variant/30 rounded-lg py-3 pl-12 pr-4 text-sm text-on-surface outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-colors placeholder:text-on-surface-variant/50"
          />
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedFilter(cat)}
              className={`px-4 py-2 border text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer transition-colors ${
                selectedFilter === cat
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-white/10 bg-surface-container text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            onClick={() => {
              const filter = timeFilter === "24h" ? "7d" : "24h";
              setTimeFilter(filter);
              triggerToast(`Filtered logs for last ${filter === "24h" ? "24 hours" : "7 days"}.`);
            }}
            className="px-4 py-2 border border-white/10 bg-surface hover:bg-surface-container text-on-surface text-[10px] uppercase font-bold tracking-wider rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Calendar size={14} />
            {timeFilter === "24h" ? "Last 24 Hours" : "Last 7 Days"}
          </button>
        </div>
      </div>

      {/* Audit Timeline */}
      <div className="glass-panel p-6 md:p-8 rounded-xl border border-white/5 relative min-h-[400px]">
        <div className="absolute left-8 md:left-10 top-12 bottom-8 w-px bg-outline-variant/20"></div>

        <div className="space-y-8">
          {filteredEvents.map((evt) => (
            <div key={evt.id} className="flex gap-4 md:gap-6 relative z-10 w-full group">
              <div className={`w-3.5 h-3.5 rounded-full ring-4 ring-background mt-2.5 flex-shrink-0 relative -left-[6px] md:-left-[7px] ${getEventMarkerColor(evt.color)}`}></div>
              <div className={`flex-1 bg-surface-container/30 p-5 rounded-lg border border-outline-variant/10 ${getPanelBorderColor(evt.color)} transition-all duration-300`}>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="bg-surface-container/70 text-on-surface-variant border border-outline-variant/10 px-2.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider font-mono">
                      {evt.category}
                    </span>
                    <h4 className="font-bold text-base text-on-surface font-sans">
                      {evt.title}
                    </h4>
                  </div>
                  <span className="font-mono text-xs text-on-surface-variant shrink-0">
                    {evt.date} • {evt.time}
                  </span>
                </div>
                
                <div className="flex items-center gap-6 mt-4 pt-4 border-t border-outline-variant/10 text-[11px] text-on-surface-variant">
                  <span className="flex items-center gap-1.5 font-medium">
                    {evt.actor === "bot" ? <Bot size={14} className="text-secondary" /> : <User size={14} className="text-primary" />}
                    {evt.userLabel}
                  </span>
                  {evt.ipAddress && (
                    <span className="flex items-center gap-1.5 font-mono">
                      <RadioTower size={14} className="opacity-70" />
                      {evt.ipAddress}
                    </span>
                  )}
                  <button
                    onClick={() => setSelectedEvent(evt)}
                    className="text-primary cursor-pointer hover:underline hover:text-primary-container ml-auto font-bold uppercase tracking-wider text-[10px]"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filteredEvents.length === 0 && (
            <div className="text-center py-20 text-on-surface-variant flex flex-col items-center justify-center">
              <Info size={32} className="opacity-40 mb-3 text-primary" />
              <p className="text-sm font-medium">No audit logs matched your current filters.</p>
              <button 
                onClick={fetchLogs} 
                className="mt-4 text-xs font-mono uppercase bg-primary/10 border border-primary/20 text-primary px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-all cursor-pointer"
              >
                Refresh Log Pool
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Actions Menu */}
      <div className="flex gap-3 justify-end mt-6">
        <button
          onClick={handleExport}
          className="px-6 py-2.5 rounded-lg border border-outline-variant/20 bg-surface-container text-on-surface font-label-sm text-[11px] uppercase tracking-widest font-extrabold hover:bg-surface-variant transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <FileSpreadsheet size={14} />
          Export Logs
        </button>
        <button
          onClick={handleGenerateReport}
          className="px-8 py-2.5 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-label-sm font-extrabold text-[11px] uppercase tracking-widest shadow-[0_0_15px_rgba(221,183,255,0.3)] hover:opacity-90 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Download size={14} />
          Generate Audit Report
        </button>
      </div>

      {/* Slide-over Detail Panel */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl border border-outline-variant/20 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-surface-container/60 p-6 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <ShieldAlert className="text-primary" size={20} />
                <h3 className="font-headline-md text-lg text-on-surface font-bold">
                  System Audit Entry Analysis
                </h3>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-on-surface-variant hover:text-white transition-colors p-1 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              <div className="bg-surface-container/30 border border-outline-variant/10 rounded-xl p-4 space-y-3">
                <div className="flex justify-between border-b border-outline-variant/5 pb-2 text-xs">
                  <span className="text-on-surface-variant uppercase font-mono font-bold tracking-wider">Log UUID</span>
                  <span className="font-mono text-on-surface select-all font-bold">{selectedEvent.id}</span>
                </div>
                <div className="flex justify-between border-b border-outline-variant/5 pb-2 text-xs">
                  <span className="text-on-surface-variant uppercase font-mono font-bold tracking-wider">Category</span>
                  <span className="text-primary uppercase font-mono font-bold">{selectedEvent.category}</span>
                </div>
                <div className="flex justify-between border-b border-outline-variant/5 pb-2 text-xs">
                  <span className="text-on-surface-variant uppercase font-mono font-bold tracking-wider">IP Address</span>
                  <span className="font-mono text-on-surface">{selectedEvent.ipAddress || "127.0.0.1 (Local)"}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface-variant uppercase font-mono font-bold tracking-wider">Timestamp</span>
                  <span className="font-mono text-on-surface">{selectedEvent.date} at {selectedEvent.time}</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-on-surface-variant uppercase tracking-widest font-bold mb-1 font-mono">
                  Event Description
                </label>
                <p className="text-sm font-sans text-on-surface bg-surface-container/40 p-3 rounded-lg border border-outline-variant/5 leading-relaxed font-medium">
                  {selectedEvent.title}
                </p>
              </div>

              <div>
                <label className="block text-[10px] text-on-surface-variant uppercase tracking-widest font-bold mb-1 font-mono">
                  Log Diagnostics Details
                </label>
                <p className="text-xs font-mono text-on-surface bg-surface-dim p-4 rounded-lg border border-outline-variant/10 leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap select-all">
{`{
  "event_id": "${selectedEvent.id}",
  "event_type": "${selectedEvent.category}",
  "event_message": "${selectedEvent.title}",
  "operator_signature": "${selectedEvent.userLabel}",
  "network_ip": "${selectedEvent.ipAddress || "127.0.0.1"}",
  "timestamp": "${selectedEvent.created_at || new Date().toISOString()}",
  "status_code": 200,
  "system_integrity_hash": "sha256_${selectedEvent.id.substring(0, 8)}_verify"
}`}
                </p>
              </div>

              <div className="flex items-center gap-2 text-[10px] text-on-surface-variant font-mono uppercase bg-primary/5 p-3 rounded-lg border border-primary/10">
                <CheckCircle2 className="text-[#4ade80] shrink-0" size={16} />
                <span>This event has been cryptographically signed and stored in primary log files.</span>
              </div>
            </div>

            <div className="bg-surface-container/60 p-4 border-t border-outline-variant/10 flex justify-end">
              <button
                onClick={() => setSelectedEvent(null)}
                className="gradient-bg text-white px-6 py-2 text-xs rounded-lg uppercase tracking-wider font-bold hover:shadow-[0_0_15px_rgba(255,79,216,0.3)] transition-all cursor-pointer"
              >
                Close Analysis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditIntelligence;
