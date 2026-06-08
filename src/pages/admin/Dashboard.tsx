import { ShieldCheck, Plus, ArrowLeft, Info, Network, UserPlus, Search, BarChart3 } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { dbService } from "../../services/dbService";
import { ExamList } from "./ExamList";

const InputGroup = ({ label, type = "text", placeholder, value, onChange, required }: any) => (
  <div className="flex flex-col gap-1.5 w-full">
    <label className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
      {label}
    </label>
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required={required}
      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg py-2.5 px-4 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-colors"
    />
  </div>
);

const IntelligenceCenterView = ({ onNewExam, onEditExam }: any) => {
  return (
    <div className="max-w-[1600px] mx-auto pt-4 pb-24">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-semibold font-label-sm uppercase tracking-wider backdrop-blur-sm mb-4">
            <ShieldCheck size={18} />
            <span>Live Intelligence Feed</span>
          </div>
          <h1 className="font-headline-lg lg:text-[48px] text-on-surface text-glow-primary tracking-tight leading-tight">
            Intelligence Center
          </h1>
          <p className="text-on-surface-variant mt-2 text-lg">
            Manage and monitor all national examinations.
          </p>
        </div>
        <button
          onClick={onNewExam}
          className="gradient-bg text-white font-label-sm text-xs font-semibold py-3 px-6 rounded-lg hover:shadow-[0_0_20px_rgba(255,79,216,0.4)] transition-all flex items-center gap-2 uppercase tracking-wider cursor-pointer"
        >
          <Plus size={18} /> New Examination
        </button>
      </header>

      <section>
        <h2 className="font-headline-md text-2xl text-on-surface mb-6 border-b border-white/5 pb-2 uppercase tracking-wider">
          My Examinations
        </h2>
        <ExamList onEditExam={onEditExam} />
      </section>
    </div>
  );
};

