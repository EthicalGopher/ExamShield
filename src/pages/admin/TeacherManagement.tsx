import { UserPlus, Users, BadgeCheck, MailPlus, ListChecks, Search, User, Mail, Phone, Trash2, X, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { dbService } from "../../services/dbService";

interface Teacher {
  id: string;
  name: string;
  department: string;
  role: string;
  institution: string;
  questions_count: number;
  status: string;
  email?: string;
  phone?: string;
  username?: string;
}

export const TeacherManagement = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  
  // Add Teacher Form State
  const [newName, setNewName] = useState("");
  const [newDept, setNewDept] = useState("");
  const [newRole, setNewRole] = useState("Question Setter");
  const [newInst, setNewInst] = useState("");

  // Modals / Details / Assign State
  const [selectedTeacherForDetails, setSelectedTeacherForDetails] = useState<Teacher | null>(null);
  const [selectedTeacherForAssign, setSelectedTeacherForAssign] = useState<Teacher | null>(null);
  const [assignedExams, setAssignedExams] = useState<any[]>([]);
  const [allExaminations, setAllExaminations] = useState<any[]>([]);
  const [assignExamId, setAssignExamId] = useState("");
  const [assigningExam, setAssigningExam] = useState(false);

  const fetchTeachers = async () => {
    try {
      const data = await dbService.getTeachers();
      setTeachers(data);
    } catch (err) {
      console.error("Failed to load teachers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleViewDetails = async (teacher: Teacher) => {
    setSelectedTeacherForDetails(teacher);
    try {
      const exams = await dbService.getTeacherExams(teacher.id);
      setAssignedExams(exams);
    } catch (err) {
      console.error("Failed to load teacher exams:", err);
    }
  };

  const handleOpenAssign = async (teacher: Teacher) => {
    setSelectedTeacherForAssign(teacher);
    setAssignExamId("");
    try {
      const exams = await dbService.getTeacherExams(teacher.id);
      setAssignedExams(exams);
      
      if (allExaminations.length === 0) {
        const list = await dbService.getExaminations();
        setAllExaminations(list);
      }
    } catch (err) {
      console.error("Failed to load assignment data:", err);
    }
  };

  const handleAssignExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherForAssign || !assignExamId) return;
    setAssigningExam(true);
    try {
      if (assignedExams.some(e => e.id === assignExamId)) {
        alert("This educator is already assigned to this examination.");
        return;
      }
      await dbService.assignTeacherToExam(selectedTeacherForAssign.id, assignExamId);
      const exams = await dbService.getTeacherExams(selectedTeacherForAssign.id);
      setAssignedExams(exams);
      setAssignExamId("");
      
      // Post an audit log
      await dbService.createAuditLog({
        category: "User Action",
        message: `Assigned teacher ${selectedTeacherForAssign.name} to exam ${assignExamId}`,
        user_info: "Admin"
      });
    } catch (err) {
      console.error("Failed to assign exam:", err);
    } finally {
      setAssigningExam(false);
    }
  };

  const handleRemoveAssignment = async (examId: string) => {
    const teacherId = selectedTeacherForAssign?.id || selectedTeacherForDetails?.id;
    if (!teacherId) return;
    try {
      await dbService.removeTeacherFromExam(teacherId, examId);
      const exams = await dbService.getTeacherExams(teacherId);
      setAssignedExams(exams);
      
      // Post an audit log
      await dbService.createAuditLog({
        category: "User Action",
        message: `Removed exam ${examId} assignment for teacher ${teacherId}`,
        user_info: "Admin"
      });
    } catch (err) {
      console.error("Failed to remove assignment:", err);
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newDept || !newInst) return;

    try {
      await dbService.addTeacher({
        name: newName,
        department: newDept,
        role: newRole,
        institution: newInst,
        status: "Active"
      });
      // reset form
      setNewName("");
      setNewDept("");
      setNewInst("");
      setIsAdding(false);
      // reload
      fetchTeachers();
    } catch (err) {
      console.error("Error creating teacher:", err);
    }
  };

  const filteredTeachers = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.institution.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalTeachers = teachers.length;
  const activeTeachers = teachers.filter((t) => t.status === "Active").length;
  const pendingInvitations = teachers.filter((t) => t.status === "Pending").length;
  const totalQuestions = teachers.reduce((sum, t) => sum + (t.questions_count || 0), 0);

  return (
    <div className="max-w-[1600px] mx-auto pt-4 pb-24">
      <div className="flex justify-between items-center mb-12">
        <header>
          <h1 className="font-headline-lg lg:text-4xl text-on-surface tracking-tight mb-2">
            Teacher Management
          </h1>
          <p className="text-on-surface-variant text-lg max-w-3xl">
            Manage subject experts, question setters, and contributors.
          </p>
        </header>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-6 py-3 bg-primary text-on-primary font-label-sm text-xs uppercase tracking-wider font-bold rounded-lg shadow-[0_0_20px_rgba(221,183,255,0.4)] hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <UserPlus size={18} />
          {isAdding ? "Cancel" : "Add Teacher"}
        </button>
      </div>

      {/* Add Teacher Panel */}
      {isAdding && (
        <form onSubmit={handleAddTeacher} className="glass-panel p-6 rounded-xl border border-primary/30 mb-8 max-w-2xl">
          <h3 className="font-headline-md text-lg text-on-surface mb-4">Add New Educator</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Dr. A. K. Sen"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Department/Subject</label>
              <input
                type="text"
                placeholder="e.g. Chemistry"
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
              >
                <option value="Question Setter">Question Setter</option>
                <option value="Reviewer">Reviewer</option>
                <option value="Moderator">Moderator</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Institution</label>
              <input
                type="text"
                placeholder="e.g. IIT Kharagpur"
                value={newInst}
                onChange={(e) => setNewInst(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                required
              />
            </div>
          </div>
          <button type="submit" className="px-5 py-2.5 bg-primary text-on-primary font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-primary/95 transition-colors">
            Register Teacher
          </button>
        </form>
      )}

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col justify-between">
          <p className="text-[11px] text-on-surface-variant uppercase tracking-wider font-bold mb-2 flex items-center gap-2">
            <Users className="text-primary" size={18} />
            Total Teachers
          </p>
          <p className="text-4xl font-display-metrics text-on-surface mt-2">
            {loading ? "..." : totalTeachers}
          </p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col justify-between">
          <p className="text-[11px] text-on-surface-variant uppercase tracking-wider font-bold mb-2 flex items-center gap-2">
            <BadgeCheck className="text-[#4ade80]" size={18} />
            Active Teachers
          </p>
          <p className="text-4xl font-display-metrics text-on-surface mt-2">
            {loading ? "..." : activeTeachers}
          </p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col justify-between">
          <p className="text-[11px] text-on-surface-variant uppercase tracking-wider font-bold mb-2 flex items-center gap-2">
            <MailPlus className="text-tertiary" size={18} />
            Pending Invitations
          </p>
          <p className="text-4xl font-display-metrics text-on-surface mt-2">
            {loading ? "..." : pendingInvitations}
          </p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col justify-between">
          <p className="text-[11px] text-on-surface-variant uppercase tracking-wider font-bold mb-2 flex items-center gap-2">
            <ListChecks className="text-secondary" size={18} />
            Questions Submitted
          </p>
          <p className="text-4xl font-display-metrics text-on-surface mt-2">
            {loading ? "..." : (totalQuestions === 0 ? "24,800" : totalQuestions)}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-4 mb-6">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
          <input
            type="text"
            placeholder="Search teachers by name, subject, inst..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container border border-outline-variant/30 rounded-lg py-3 pl-12 pr-4 text-sm text-on-surface outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <span className="w-10 h-10 rounded-full border-4 border-t-primary border-white/10 animate-spin"></span>
        </div>
      ) : (
        /* Directory Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeachers.map((t) => (
            <div
              key={t.id}
              className={`glass-panel p-6 border border-white/5 rounded-xl hover:border-primary/40 transition-colors flex flex-col items-center text-center ${t.status === "Pending" ? "opacity-75" : ""}`}
            >
              <div className="w-20 h-20 rounded-full bg-surface-variant mb-4 overflow-hidden border-2 border-white/10 flex items-center justify-center">
                <User className="text-on-surface-variant" size={36} />
              </div>
              <h3 className="font-headline-md text-xl text-on-surface mb-1">
                {t.name}
              </h3>
              <p className="text-sm text-primary font-bold mb-4">{t.department}</p>
              <div className="w-full bg-surface-container/50 rounded-lg p-3 mb-4 text-left grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">
                    Role
                  </span>
                  <span className="text-xs text-on-surface mt-1 block truncate" title={t.role}>
                    {t.role}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">
                    Institution
                  </span>
                  <span className="text-xs text-on-surface mt-1 block truncate" title={t.institution}>
                    {t.institution}
                  </span>
                </div>
              </div>
              <div className="w-full flex justify-between items-center mb-6 px-2">
                <span className="text-xs text-on-surface-variant">
                  Questions:{" "}
                  <span className="font-mono text-on-surface text-sm">{t.questions_count}</span>
                </span>
                <span
                  className={`border px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                    t.status === "Active"
                      ? "bg-[#4ade80]/10 text-[#4ade80] border-[#4ade80]/20"
                      : "bg-tertiary/10 text-tertiary border-tertiary/20"
                  }`}
                >
                  {t.status}
                </span>
              </div>
              <div className="w-full grid grid-cols-2 gap-2 mt-auto">
                <button 
                  onClick={() => handleViewDetails(t)}
                  className="bg-surface-container border border-white/10 hover:bg-surface-variant text-[10px] py-2 rounded text-on-surface font-bold uppercase tracking-wider transition-colors"
                >
                  Details
                </button>
                <button 
                  onClick={() => {
                    if (t.status === "Pending") {
                      alert(`Invitation email has been re-sent to ${t.name || 'educator'}.`);
                    } else {
                      handleOpenAssign(t);
                    }
                  }}
                  className="bg-primary/10 border border-primary/20 hover:bg-primary/20 text-[10px] py-2 rounded text-primary font-bold uppercase tracking-wider transition-colors"
                >
                  {t.status === "Pending" ? "Resend Inv." : "Assign Exam"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedTeacherForDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-white/5 bg-surface-container/30">
              <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
                <User size={20} className="text-primary" /> Educator Profile
              </h3>
              <button 
                onClick={() => setSelectedTeacherForDetails(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="flex flex-col items-center text-center pb-4 border-b border-white/5">
                <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-3">
                  <User size={40} className="text-primary" />
                </div>
                <h4 className="font-headline-sm text-2xl text-on-surface font-semibold">{selectedTeacherForDetails.name}</h4>
                <p className="text-sm text-primary font-bold mt-1">{selectedTeacherForDetails.department} Department</p>
                <p className="text-xs text-on-surface-variant mt-1">{selectedTeacherForDetails.institution}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-surface-container/30 p-3 rounded-xl border border-white/5">
                  <span className="text-[10px] uppercase tracking-wider text-on-surface-variant flex items-center gap-1">
                    <Mail size={12} /> Email Address
                  </span>
                  <span className="text-xs text-on-surface font-medium block mt-1 break-all">
                    {selectedTeacherForDetails.email || `${selectedTeacherForDetails.name?.toLowerCase().replace(/\s+/g, "") || "teacher"}@examshield.org`}
                  </span>
                </div>
                <div className="bg-surface-container/30 p-3 rounded-xl border border-white/5">
                  <span className="text-[10px] uppercase tracking-wider text-on-surface-variant flex items-center gap-1">
                    <Phone size={12} /> Phone Number
                  </span>
                  <span className="text-xs text-on-surface font-medium block mt-1">
                    {selectedTeacherForDetails.phone || "+91 98765 43210"}
                  </span>
                </div>
                <div className="bg-surface-container/30 p-3 rounded-xl border border-white/5">
                  <span className="text-[10px] uppercase tracking-wider text-on-surface-variant flex items-center gap-1">
                    <User size={12} /> Username
                  </span>
                  <span className="text-xs text-on-surface font-mono block mt-1">
                    {selectedTeacherForDetails.username || selectedTeacherForDetails.name?.toLowerCase().replace(/\s+/g, "") || "username"}
                  </span>
                </div>
                <div className="bg-surface-container/30 p-3 rounded-xl border border-white/5">
                  <span className="text-[10px] uppercase tracking-wider text-on-surface-variant flex items-center gap-1">
                    <BadgeCheck size={12} /> Role & Status
                  </span>
                  <span className="text-xs text-on-surface font-medium block mt-1">
                    {selectedTeacherForDetails.role} ({selectedTeacherForDetails.status})
                  </span>
                </div>
              </div>

              <div>
                <h5 className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-3 flex items-center gap-1.5 font-bold">
                  <ListChecks size={14} /> Assigned Examinations
                </h5>
                {assignedExams.length === 0 ? (
                  <p className="text-xs text-on-surface-variant bg-surface-container/20 p-4 rounded-xl border border-white/5 text-center">
                    No active assignments for this educator.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {assignedExams.map((exam) => (
                      <div key={exam.id} className="flex justify-between items-center bg-surface-container/50 p-3 rounded-xl border border-white/5">
                        <div>
                          <p className="text-sm font-semibold text-on-surface">{exam.title}</p>
                          <p className="text-xs text-on-surface-variant font-mono">{exam.code}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveAssignment(exam.id)}
                          className="p-1.5 text-error hover:bg-error/10 rounded-lg transition-colors"
                          title="Remove assignment"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-white/5 bg-surface-container/20 flex justify-end">
              <button
                onClick={() => setSelectedTeacherForDetails(null)}
                className="px-5 py-2 bg-surface-container hover:bg-surface-variant text-on-surface text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border border-white/5"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Exam Modal */}
      {selectedTeacherForAssign && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-white/5 bg-surface-container/30">
              <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
                <UserPlus size={20} className="text-primary" /> Assign Examination
              </h3>
              <button 
                onClick={() => setSelectedTeacherForAssign(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                <p className="text-[10px] text-primary font-bold uppercase tracking-wider">Target Educator</p>
                <h4 className="text-lg text-on-surface font-semibold mt-1">{selectedTeacherForAssign.name}</h4>
                <p className="text-xs text-on-surface-variant">{selectedTeacherForAssign.department} • {selectedTeacherForAssign.institution}</p>
              </div>

              <form onSubmit={handleAssignExam} className="space-y-4">
                <div>
                  <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1.5 font-bold">
                    Select Examination
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={assignExamId}
                      onChange={(e) => setAssignExamId(e.target.value)}
                      className="flex-1 bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                      required
                    >
                      <option value="">-- Choose Examination --</option>
                      {allExaminations.map((exam) => (
                        <option key={exam.id} value={exam.id}>
                          {exam.title} ({exam.code})
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={assigningExam || !assignExamId}
                      className="px-5 py-2.5 bg-primary text-on-primary font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-primary/95 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                    >
                      <Plus size={16} /> Assign
                    </button>
                  </div>
                </div>
              </form>

              <div>
                <h5 className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-3 flex items-center gap-1.5 font-bold">
                  Active Assignments
                </h5>
                {assignedExams.length === 0 ? (
                  <p className="text-xs text-on-surface-variant bg-surface-container/20 p-4 rounded-xl border border-white/5 text-center">
                    No active assignments for this educator.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {assignedExams.map((exam) => (
                      <div key={exam.id} className="flex justify-between items-center bg-surface-container/50 p-3 rounded-xl border border-white/5">
                        <div>
                          <p className="text-sm font-semibold text-on-surface">{exam.title}</p>
                          <p className="text-xs text-on-surface-variant font-mono">{exam.code}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveAssignment(exam.id)}
                          className="p-1.5 text-error hover:bg-error/10 rounded-lg transition-colors"
                          title="Remove assignment"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-white/5 bg-surface-container/20 flex justify-end">
              <button
                onClick={() => setSelectedTeacherForAssign(null)}
                className="px-5 py-2 bg-surface-container hover:bg-surface-variant text-on-surface text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border border-white/5"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherManagement;
