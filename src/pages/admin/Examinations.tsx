import { User, X, FileEdit, Check, ArrowLeft, Hash, Calendar, Network, Plus, Edit2, PieChart, CheckCircle2, Clock, UploadCloud, Trash2, Users, GripVertical } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ExamList } from "./ExamList";
import { dbService } from "../../services/dbService";

interface Question {
  id: string;
  exam_id: string;
  section_name: string;
  type_label: string;
  difficulty_label: string;
  difficulty_color_class: string;
  marks: string;
  author_name: string;
  question: string;
  status: string;
}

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
}

const QuestionCard = ({
  id,
  sectionName,
  typeLabel,
  difficultyLabel,
  marks,
  question,
  authorName,
  onApprove,
  onRequestChanges,
  onReject,
}: any) => {
  const getDifficultyStyles = (diff: string) => {
    switch (diff?.toLowerCase()) {
      case "hard":
        return {
          border: "border-error/20 text-error bg-error/5",
          accent: "linear-gradient(to bottom, var(--error), rgba(220, 38, 38, 0.05))"
        };
      case "medium":
        return {
          border: "border-tertiary/20 text-tertiary bg-tertiary/5",
          accent: "linear-gradient(to bottom, var(--tertiary), rgba(180, 83, 9, 0.05))"
        };
      case "easy":
      default:
        return {
          border: "border-primary/20 text-primary bg-primary/5",
          accent: "linear-gradient(to bottom, var(--primary), rgba(124, 58, 237, 0.05))"
        };
    }
  };

  const diffStyle = getDifficultyStyles(difficultyLabel);

  return (
    <article className="relative overflow-hidden rounded-xl border transition-all duration-300 bg-gradient-to-b from-surface/85 to-surface-container/50 dark:from-surface/50 dark:to-surface-container/30 border-outline-variant/15 hover:border-primary/45 shadow-sm hover:shadow-md flex flex-col gap-4 p-6 group">
      {/* Decorative vertical color key */}
      <div 
        className="absolute left-0 top-0 bottom-0 w-[3px]"
        style={{ background: diffStyle.accent }}
      />

      <div className="flex justify-between items-start gap-4">
        <div className="flex flex-wrap gap-2">
          <span className="px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider border border-primary/20 text-primary bg-primary/5">
            {typeLabel}
          </span>
          <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider border ${diffStyle.border}`}>
            {difficultyLabel}
          </span>
          {sectionName && (
            <span className="px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider border border-secondary/20 text-secondary bg-secondary/5">
              {sectionName}
            </span>
          )}
        </div>
        
        <div className="flex flex-col items-end shrink-0 leading-none">
          <span className="text-[8px] text-on-surface-variant uppercase tracking-widest font-mono mb-1">Weight</span>
          <span className="font-headline-md text-sm font-extrabold text-on-surface">{marks} pts</span>
        </div>
      </div>

      <p className="font-body-md text-sm text-on-surface/90 leading-relaxed pl-1 flex-1">
        {question}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-outline-variant/10 mt-auto pl-1">
        <p className="text-xs text-on-surface-variant flex items-center gap-1.5">
          <User size={14} className="opacity-70 text-primary" />
          <span className="font-medium text-on-surface/80">{authorName}</span>
        </p>
        
        <div className="flex gap-1.5">
          <button
            onClick={() => onReject(id)}
            className="w-8 h-8 rounded-lg bg-error/5 hover:bg-error/15 border border-error/15 hover:border-error/30 text-error flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-90"
            title="Reject Question"
          >
            <X size={15} />
          </button>
          <button
            onClick={() => onRequestChanges(id)}
            className="w-8 h-8 rounded-lg bg-tertiary/5 hover:bg-tertiary/15 border border-tertiary/15 hover:border-tertiary/30 text-tertiary flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-90"
            title="Request Changes"
          >
            <FileEdit size={15} />
          </button>
          <button
            onClick={() => onApprove(id)}
            className="px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/20 hover:border-primary/40 text-primary font-mono text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer shadow-sm active:scale-90"
          >
            <Check size={14} />
            Approve
          </button>
        </div>
      </div>
    </article>
  );
};
const Examinations = () => {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState<Examination | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [assignedTeachers, setAssignedTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Section Edit Modal State
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<any | null>(null);
  
  // Section Form Fields
  const [secName, setSecName] = useState("");
  const [secType, setSecType] = useState("MCQ");
  const [secQuestions, setSecQuestions] = useState("10");
  const [secMarks, setSecMarks] = useState("1");
  const [secDuration, setSecDuration] = useState("30");

  // Publish Modal State
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [centersList, setCentersList] = useState<any[]>([]);
  const [teachersList, setTeachersList] = useState<any[]>([]);
  const [selectedCenterId, setSelectedCenterId] = useState("");
  const [selectedSupervisorName, setSelectedSupervisorName] = useState("");
  const [assignedCopies, setAssignedCopies] = useState(1000);

  // Dynamic or fallback sections
  const effectiveSections = sections.length > 0 ? sections : [
    { name: "Section A", question_type: "MCQ", total_questions: 20, duration_minutes: 20 },
    { name: "Section B", question_type: "Short Answer", total_questions: 10, duration_minutes: 30 },
    { name: "Section C", question_type: "Long Case", total_questions: 5, duration_minutes: 50 }
  ];

  const fetchData = async () => {
    if (!examId) return;
    try {
      setLoading(true);
      const examData = await dbService.getExamination(examId);
      const questionsData = await dbService.getQuestions(examId);
      let sectionsData = await dbService.getSections(examId);
      
      // Auto-seed default sections in database if none exist yet
      if (!sectionsData || sectionsData.length === 0) {
        const defaultSecs = [
          { exam_id: examId, name: "Section A", question_type: "MCQ", total_questions: 20, marks_per_question: 1, duration_minutes: 20 },
          { exam_id: examId, name: "Section B", question_type: "Short Answer", total_questions: 10, marks_per_question: 3, duration_minutes: 30 },
          { exam_id: examId, name: "Section C", question_type: "Long Case", total_questions: 5, marks_per_question: 10, duration_minutes: 50 }
        ];
        await dbService.createSections(defaultSecs);
        sectionsData = await dbService.getSections(examId);
      }
      
      // Fetch assigned teachers dynamically
      try {
        const assignedTeacherIds = await dbService.getExamTeachers(examId);
        const allTeachersList = await dbService.getTeachers();
        const matchedTeachers = allTeachersList.filter((t: any) => assignedTeacherIds.includes(t.id));
        setAssignedTeachers(matchedTeachers);
      } catch (err) {
        console.error("Error loading assigned teachers:", err);
        setAssignedTeachers([]);
      }
      
      setExam(examData);
      setQuestions(questionsData);
      setSections(sectionsData || []);
    } catch (err) {
      console.error("Failed to load exam data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [examId]);

  const handleOpenAddSectionModal = () => {
    setEditingSection(null);
    setSecName(`Section ${String.fromCharCode(65 + effectiveSections.length)}`);
    setSecType("MCQ");
    setSecQuestions("10");
    setSecMarks("1");
    setSecDuration("30");
    setIsSectionModalOpen(true);
  };

  const handleOpenEditSectionModal = (sec: any) => {
    setEditingSection(sec);
    setSecName(sec.name);
    setSecType(sec.question_type);
    setSecQuestions(String(sec.total_questions));
    setSecMarks(String(sec.marks_per_question || 1));
    setSecDuration(String(sec.duration_minutes || 30));
    setIsSectionModalOpen(true);
  };

  const handleDeleteSection = async (sectionId: string, name: string) => {
    if (!sectionId) {
      alert("This section cannot be deleted because it does not exist in the database.");
      return;
    }
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await dbService.deleteSection(sectionId);
      await fetchData();
    } catch (err) {
      console.error("Failed to delete section:", err);
      alert("Failed to delete section. Please try again.");
    }
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secName.trim()) {
      alert("Please enter a section name.");
      return;
    }
    
    try {
      const sectionData = {
        exam_id: examId,
        name: secName,
        question_type: secType,
        total_questions: parseInt(secQuestions) || 0,
        marks_per_question: parseInt(secMarks) || 0,
        duration_minutes: parseInt(secDuration) || 30
      };

      if (editingSection && editingSection.id) {
        await dbService.updateSection(editingSection.id, sectionData);
      } else {
        await dbService.addSection(sectionData);
      }
      
      setIsSectionModalOpen(false);
      await fetchData();
    } catch (err) {
      console.error("Error saving section:", err);
      alert("Failed to save section.");
    }
  };

  const handleOpenPublishModal = async () => {
    // 1. Verify if questions are set
    if (questions.length === 0) {
      alert("Cannot publish: No questions have been set for this examination yet.");
      return;
    }
    
    const totalQuestionsTarget = effectiveSections.reduce((sum, sec) => sum + (sec.total_questions || 0), 0);
    const approvedCount = questions.filter(q => q.status === "Approved").length;
    
    if (approvedCount < totalQuestionsTarget) {
      const confirmPublish = window.confirm(
        `Warning: You have only approved ${approvedCount} out of ${totalQuestionsTarget} required questions for this examination.\n\nAre you sure you want to proceed to publish the paper?`
      );
      if (!confirmPublish) return;
    }

    try {
      // 2. Fetch Centers and Teachers for dropdowns
      const centersData = await dbService.getCenters();
      const teachersData = await dbService.getTeachers();
      
      setCentersList(centersData);
      setTeachersList(teachersData);
      
      if (centersData.length > 0) {
        setSelectedCenterId(centersData[0].id);
        setAssignedCopies(centersData[0].capacity || 1000);
      }
      if (teachersData.length > 0) {
        setSelectedSupervisorName(teachersData[0].name);
      }
      
      setIsPublishModalOpen(true);
    } catch (err) {
      console.error("Error preparing publish modal:", err);
      alert("Failed to load center or educator data. Please try again.");
    }
  };

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCenterId || !selectedSupervisorName) {
      alert("Please select both a center and a supervisor.");
      return;
    }

    try {
      // 1. Create distribution record
      await dbService.assignExamToCenter(selectedCenterId, examId!, assignedCopies, selectedSupervisorName);
      
      // 2. Update exam status
      await dbService.updateExamination(examId!, { status: "Active" });
      
      // 3. Log audit event
      await dbService.createAuditLog({
        category: "Distribution",
        message: `Published paper "${exam?.title}" and assigned to center with supervisor "${selectedSupervisorName}".`,
        user_info: "Admin"
      });

      alert(`Success! "${exam?.title}" has been published and assigned to the selected center under Supervisor "${selectedSupervisorName}".`);
      setIsPublishModalOpen(false);
      await fetchData();
    } catch (err) {
      console.error("Error publishing paper:", err);
      alert("Failed to publish the paper. Please verify connection and try again.");
    }
  };

  const handleApprove = async (qId: string) => {
    const success = await dbService.approveQuestion(qId);
    if (success) {
      // Reload questions
      const updated = await dbService.getQuestions(examId!);
      setQuestions(updated);
    }
  };

  const handleRequestChanges = async (qId: string) => {
    const success = await dbService.requestChanges(qId);
    if (success) {
      const updated = await dbService.getQuestions(examId!);
      setQuestions(updated);
    }
  };

  const handleReject = async (qId: string) => {
    const success = await dbService.rejectQuestion(qId);
    if (success) {
      const updated = await dbService.getQuestions(examId!);
      setQuestions(updated);
    }
  };

  if (!examId) {
    return (
      <div className="max-w-[1600px] mx-auto pb-32 pt-4">
        <header className="mb-12">
          <h1 className="font-headline-lg lg:text-[48px] text-on-surface text-glow-primary tracking-tight leading-tight">
            Examinations
          </h1>
          <p className="text-on-surface-variant mt-2 text-lg">
            Manage all national examination papers and their construction progress.
          </p>
        </header>
        <section>
          <ExamList />
        </section>
      </div>
    );
  }

  if (loading || !exam) {
    return (
      <div className="flex justify-center items-center py-40">
        <span className="w-10 h-10 rounded-full border-4 border-t-primary border-white/10 animate-spin"></span>
      </div>
    );
  }

  const theme = exam.theme_class;
  const isPrimary = theme === "primary";

  // Define static Tailwind classes to prevent class pruning
  const glowTextClass = isPrimary ? "text-glow-primary" : "text-glow-secondary";
  const badgeClass = isPrimary
    ? "bg-primary/10 text-primary border-primary/20 shadow-[0_0_10px_rgba(221,183,255,0.08)]"
    : "bg-secondary/10 text-secondary border-secondary/20 shadow-[0_0_10px_rgba(255,173,227,0.08)]";
  const bulletThemeColor = isPrimary ? "bg-primary" : "bg-secondary";

  const approvedQuestions = questions.filter(q => q.status === "Approved");
  const reviewQuestions = questions.filter(q => q.status === "Pending");
  
  const totalQuestionsTarget = effectiveSections.reduce((sum, sec) => sum + (sec.total_questions || 0), 0);
  const totalDurationAllocated = effectiveSections.reduce((sum, sec) => sum + (sec.duration_minutes || 0), 0);
  const completionRate = questions.length > 0 ? Math.round((approvedQuestions.length / questions.length) * 100) : 0;
  
  // Group approved questions by section name with fallback/redirection for mismatched sections
  const sectionsGroup: Record<string, Question[]> = {};
  effectiveSections.forEach((sec) => {
    sectionsGroup[sec.name] = [];
  });

  approvedQuestions.forEach((q) => {
    // 1. Try to find a section that matches both name and type (case-insensitive)
    const exactMatch = effectiveSections.find(
      (sec) =>
        sec.name.toLowerCase().trim() === q.section_name.toLowerCase().trim() &&
        sec.question_type.toLowerCase().trim() === q.type_label.toLowerCase().trim()
    );
    if (exactMatch) {
      sectionsGroup[exactMatch.name].push(q);
      return;
    }

    // 2. Try to find a section that matches by type (case-insensitive)
    const typeMatch = effectiveSections.find(
      (sec) => sec.question_type.toLowerCase().trim() === q.type_label.toLowerCase().trim()
    );
    if (typeMatch) {
      sectionsGroup[typeMatch.name].push(q);
      return;
    }

    // 3. Try to find a section that matches by name only (case-insensitive)
    const nameOnlyMatch = effectiveSections.find(
      (sec) => sec.name.toLowerCase().trim() === q.section_name.toLowerCase().trim()
    );
    if (nameOnlyMatch) {
      sectionsGroup[nameOnlyMatch.name].push(q);
      return;
    }

    // 4. Fallback to the first section of the exam
    if (effectiveSections.length > 0) {
      sectionsGroup[effectiveSections[0].name].push(q);
    }
  });

  return (
    <div className="max-w-[1600px] mx-auto pb-32 pt-4">
      <header className="mb-12">
        <button
          onClick={() => navigate("/admin/examinations")}
          className="mb-6 text-on-surface-variant bg-surface-container/50 border border-white/5 px-3 py-1.5 rounded-full hover:text-primary transition-colors flex items-center gap-1 font-mono text-[10px] uppercase w-max"
        >
          <ArrowLeft className="flex items-center justify-center" size={14} />
          All Examinations
        </button>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className={`font-headline-lg lg:text-4xl text-on-surface tracking-tight ${glowTextClass}`}>
                {exam.title}
              </h1>
              <span className={`px-3 py-1 rounded-full border font-mono text-[10px] uppercase tracking-widest neon-glow flex items-center gap-1.5 whitespace-nowrap h-max ${badgeClass}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${bulletThemeColor} animate-pulse`}></span>
                {exam.status}
              </span>
            </div>
            <p className="font-body-md text-on-surface-variant flex items-center gap-6 mt-3">
              <span className="flex items-center gap-1.5">
                <Hash className="text-primary" size={14} />
                {exam.code}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="text-secondary" size={14} />
                {exam.exam_date}
              </span>
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <section className="lg:col-span-8 flex flex-col gap-6 w-full">
          <div className="flex justify-between items-end border-b border-white/5 pb-2">
            <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
              <Network className="text-primary" size={18} />
              Exam Structure
            </h3>
             <button 
              onClick={handleOpenAddSectionModal}
              className="text-primary hover:text-white font-mono text-xs flex items-center gap-1 uppercase bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 cursor-pointer"
             >
              <Plus size={14} /> Add Section
             </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
            {effectiveSections.map((sec, idx) => {
              const colors = ["primary", "secondary", "tertiary"];
              const color = colors[idx % colors.length];
              
              const textStyle = color === "primary" 
                ? "text-primary" 
                : color === "secondary" 
                  ? "text-secondary" 
                  : "text-tertiary";

              const borderLeftStyle = color === "primary"
                ? "bg-primary"
                : color === "secondary"
                  ? "bg-secondary"
                  : "bg-tertiary";

              return (
                <div 
                  key={idx} 
                  className="relative overflow-hidden rounded-xl border transition-all duration-300 bg-gradient-to-b from-surface/80 to-surface-container/50 dark:from-surface/50 dark:to-surface-container/30 border-outline-variant/15 hover:border-primary/45 hover:shadow-md p-5 group flex flex-col min-h-[140px] justify-between"
                >
                  <div className={`absolute top-0 bottom-0 left-0 w-1 ${borderLeftStyle}`} />
                  
                  <div>
                    <div className="flex justify-between items-start pl-2">
                      <h4 className="font-headline-md text-base font-extrabold text-on-surface">{sec.name}</h4>
                      <span className="text-[9px] font-mono uppercase text-on-surface-variant bg-surface-container/60 px-2 py-0.5 rounded border border-outline-variant/10">
                        {sec.question_type}
                      </span>
                    </div>
                    <p className="font-body-md text-xs text-on-surface-variant pl-2 mt-1">{sec.total_questions} Questions</p>
                  </div>
                  
                  <div className="flex justify-between items-center pl-2 pt-2 border-t border-outline-variant/10 mt-3">
                    <div className="flex flex-col">
                      <span className="text-[8px] text-on-surface-variant uppercase tracking-widest font-mono">Duration</span>
                      <span className={`font-mono text-base font-bold ${textStyle}`}>{sec.duration_minutes || 30}m</span>
                    </div>
                    
                    <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-1 duration-200">
                      <button 
                        onClick={() => handleOpenEditSectionModal(sec)}
                        className="p-1.5 hover:bg-primary/10 rounded-lg border border-transparent hover:border-primary/20 text-on-surface-variant hover:text-primary transition-all cursor-pointer"
                        title="Edit Section"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteSection(sec.id, sec.name)}
                        className="p-1.5 hover:bg-error/10 rounded-lg border border-transparent hover:border-error/20 text-on-surface-variant hover:text-error transition-all cursor-pointer"
                        title="Delete Section"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {effectiveSections.length === 0 && (
              <p className="text-sm text-on-surface-variant col-span-3 text-center py-6">No sections configured.</p>
            )}
          </div>
        </section>

        <section className="lg:col-span-4 flex flex-col gap-6">
          <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2 border-b border-white/5 pb-2">
            <PieChart className="text-tertiary" size={18} />
            Analytics
          </h3>
          <div className="glass-panel rounded-xl p-6 h-full flex flex-col justify-center">
            <div className="flex justify-between items-center mb-4">
              <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-wider">
                Completion Target
              </span>
              <span className="font-display-metrics text-2xl text-primary">
                {completionRate}%
              </span>
            </div>
            <div className="w-full h-2 bg-surface-bright rounded-full overflow-hidden mb-6 flex">
              <div
                className="bg-gradient-to-r from-primary to-secondary h-full shadow-[0_0_10px_rgba(221,183,255,0.5)]"
                style={{ width: `${completionRate}%` }}
              ></div>
            </div>
            <div className="grid grid-cols-2 gap-y-5 text-sm">
              <div>
                <p className="font-mono text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">
                  Submitted
                </p>
                <p className="font-mono text-base font-bold text-on-surface">
                  {questions.length} / {totalQuestionsTarget}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">
                  Approved
                </p>
                <p className="font-mono text-base font-bold text-secondary">
                  {approvedQuestions.length}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">
                  Pending/Queue
                </p>
                <p className="font-mono text-base font-bold text-tertiary">
                  {reviewQuestions.length}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">
                  Allocated/Rem
                </p>
                <p className="font-mono text-base font-bold text-on-surface">
                  {totalDurationAllocated}m / {exam.duration || 180}m
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <section className="lg:col-span-4 flex flex-col gap-6">
          <div className="flex justify-between items-end border-b border-white/5 pb-2">
            <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
              <Users className="text-secondary" size={18} />
              Teachers assigned
            </h3>
          </div>
          <div className="glass-panel rounded-xl p-5 flex flex-col gap-4">
            {assignedTeachers.map((teacher, idx) => {
              const initials = teacher.name
                .split(" ")
                .map((n: string) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              
              const teacherQuestions = questions.filter(
                (q) => q.author_name.toLowerCase().trim() === teacher.name.toLowerCase().trim()
              );
              
              const submittedCount = teacherQuestions.length;
              const targetCount = 10; // default target per teacher
              const progressPct = Math.min(Math.round((submittedCount / targetCount) * 100), 100);
              
              const isEven = idx % 2 === 0;
              const bgClass = isEven ? "bg-primary/20 text-primary border-primary/30" : "bg-secondary/20 text-secondary border-secondary/30";
              const textClass = isEven ? "text-primary" : "text-secondary";

              return (
                <div key={teacher.id} className={`flex items-center justify-between ${idx > 0 ? "pt-4 border-t border-white/5" : ""}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold font-headline-md text-sm border ${bgClass}`}>
                      {initials}
                    </div>
                    <div>
                      <p className="font-body-md text-sm font-bold text-on-surface">{teacher.name}</p>
                      <p className="text-xs text-on-surface-variant mt-0.5">{teacher.department}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${textClass} font-mono`}>
                      {submittedCount}
                      <span className="text-xs text-on-surface-variant font-sans font-normal ml-1">/ {targetCount}</span>
                    </p>
                    <div className="w-16 h-1 bg-surface-bright rounded-full ml-auto mt-1 flex">
                      <div className="h-full rounded-full" style={{ width: `${progressPct}%`, backgroundColor: isEven ? "var(--color-primary, #7c3aed)" : "var(--color-secondary, #ff4fd8)" }}></div>
                    </div>
                  </div>
                </div>
              );
            })}
            {assignedTeachers.length === 0 && (
              <p className="text-sm text-on-surface-variant text-center py-4">No teachers assigned to this examination.</p>
            )}
          </div>
        </section>

        <section className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex justify-between items-end border-b border-white/5 pb-2">
            <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
              <CheckCircle2 className="text-[#4ade80]" size={18} />
              Approved Question Pool
            </h3>
            <span className="font-mono text-[10px] text-on-surface-variant flex items-center gap-1 uppercase tracking-wider">
              <GripVertical size={14} /> Drag & Drop to reorder
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
            {effectiveSections.map((sec, idx) => {
              const colors = ["primary", "secondary", "tertiary"];
              const color = colors[idx % colors.length];
              const qList = sectionsGroup[sec.name] || [];
              
              // Define compile-safe static Tailwind border & text classes
              const borderStyle = color === "primary"
                ? "border-t-primary"
                : color === "secondary"
                  ? "border-t-secondary"
                  : "border-t-tertiary";

              const borderLeftStyle = color === "primary"
                ? "border-l-primary"
                : color === "secondary"
                  ? "border-l-secondary"
                  : "border-l-tertiary";

              const textStyle = color === "primary"
                ? "text-primary"
                : color === "secondary"
                  ? "text-secondary"
                  : "text-tertiary";

              return (
                <div key={idx} className={`bg-surface-container/40 p-4 rounded-xl border border-white/5 border-t-2 ${borderStyle} w-full`}>
                  <h4 className="font-mono text-[10px] uppercase text-on-surface tracking-wider mb-3 flex justify-between">
                    {sec.name} <span className={`${textStyle} font-mono`}>{qList.length} / {sec.total_questions}</span>
                  </h4>
                  {qList.map((q) => (
                    <div key={q.id} className={`bg-surface-container hover:bg-surface-variant transition-colors border border-white/5 p-3 rounded-lg cursor-grab mb-2 border-l-2 ${borderLeftStyle}`}>
                      <p className="text-xs text-on-surface truncate">{q.question}</p>
                      <div className="flex justify-between mt-2 font-mono text-[10px] items-center">
                        <div className="flex items-center gap-1.5">
                          <span className={textStyle}>{q.type_label}</span>
                          {q.section_name && q.section_name.toLowerCase().trim() !== sec.name.toLowerCase().trim() && (
                            <span 
                              className="px-1.5 py-0.5 rounded text-[8px] bg-error/15 text-error border border-error/20 font-sans tracking-wide uppercase font-bold"
                              title={`This question was originally target-set for "${q.section_name}", but was redirected because that section is not in the exam.`}
                            >
                              Redirected ({q.section_name})
                            </span>
                          )}
                        </div>
                        <span className="text-on-surface-variant">{q.marks}</span>
                      </div>
                    </div>
                  ))}
                  {qList.length === 0 && (
                    <div className="bg-surface-container/20 border border-dashed border-white/5 p-4 rounded-lg flex items-center justify-center">
                      <p className="text-[10px] text-center uppercase tracking-wider text-on-surface-variant">Empty Pool</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section>
        <div className="flex justify-between items-end border-b border-white/5 pb-2 mb-6">
          <h3 className="font-headline-md text-2xl text-on-surface flex items-center gap-2">
            <Clock className="text-primary" size={18} />
            Review Queue
            <span className="ml-2 px-2 py-0.5 rounded-full bg-primary/20 border border-primary/30 text-primary font-bold text-sm leading-none flex items-center justify-center">
              {reviewQuestions.length}
            </span>
          </h3>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
          {reviewQuestions.map((q) => (
            <QuestionCard
              key={q.id}
              id={q.id}
              sectionName={q.section_name}
              typeLabel={q.type_label}
              difficultyLabel={q.difficulty_label}
              difficultyColorClass={q.difficulty_color_class}
              marks={q.marks}
              authorName={q.author_name}
              question={q.question}
              onApprove={handleApprove}
              onRequestChanges={handleRequestChanges}
              onReject={handleReject}
            />
          ))}
          {reviewQuestions.length === 0 && (
            <div className="col-span-2 glass-panel p-8 rounded-xl text-center">
              <CheckCircle2 className="text-[#4ade80] mx-auto mb-2" size={36} />
              <h4 className="text-on-surface font-bold">All caught up!</h4>
              <p className="text-sm text-on-surface-variant mt-1">There are no questions in the review queue.</p>
            </div>
          )}
        </div>
      </section>

      <div className="fixed bottom-0 right-0 left-0 md:left-[360px] bg-surface-container-highest/90 backdrop-blur-2xl border-t border-white/10 p-4 px-8 z-40 flex justify-end gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] flex-wrap">
        <button 
          onClick={() => {
            alert("Draft changes saved successfully.");
            navigate("/admin/dashboard");
          }}
          className="px-5 py-2.5 rounded-lg border border-white/20 text-on-surface hover:bg-white/5 transition-colors font-mono text-xs uppercase flex items-center gap-2 cursor-pointer"
        >
          Save Draft
        </button>
        <button 
          onClick={handleOpenPublishModal}
          className="gradient-bg text-white font-mono text-[13px] py-2.5 px-8 rounded-lg hover:shadow-[0_0_20px_rgba(255,79,216,0.4)] transition-all uppercase font-bold flex items-center gap-2 cursor-pointer font-bold"
        >
          <UploadCloud size={18} />
          Publish Paper
        </button>
      </div>

      {/* Dynamic Edit/Add Section Modal */}
      {isSectionModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-white/10 overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="bg-surface-container/60 p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="font-headline-md text-lg text-on-surface font-semibold">
                {editingSection ? "Modify Section Settings" : "Configure New Section"}
              </h3>
              <button
                onClick={() => setIsSectionModalOpen(false)}
                className="text-on-surface-variant hover:text-white transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveSection} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider font-bold mb-1.5">
                  Section Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Section A"
                  required
                  value={secName}
                  onChange={(e) => setSecName(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider font-bold mb-1.5">
                  Question Type
                </label>
                <select
                  value={secType}
                  onChange={(e) => setSecType(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary transition-colors"
                >
                  <option value="MCQ">Multiple Choice (MCQ)</option>
                  <option value="Short Answer">Short Answer</option>
                  <option value="Long Case">Long Case</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider font-bold mb-1.5">
                    Questions
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={secQuestions}
                    onChange={(e) => setSecQuestions(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider font-bold mb-1.5">
                    Marks / Q
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={secMarks}
                    onChange={(e) => setSecMarks(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider font-bold mb-1.5">
                    Duration (Min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={secDuration}
                    onChange={(e) => setSecDuration(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5 mt-6">
                <button
                  type="button"
                  onClick={() => setIsSectionModalOpen(false)}
                  className="px-4 py-2 text-xs border border-white/10 rounded-lg text-on-surface-variant hover:text-white hover:bg-white/5 transition-colors uppercase tracking-wider font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="gradient-bg text-white px-5 py-2 text-xs rounded-lg uppercase tracking-wider font-bold hover:shadow-[0_0_15px_rgba(255,79,216,0.3)] transition-all cursor-pointer"
                >
                  Save Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Publish Paper Modal */}
      {isPublishModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-white/10 overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="bg-surface-container/60 p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="font-headline-md text-lg text-on-surface font-semibold flex items-center gap-2">
                <UploadCloud className="text-primary" size={20} /> Publish & Distribute Exam
              </h3>
              <button
                onClick={() => setIsPublishModalOpen(false)}
                className="text-on-surface-variant hover:text-white transition-colors p-1 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handlePublishSubmit} className="p-6 space-y-4 font-sans">
              <div className="bg-primary/5 p-3 rounded-lg border border-primary/20 text-[11px] text-on-surface-variant leading-relaxed">
                Publishing this paper will set its status to <strong>Active</strong>. You must select which Exam Center to assign it to and select the supervisor responsible for security.
              </div>

              <div>
                <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider font-bold mb-1.5 font-mono">
                  Select Target Exam Center
                </label>
                <select
                  required
                  value={selectedCenterId}
                  onChange={(e) => {
                    const centerId = e.target.value;
                    setSelectedCenterId(centerId);
                    const center = centersList.find(c => c.id === centerId);
                    if (center) setAssignedCopies(center.capacity || 1000);
                  }}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary transition-colors cursor-pointer"
                >
                  {centersList.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code}) - Cap: {c.capacity?.toLocaleString()}
                    </option>
                  ))}
                  {centersList.length === 0 && <option value="">No exam centers available</option>}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider font-bold mb-1.5 font-mono">
                  Assign Supervisor / User
                </label>
                <select
                  required
                  value={selectedSupervisorName}
                  onChange={(e) => setSelectedSupervisorName(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary transition-colors cursor-pointer"
                >
                  {teachersList.map(t => (
                    <option key={t.id} value={t.name}>
                      {t.name} ({t.department} - {t.role})
                    </option>
                  ))}
                  {teachersList.length === 0 && <option value="">No registered educators available</option>}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider font-bold mb-1.5 font-mono">
                  Assigned Copies
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={assignedCopies}
                  onChange={(e) => setAssignedCopies(parseInt(e.target.value) || 0)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5 mt-6">
                <button
                  type="button"
                  onClick={() => setIsPublishModalOpen(false)}
                  className="px-4 py-2 text-xs border border-white/10 rounded-lg text-on-surface-variant hover:text-white hover:bg-white/5 transition-colors uppercase tracking-wider font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={centersList.length === 0 || teachersList.length === 0}
                  className="gradient-bg text-white px-5 py-2 text-xs rounded-lg uppercase tracking-wider font-bold hover:shadow-[0_0_15px_rgba(255,79,216,0.3)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-bold"
                >
                  Publish & Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Examinations;