const NewExamView = ({ onBack, examId }: any) => {
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState("");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("180");
  const [marks, setMarks] = useState("100");
  const [instructions, setInstructions] = useState("");
  const [teachers, setTeachers] = useState<any[]>([]);
  
  // Sections and Assignments State
  const [sections, setSections] = useState<any[]>([]);
  const [selectedTeacherIds, setSelectedTeacherIds] = useState<string[]>([]);
  const [teacherSearch, setTeacherSearch] = useState("");

  // Quick Add Teacher State
  const [quickTeacherName, setQuickTeacherName] = useState("");
  const [quickTeacherInst, setQuickTeacherInst] = useState("");
  const [quickTeacherDept, setQuickTeacherDept] = useState("");
  const [quickTeacherEmail, setQuickTeacherEmail] = useState("");
  const [quickTeacherPhone, setQuickTeacherPhone] = useState("");
  const [quickTeacherRole, setQuickTeacherRole] = useState("Question Setter");

  const handleAddSection = () => {
    setSections([
      ...sections, 
      { name: `Section ${String.fromCharCode(65 + sections.length)}`, question_type: "MCQ", total_questions: 10, marks_per_question: 1, duration_minutes: 30 }
    ]);
  };

  const handleRemoveSection = (index: number) => {
    setSections(sections.filter((_, i) => i !== index));
  };

  const handleUpdateSection = (index: number, field: string, value: any) => {
    const updated = sections.map((sec, i) => {
      if (i === index) {
        return { ...sec, [field]: value };
      }
      return sec;
    });
    setSections(updated);
  };

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const list = await dbService.getTeachers();
        setTeachers(list);
      } catch (err) {
        console.error("Failed to load teachers", err);
      }
    };
    fetchTeachers();
  }, []);

  useEffect(() => {
    const loadExamData = async () => {
      if (!examId) {
        // Default sections for new exam
        setSections([
          { name: "Section A", question_type: "MCQ", total_questions: 20, marks_per_question: 1, duration_minutes: 30 },
          { name: "Section B", question_type: "Short Answer", total_questions: 10, marks_per_question: 3, duration_minutes: 30 }
        ]);
        return;
      }
      
      try {
        const examData = await dbService.getExamination(examId);
        if (examData) {
          setTitle(examData.title || "");
          setCode(examData.code || "");
          setSubject(examData.subject_code || "");
          setLevel(examData.level || "");
          setDate(examData.exam_date || "");
          setDuration(String(examData.duration || 180));
          setMarks(String(examData.total_marks || 100));
          setInstructions(examData.instructions || "");
        }
        
        // Fetch sections
        const sectionsData = await dbService.getSections(examId);
        if (sectionsData && sectionsData.length > 0) {
          setSections(sectionsData.map(sec => ({
            id: sec.id,
            name: sec.name,
            question_type: sec.question_type,
            total_questions: sec.total_questions,
            marks_per_question: sec.marks_per_question,
            duration_minutes: sec.duration_minutes
          })));
        }
        
        // Fetch assigned teachers
        const teacherIds = await dbService.getExamTeachers(examId);
        setSelectedTeacherIds(teacherIds || []);
      } catch (err) {
        console.error("Error loading exam details for edit:", err);
      }
    };
    
    loadExamData();
  }, [examId]);

  const handleQuickAddTeacher = async () => {
    if (!quickTeacherName || !quickTeacherInst || !quickTeacherDept) {
      alert("Please fill in the Name, School/Institution, and Department/Subject fields.");
      return;
    }
    try {
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      const generatedEmail = quickTeacherEmail.trim() || `${quickTeacherName.toLowerCase().replace(/\s+/g, "")}${randomSuffix}@examshield.org`;
      const generatedUsername = `teacher_${quickTeacherName.toLowerCase().replace(/\s+/g, "")}_${randomSuffix}`;

      const newTeacher = await dbService.addTeacher({
        name: quickTeacherName,
        institution: quickTeacherInst,
        department: quickTeacherDept,
        email: generatedEmail,
        phone: quickTeacherPhone,
        username: generatedUsername,
        role: quickTeacherRole,
        status: "Active"
      });
      
      const list = await dbService.getTeachers();
      setTeachers(list);
      
      setSelectedTeacherIds((prev) => [...prev, newTeacher.id]);
      
      setQuickTeacherName("");
      setQuickTeacherInst("");
      setQuickTeacherDept("");
      setQuickTeacherEmail("");
      setQuickTeacherPhone("");
      setQuickTeacherRole("Question Setter");
      
      alert(`Teacher ${newTeacher.name} successfully registered and assigned!`);
    } catch (err) {
      console.error("Error quick adding teacher:", err);
      alert("Failed to register teacher. Email or Username might already be taken.");
    }
  };

  const handleSave = async (status: string) => {
    if (!title || !code || !subject || !date) {
      alert("Please fill in all required fields (Name, Code, Subject, and Date).");
      return;
    }

    try {
      const activeExamId = examId || crypto.randomUUID();
      
      const examPayload = {
        title,
        code,
        subject_code: subject,
        exam_date: date,
        duration: parseInt(duration) || 180,
        total_marks: parseInt(marks) || 100,
        instructions,
        status
      };

      // 1. Create or Update Examination
      if (examId) {
        await dbService.updateExamination(examId, examPayload);
      } else {
        await dbService.createExamination({
          id: activeExamId,
          ...examPayload,
          theme_class: Math.random() > 0.5 ? "primary" : "secondary"
        });
      }

      // 2. Save Sections
      // For editing, delete old sections and re-insert new ones to prevent mismatch
      if (examId) {
        const oldSections = await dbService.getSections(examId);
        if (oldSections && oldSections.length > 0) {
          await Promise.all(oldSections.map(sec => dbService.deleteSection(sec.id)));
        }
      }

      if (sections.length > 0) {
        const sectionsData = sections.map((sec) => ({
          exam_id: activeExamId,
          name: sec.name,
          question_type: sec.question_type,
          total_questions: parseInt(sec.total_questions) || 0,
          marks_per_question: parseInt(sec.marks_per_question) || 0,
          duration_minutes: parseInt(sec.duration_minutes) || 30
        }));
        await dbService.createSections(sectionsData);
      }

      // 3. Save Teacher Assignments
      if (examId) {
        const oldTeacherIds = await dbService.getExamTeachers(examId);
        if (oldTeacherIds && oldTeacherIds.length > 0) {
          await Promise.all(oldTeacherIds.map(tId => dbService.removeTeacherFromExam(tId, examId)));
        }
      }

      if (selectedTeacherIds.length > 0) {
        await Promise.all(
          selectedTeacherIds.map((teacherId) => 
            dbService.assignTeacherToExam(teacherId, activeExamId)
          )
        );
      }

      // 4. Create Audit Log
      await dbService.createAuditLog({
        category: "Examination",
        message: `${examId ? "Updated" : "Created"} examination: ${title} (${code}) with ${sections.length} sections and ${selectedTeacherIds.length} assigned teachers.`,
        user_info: "Admin"
      });

      onBack();
    } catch (err) {
      console.error("Error saving examination:", err);
      alert("Failed to save examination. Please verify details and try again.");
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 pt-4 pb-32">
      <div className="flex items-center gap-4 border-b border-white/5 pb-6">
        <button
          onClick={onBack}
          className="p-2 bg-surface-container/50 border border-white/5 rounded-full text-on-surface-variant hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="flex items-center justify-center" size={18} />
        </button>
        <h1 className="font-headline-lg text-3xl text-on-surface">
          Determine New Examination
        </h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-8 flex flex-col gap-8">
          <section className="glass-panel rounded-xl p-6 border-t-2 border-t-primary">
            <h2 className="font-headline-md text-xl text-on-surface flex items-center gap-2 mb-6">
              <Info className="text-primary" size={18} /> Basic Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup
                label="Examination Name *"
                placeholder="e.g. National Biology Entrance..."
                value={title}
                onChange={(e: any) => setTitle(e.target.value)}
                required
              />
              <InputGroup
                label="Examination Code *"
                placeholder="e.g. EX-BIO-26"
                value={code}
                onChange={(e: any) => setCode(e.target.value)}
                required
              />
              <InputGroup
                label="Subject *"
                placeholder="e.g. Biology"
                value={subject}
                onChange={(e: any) => setSubject(e.target.value)}
                required
              />
              <InputGroup
                label="Academic Level"
                placeholder="e.g. 12th Grade"
                value={level}
                onChange={(e: any) => setLevel(e.target.value)}
              />
              <InputGroup
                type="date"
                label="Examination Date *"
                value={date}
                onChange={(e: any) => setDate(e.target.value)}
                required
              />
              <InputGroup
                label="Duration (Minutes)"
                type="number"
                placeholder="180"
                value={duration}
                onChange={(e: any) => setDuration(e.target.value)}
              />
              <InputGroup
                label="Total Marks"
                type="number"
                placeholder="100"
                value={marks}
                onChange={(e: any) => setMarks(e.target.value)}
              />
            </div>
            <div className="mt-6 flex flex-col gap-1.5 w-full">
              <label className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Instructions
              </label>
              <textarea
                rows={4}
                placeholder="Standard examination instructions..."
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg py-2.5 px-4 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-colors resize-none"
              ></textarea>
            </div>
          </section>

          <section className="glass-panel rounded-xl p-6 border-t-2 border-t-secondary">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
                <Network className="text-secondary" size={18} /> Examination Structure
              </h2>
              <button
                type="button"
                onClick={handleAddSection}
                className="text-secondary hover:text-white font-label-sm text-xs flex items-center gap-1 uppercase bg-secondary/10 px-3 py-1.5 rounded-lg border border-secondary/20 cursor-pointer"
              >
                <Plus size={18} /> Add Section
              </button>
            </div>
            <div className="space-y-4">
              {sections.map((sec, index) => (
                <div key={index} className="bg-surface-container/50 border border-white/5 rounded-lg p-4 flex flex-wrap lg:flex-nowrap gap-4 items-end relative w-full overflow-hidden">
                  <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${index % 2 === 0 ? "bg-secondary" : "bg-tertiary"}`}></div>
                  <div className="flex-1 min-w-[200px] pl-2 w-full">
                    <InputGroup 
                      label="Section Name" 
                      placeholder="e.g. Section A" 
                      value={sec.name}
                      onChange={(e: any) => handleUpdateSection(index, "name", e.target.value)}
                    />
                  </div>
                  <div className="w-full lg:w-36">
                    <label className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider block mb-1.5">Question Type</label>
                    <select
                      value={sec.question_type}
                      onChange={(e) => handleUpdateSection(index, "question_type", e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg py-2.5 px-4 text-on-surface text-sm focus:outline-none focus:border-primary transition-colors"
                    >
                      <option value="MCQ">MCQ</option>
                      <option value="Short Answer">Short Answer</option>
                      <option value="Long Case">Long Case</option>
                    </select>
                  </div>
                  <div className="w-full lg:w-24">
                    <InputGroup 
                      label="Total Qs" 
                      type="number" 
                      placeholder="10" 
                      value={sec.total_questions}
                      onChange={(e: any) => handleUpdateSection(index, "total_questions", e.target.value)}
                    />
                  </div>
                  <div className="w-full lg:w-24">
                    <InputGroup 
                      label="Marks Per Q" 
                      type="number" 
                      placeholder="1" 
                      value={sec.marks_per_question}
                      onChange={(e: any) => handleUpdateSection(index, "marks_per_question", e.target.value)}
                    />
                  </div>
                  {sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSection(index)}
                      className="p-2.5 bg-error/10 border border-error/20 hover:bg-error/20 text-error rounded-lg text-xs uppercase tracking-wider font-bold mb-[2px] transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              {sections.length === 0 && (
                <p className="text-sm text-on-surface-variant py-4 text-center">No sections configured. Click "Add Section" to begin.</p>
              )}
            </div>
          </section>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-8">
          <section className="glass-panel rounded-xl p-6 border-t-2 border-t-primary-container">
            <h2 className="font-headline-md text-xl text-on-surface flex items-center gap-2 mb-6">
              <UserPlus className="text-primary-container" size={18} /> Teacher Assignment
            </h2>
            <p className="text-xs text-on-surface-variant mb-4">Select the subject experts to assign to this examination:</p>
            <div className="relative mb-4 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
              <input
                type="text"
                placeholder="Search registered teachers..."
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-full py-2 pl-9 pr-4 text-xs text-on-surface outline-none focus:border-primary"
              />
            </div>
            
            {/* Scrollable list of teachers with checkbox selection */}
            <div className="space-y-2 mb-6 w-full max-h-48 overflow-y-auto pr-1">
              {teachers.filter(t => 
                t.name.toLowerCase().includes(teacherSearch.toLowerCase()) || 
                t.department.toLowerCase().includes(teacherSearch.toLowerCase())
              ).map((teacher) => {
                const isSelected = selectedTeacherIds.includes(teacher.id);
                return (
                  <div 
                    key={teacher.id} 
                    onClick={() => {
                      if (isSelected) {
                        setSelectedTeacherIds(selectedTeacherIds.filter(id => id !== teacher.id));
                      } else {
                        setSelectedTeacherIds([...selectedTeacherIds, teacher.id]);
                      }
                    }}
                    className={`flex justify-between items-center p-2 rounded-lg border transition-all cursor-pointer select-none ${
                      isSelected 
                        ? "bg-primary/10 border-primary/45" 
                        : "bg-surface-container/40 border-white/5 hover:bg-surface-container/60"
                    }`}
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-2 text-on-surface">
                        <input 
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}} // Handled by div onClick
                          className="rounded border-outline-variant/30 text-primary focus:ring-primary/50"
                        />
                        <span className="text-xs font-medium truncate">{teacher.name}</span>
                      </div>
                      {teacher.institution && (
                        <span className="text-[9px] text-on-surface-variant pl-5 truncate">
                          {teacher.institution}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded border border-primary/30 shrink-0">
                      {teacher.department}
                    </span>
                  </div>
                );
              })}
              {teachers.length === 0 && (
                <p className="text-xs text-on-surface-variant text-center py-4">No registered teachers found.</p>
              )}
            </div>

            {/* Quick Register Educator Section */}
            <div className="border-t border-white/5 pt-4 mt-4 bg-white/2 p-3 rounded-lg border border-white/5">
              <h3 className="text-[10px] text-primary font-bold uppercase tracking-wider mb-3 flex items-center gap-1">
                <Plus size={14} /> Register & Assign New Teacher
              </h3>
              <div className="space-y-3">
                <div>
                  <input
                    type="text"
                    placeholder="Educator Full Name"
                    value={quickTeacherName}
                    onChange={(e) => setQuickTeacherName(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2 text-xs text-on-surface outline-none focus:border-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="School / Institution"
                    value={quickTeacherInst}
                    onChange={(e) => setQuickTeacherInst(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2 text-xs text-on-surface outline-none focus:border-primary"
                  />
                  <input
                    type="text"
                    placeholder="Department / Subject"
                    value={quickTeacherDept}
                    onChange={(e) => setQuickTeacherDept(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2 text-xs text-on-surface outline-none focus:border-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="email"
                    placeholder="Email Address (Optional)"
                    value={quickTeacherEmail}
                    onChange={(e) => setQuickTeacherEmail(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2 text-xs text-on-surface outline-none focus:border-primary"
                  />
                  <input
                    type="text"
                    placeholder="Phone Number (Optional)"
                    value={quickTeacherPhone}
                    onChange={(e) => setQuickTeacherPhone(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2 text-xs text-on-surface outline-none focus:border-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 items-center">
                  <label className="text-[10px] text-on-surface-variant uppercase tracking-wider font-bold">Role:</label>
                  <select
                    value={quickTeacherRole}
                    onChange={(e) => setQuickTeacherRole(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-1.5 text-xs text-on-surface outline-none focus:border-primary"
                  >
                    <option value="Question Setter">Question Setter</option>
                    <option value="Reviewer">Reviewer</option>
                    <option value="Moderator">Moderator</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleQuickAddTeacher}
                  className="w-full bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary text-[10px] py-2 rounded font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Quick Add & Select
                </button>
              </div>
            </div>
          </section>

          <section className="glass-panel rounded-xl p-6 border-t-2 border-t-error">
            <h2 className="font-headline-md text-xl text-on-surface flex items-center gap-2 mb-6">
              <BarChart3 className="text-error" size={18} /> Difficulty Distribution
            </h2>
            <div className="grid grid-cols-3 gap-4 w-full">
              <InputGroup label="Easy %" type="number" placeholder="30" />
              <InputGroup label="Medium %" type="number" placeholder="50" />
              <InputGroup label="Hard %" type="number" placeholder="20" />
            </div>
            <div className="mt-6 w-full h-2 rounded-full overflow-hidden flex bg-surface-container">
              <div className="h-full bg-primary" style={{ width: "30%" }}></div>
              <div className="h-full bg-secondary" style={{ width: "50%" }}></div>
              <div className="h-full bg-error" style={{ width: "20%" }}></div>
            </div>
          </section>
        </div>
      </div>

      <div className="fixed bottom-0 right-0 left-0 md:left-[360px] bg-surface-container-highest/90 backdrop-blur-2xl border-t border-white/10 p-4 px-8 z-40 flex justify-end gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] flex-wrap">
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-lg border border-white/20 text-on-surface hover:bg-white/5 transition-colors font-label-sm text-xs uppercase tracking-wider cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={() => handleSave("Draft")}
          className="px-6 py-2.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 transition-colors font-label-sm text-xs uppercase tracking-wider cursor-pointer"
        >
          Save Draft
        </button>
        <button
          onClick={() => handleSave("Under Review")}
          className="gradient-bg text-white font-label-sm text-xs py-2.5 px-8 rounded-lg hover:shadow-[0_0_20px_rgba(255,79,216,0.4)] transition-all uppercase tracking-wider font-bold cursor-pointer"
        >
          Create Exam & Assign
        </button>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const location = useLocation();
  const [view, setView] = useState("list"); // list | new | edit
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (location.state && (location.state as any).editExamId) {
      setEditingExamId((location.state as any).editExamId);
      setView("edit");
      // Clear the state so refreshing doesn't keep opening it
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  if (view === "new" || view === "edit") {
    return (
      <NewExamView 
        examId={editingExamId} 
        onBack={() => {
          setView("list");
          setEditingExamId(null);
        }} 
      />
    );
  }

  return (
    <IntelligenceCenterView
      onNewExam={() => {
        setEditingExamId(null);
        setView("new");
      }}
      onEditExam={(examId: string) => {
        setEditingExamId(examId);
        setView("edit");
      }}
      onOpenExam={(examId: string) => {
        navigate(`/admin/examinations/${examId}`);
      }}
    />
  );
}
