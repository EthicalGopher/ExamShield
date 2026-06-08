import { Edit2, Archive, ChevronRight, Hash, Calendar, Clock, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { dbService } from "../../services/dbService";

interface Examination {
  id: string;
  title: string;
  code: string;
  subject_code: string;
  exam_date: string;
  duration: number;
  total_marks: number;
  instructions: string;
  status: string;
  theme_class: string;
  questions_count: number;
  assigned_teachers: number;
  completion_rate: number;
  total_expected_questions?: number;
}

export const ExamList = ({ onEditExam }: { onEditExam?: (examId: string) => void }) => {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Examination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const data = await dbService.getExaminations();
        setExams(data);
      } catch (err) {
        console.error("Failed to load exams:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  const onOpenExam = (examId: string) => {
    navigate(`/admin/examinations/${examId}`);
  };

  const onDeleteExam = async (examId: string, title: string) => {
    if (
      !window.confirm(
        `Are you sure you want to delete the examination "${title}"? This will also delete all its sections, questions, and assignments.`
      )
    )
      return;
    try {
      await dbService.deleteExamination(examId);
      const data = await dbService.getExaminations();
      setExams(data);
    } catch (err) {
      console.error("Failed to delete exam:", err);
      alert("Failed to delete examination.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-primary/10"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin"></div>
        </div>
      </div>
    );
  }

  if (exams.length === 0) {
    return (
      <div className="glass-panel p-16 rounded-3xl text-center flex flex-col items-center justify-center border border-outline-variant/15 max-w-xl mx-auto mt-8">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6">
          <Shield size={32} />
        </div>
        <h3 className="font-headline-md text-xl text-on-surface mb-2 font-bold">No Examinations Set</h3>
        <p className="text-on-surface-variant text-sm max-w-xs leading-relaxed">
          Create your first national exam paper to begin managing structure, structure logic, and teacher assignments.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
      {exams.map((exam) => {
        const isPrimary = exam.theme_class === "primary";

        // Dynamic theme configurations
        const themeColor = isPrimary ? "var(--primary)" : "var(--secondary)";
        const themeGlow = isPrimary ? "var(--accent-glow-primary)" : "var(--accent-glow-secondary)";
        
        // Status classes
        const getStatusStyles = (status: string) => {
          switch (status.toLowerCase()) {
            case "draft":
              return "border-amber-500/20 text-amber-500 bg-amber-500/10";
            case "under review":
              return "border-sky-500/20 text-sky-500 bg-sky-500/10";
            case "published":
            case "active":
            default:
              return "border-emerald-500/20 text-emerald-500 bg-emerald-500/10";
          }
        };

        return (
          <div
            key={exam.id}
            className="relative overflow-hidden rounded-2xl border transition-all duration-500 hover:-translate-y-2 bg-gradient-to-b from-surface/90 to-surface-container/60 dark:from-surface/50 dark:to-surface-container/30 border-outline-variant/15 hover:border-primary/45 shadow-xl hover:shadow-[0_20px_50px_rgba(124,58,237,0.1)] flex flex-col min-h-[400px] group"
          >
            {/* Corner Decorative Glow */}
            <div 
              className="absolute top-[-50px] right-[-50px] w-[150px] h-[150px] rounded-full blur-3xl opacity-0 group-hover:opacity-25 transition-opacity duration-700 pointer-events-none"
              style={{ backgroundColor: themeColor }}
            />
            
            {/* Subtle grid mesh overlay on hover */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.01)_1px,_transparent_1px)] bg-[size:16px_16px] opacity-30 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            {/* Asymmetric left accent bar */}
            <div 
              className="absolute left-0 top-0 bottom-0 w-[4px] transition-all duration-500 group-hover:w-[6px]"
              style={{ 
                background: `linear-gradient(to bottom, ${themeColor}, rgba(124, 58, 237, 0.2))`,
                boxShadow: `0 0 15px ${themeGlow}`
              }}
            />

            {/* Card Content */}
            <div className="p-6 md:p-8 flex-1 flex flex-col z-10 pl-8 md:pl-10">
              
              {/* Header: Subject + Status */}
              <div className="flex justify-between items-start gap-4 mb-4">
                <div className="flex items-center gap-2 text-xs text-on-surface-variant font-mono uppercase tracking-wider">
                  <div 
                    className="w-2.5 h-2.5 rounded-full flex items-center justify-center" 
                    style={{ backgroundColor: `${themeColor}20` }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: themeColor }} />
                  </div>
                  <span>{exam.subject_code || "General"}</span>
                </div>
                
                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border font-mono ${getStatusStyles(exam.status)}`}>
                  {exam.status}
                </span>
              </div>

              {/* Title */}
              <h3 className="font-headline-lg text-xl md:text-2xl text-on-surface font-extrabold tracking-tight group-hover:text-primary transition-colors duration-300 mb-2 leading-snug line-clamp-2">
                {exam.title}
              </h3>

              {/* Technical Code + Date Pill row */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6 text-xs text-on-surface-variant font-mono">
                <span className="flex items-center gap-1.5">
                  <Hash size={12} className="opacity-60" />
                  {exam.code}
                </span>
                <span className="w-1 h-1 rounded-full bg-outline-variant/60" />
                <span className="flex items-center gap-1.5">
                  <Calendar size={12} className="opacity-60" />
                  {exam.exam_date}
                </span>
                <span className="w-1 h-1 rounded-full bg-outline-variant/60" />
                <span className="flex items-center gap-1.5">
                  <Clock size={12} className="opacity-60" />
                  {exam.duration}m
                </span>
              </div>

              {/* Stats Box - Sleek Tech Modular Grid */}
              <div className="grid grid-cols-3 gap-2 mb-6 bg-surface-container/30 border border-outline-variant/10 p-4 rounded-xl relative overflow-hidden">
                <div className="flex flex-col">
                  <span className="text-[9px] text-on-surface-variant uppercase tracking-wider font-extrabold font-mono mb-1">
                    Questions
                  </span>
                  <div className="flex items-baseline text-on-surface">
                    <span className="text-lg font-bold font-mono">{exam.questions_count}</span>
                    <span className="text-[10px] text-on-surface-variant font-normal font-sans ml-0.5">/{exam.total_expected_questions || 100}</span>
                  </div>
                </div>

                <div className="flex flex-col border-l border-outline-variant/10 pl-4">
                  <span className="text-[9px] text-on-surface-variant uppercase tracking-wider font-extrabold font-mono mb-1">
                    Experts
                  </span>
                  <span className="text-lg font-bold font-mono text-on-surface">
                    {exam.assigned_teachers}
                  </span>
                </div>

                <div className="flex flex-col border-l border-outline-variant/10 pl-4">
                  <span className="text-[9px] text-on-surface-variant uppercase tracking-wider font-extrabold font-mono mb-1">
                    Progress
                  </span>
                  <span className="text-lg font-bold font-mono" style={{ color: themeColor }}>
                    {exam.completion_rate}%
                  </span>
                </div>
              </div>

              {/* Segmented sci-fi progress bar */}
              <div className="mt-auto pt-2">
                <div className="flex justify-between items-center mb-1.5 text-[10px] text-on-surface-variant font-mono uppercase tracking-wider">
                  <span>Compilation Progress</span>
                  <span className="font-bold" style={{ color: themeColor }}>{exam.completion_rate}%</span>
                </div>
                <div className="flex gap-1 w-full relative">
                  {Array.from({ length: 10 }).map((_, i) => {
                    const isActive = (exam.completion_rate / 10) > i;
                    const segmentGlow = isPrimary 
                      ? "0 0 8px rgba(195, 155, 250, 0.6)" 
                      : "0 0 8px rgba(255, 173, 227, 0.6)";

                    return (
                      <div
                        key={i}
                        className="h-1.5 flex-1 rounded-sm transition-all duration-500 ease-out"
                        style={{
                          backgroundColor: isActive ? themeColor : "rgba(124, 58, 237, 0.05)",
                          boxShadow: isActive ? segmentGlow : "none",
                          border: isActive ? `1px solid ${themeColor}` : "1px solid rgba(255, 255, 255, 0.02)"
                        }}
                      />
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Bottom Actions Footer */}
            <div className="bg-surface-container/40 dark:bg-surface-container/20 px-6 py-4 flex gap-3 border-t border-outline-variant/10 z-10 justify-between items-center pl-8 md:pl-10">
              <button
                onClick={() => onOpenExam(exam.id)}
                className="flex-1 gradient-bg text-white font-mono text-[10px] py-2.5 rounded-lg transition-all duration-300 uppercase tracking-widest font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-md hover:shadow-[0_0_20px_rgba(255,79,216,0.35)] hover:scale-[1.02]"
              >
                Open Exam
                <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
              </button>
              
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    onEditExam
                      ? onEditExam(exam.id)
                      : navigate("/admin/dashboard", { state: { editExamId: exam.id } })
                  }
                  className="w-9 h-9 flex items-center justify-center bg-surface-container border border-outline-variant/20 hover:border-primary/50 hover:bg-primary/10 rounded-lg text-on-surface-variant hover:text-primary transition-all duration-200 cursor-pointer shadow-sm"
                  title="Modify Exam"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => onDeleteExam(exam.id, exam.title)}
                  className="w-9 h-9 flex items-center justify-center bg-surface-container border border-outline-variant/20 hover:border-error/50 hover:bg-error/10 rounded-lg text-on-surface-variant hover:text-error transition-all duration-200 cursor-pointer shadow-sm"
                  title="Archive Exam"
                >
                  <Archive size={14} />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
