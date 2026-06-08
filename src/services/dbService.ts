import { supabase } from "../supabaseClient";

export const isSupabaseConfigured = (): boolean => true;

export const dbService = {
  // EXAMINATIONS
  async getExaminations() {
    try {
      const { data: exams, error: examsError } = await supabase
        .from("examinations")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (examsError) throw examsError;
      
      const { data: questions, error: questionsError } = await supabase
        .from("questions")
        .select("id, exam_id, status");
        
      if (questionsError) throw questionsError;

      const { data: examTeachers, error: teachersError } = await supabase
        .from("exam_teachers")
        .select("exam_id, teacher_id");
        
      if (teachersError) throw teachersError;

      const { data: sections, error: sectionsError } = await supabase
        .from("sections")
        .select("exam_id, total_questions");
        
      if (sectionsError) throw sectionsError;

      return (exams || []).map(exam => {
        const examQuestions = (questions || []).filter(q => q.exam_id === exam.id);
        const approvedQuestions = examQuestions.filter(q => q.status === "Approved");
        const uniqueTeachers = new Set((examTeachers || []).filter(et => et.exam_id === exam.id).map(et => et.teacher_id));
        const examSections = (sections || []).filter(s => s.exam_id === exam.id);
        const totalExpectedQuestions = examSections.reduce((sum, sec) => sum + (sec.total_questions || 0), 0);
        
        return {
          ...exam,
          questions_count: examQuestions.length,
          assigned_teachers: uniqueTeachers.size,
          total_expected_questions: totalExpectedQuestions,
          completion_rate: totalExpectedQuestions > 0 
            ? Math.round((approvedQuestions.length / totalExpectedQuestions) * 100)
            : (examQuestions.length > 0 ? Math.round((approvedQuestions.length / examQuestions.length) * 100) : 0)
        };
      });
    } catch (err) {
      console.error("Error fetching examinations from Supabase:", err);
      throw err;
    }
  },

  async getExamination(id: string) {
    try {
      const { data: exam, error: examError } = await supabase
        .from("examinations")
        .select("*")
        .eq("id", id)
        .single();
      
      if (examError) throw examError;

      const { data: examQuestions, error: questionsError } = await supabase
        .from("questions")
        .select("id, status")
        .eq("exam_id", id);
        
      if (questionsError) throw questionsError;

      const { data: examTeachers, error: teachersError } = await supabase
        .from("exam_teachers")
        .select("teacher_id")
        .eq("exam_id", id);
        
      if (teachersError) throw teachersError;

      const { data: sections, error: sectionsError } = await supabase
        .from("sections")
        .select("total_questions")
        .eq("exam_id", id);
        
      if (sectionsError) throw sectionsError;

      const totalExpectedQuestions = (sections || []).reduce((sum, sec) => sum + (sec.total_questions || 0), 0);
      const approvedQuestions = (examQuestions || []).filter(q => q.status === "Approved");

      return {
        ...exam,
        questions_count: (examQuestions || []).length,
        assigned_teachers: (examTeachers || []).length,
        total_expected_questions: totalExpectedQuestions,
        completion_rate: totalExpectedQuestions > 0
          ? Math.round((approvedQuestions.length / totalExpectedQuestions) * 100)
          : ((examQuestions || []).length > 0 ? Math.round((approvedQuestions.length / (examQuestions || []).length) * 100) : 0)
      };
    } catch (err) {
      console.error(`Error fetching examination ${id} from Supabase:`, err);
      throw err;
    }
  },

  // TEACHERS
  async getTeachers() {
    try {
      const { data, error } = await supabase
        .from("teachers")
        .select("*");
      
      if (error) throw error;
      
      const sorted = [...(data || [])].sort((a, b) => {
        const nameA = (a.full_name || a.name || "").toLowerCase();
        const nameB = (b.full_name || b.name || "").toLowerCase();
        return nameA.localeCompare(nameB);
      });

      return sorted.map(t => ({
        id: t.id,
        name: t.full_name || t.name || "",
        department: t.department || "",
        role: t.role || "",
        institution: t.institution || "",
        questions_count: t.questions_count || 0,
        status: t.status || "Active",
        email: t.email || "",
        phone: t.phone_number || "",
        username: t.username || ""
      }));
    } catch (err) {
      console.error("Error fetching teachers from Supabase:", err);
      throw err;
    }
  },

  async addTeacher(teacher: Omit<any, "id" | "questions_count">) {
    try {
      const dbTeacher = {
        full_name: teacher.name,
        email: teacher.email || `${teacher.name?.toLowerCase().replace(/\s+/g, "")}@examshield.org`,
        phone_number: teacher.phone || "",
        institution: teacher.institution,
        department: teacher.department,
        role: teacher.role,
        status: teacher.status || "Active",
        username: teacher.username || teacher.name?.toLowerCase().replace(/\s+/g, "") || `teacher_${Date.now()}`,
        password_hash: "$2b$12$SecurePasswordHash..."
      };

      const { data, error } = await supabase
        .from("teachers")
        .insert([dbTeacher])
        .select()
        .single();
      
      if (error) throw error;
      return {
        id: data.id,
        name: data.full_name || data.name,
        department: data.department,
        role: data.role,
        institution: data.institution,
        questions_count: data.questions_count || 0,
        status: data.status
      };
    } catch (err) {
      console.error("Error adding teacher in Supabase:", err);
      throw err;
    }
  },

  // QUESTIONS
  async getQuestions(examId: string) {
    try {
      const { data, error } = await supabase
        .from("questions")
        .select("*")
        .eq("exam_id", examId);
      
      if (error) throw error;
      return data;
    } catch (err) {
      console.error(`Error fetching questions for ${examId}:`, err);
      throw err;
    }
  },

  async approveQuestion(questionId: string) {
    try {
      const { error } = await supabase
        .from("questions")
        .update({ status: "Approved" })
        .eq("id", questionId);
      
      if (error) throw error;
      return true;
    } catch (err) {
      console.error(`Error approving question ${questionId}:`, err);
      throw err;
    }
  },

  async requestChanges(questionId: string) {
    try {
      const { error } = await supabase
        .from("questions")
        .update({ status: "Changes Requested" })
        .eq("id", questionId);
      
      if (error) throw error;
      return true;
    } catch (err) {
      console.error(`Error updating question status ${questionId}:`, err);
      throw err;
    }
  },

  async rejectQuestion(questionId: string) {
    try {
      const { error } = await supabase
        .from("questions")
        .update({ status: "Rejected" })
        .eq("id", questionId);
      
      if (error) throw error;
      return true;
    } catch (err) {
      console.error(`Error rejecting question ${questionId}:`, err);
      throw err;
    }
  },

  // EXAM CENTERS
  async getCenters() {
    try {
      const { data, error } = await supabase
        .from("exam_centers")
        .select("*");
      
      if (error) throw error;
      
      const sorted = [...(data || [])].sort((a, b) => {
        const nameA = (a.center_name || a.name || "").toLowerCase();
        const nameB = (b.center_name || b.name || "").toLowerCase();
        return nameA.localeCompare(nameB);
      });

      return sorted.map(c => ({
        id: c.id,
        code: c.center_code || c.code || "",
        name: c.center_name || c.name || "",
        state: c.state || "",
        district: c.district || "",
        address: c.address || "",
        pincode: c.pincode || "",
        capacity: c.capacity || 0,
        rooms: c.rooms || 0,
        total_computers: c.total_computers || 0,
        authorized_printers: c.authorized_printers || 0,
        director: c.director_name || c.director || "",
        director_email: c.director_email || "",
        director_phone: c.director_phone || "",
        status: c.status || "Active",
        last_active: c.last_active || c.created_at
      }));
    } catch (err) {
      console.error("Error fetching exam centers from Supabase:", err);
      throw err;
    }
  },

  async createExamination(exam: any) {
    try {
      const { data, error } = await supabase
        .from("examinations")
        .insert([exam])
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Error creating examination in Supabase:", err);
      throw err;
    }
  },

  // DISTRIBUTION STATUS
  async getDistributionStatus() {
    try {
      const { data, error } = await supabase
        .from("distribution_status")
        .select(`
          *,
          exam_centers (
            *
          )
        `);
      if (error) throw error;
      return (data || []).map(item => ({
        id: item.id,
        examId: item.exam_id,
        name: item.exam_centers?.center_name || item.exam_centers?.name || "Unknown Hub",
        director: item.exam_centers?.director_name || item.exam_centers?.director || "Unknown Director",
        assignedCopies: item.assigned_copies,
        approvedCopies: item.approved_copies,
        printedCopies: item.printed_copies,
        status: item.status,
        assignedAt: new Date(item.assigned_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        approvedAt: item.approved_at ? new Date(item.approved_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined,
        printingWindow: item.printing_window,
        lastActivity: item.last_activity ? new Date(item.last_activity).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""
      }));
    } catch (err) {
      console.error("Error fetching distribution status:", err);
      throw err;
    }
  },

  async updateDistributionStatus(id: string, status: string) {
    try {
      let approvedCopies = 0;
      if (status === "Approved") {
        const { data } = await supabase
          .from("distribution_status")
          .select("assigned_copies")
          .eq("id", id)
          .single();
        if (data) {
          approvedCopies = data.assigned_copies;
        }
      }

      const { error } = await supabase
        .from("distribution_status")
        .update({ 
          status, 
          approved_copies: status === "Approved" ? approvedCopies : undefined,
          approved_at: status === "Approved" ? new Date().toISOString() : undefined,
          last_activity: new Date().toISOString()
        })
        .eq("id", id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.error("Error updating distribution status:", err);
      throw err;
    }
  },

  // LEAK INVESTIGATIONS
  async getLeakInvestigations() {
    try {
      const { data, error } = await supabase
        .from("leak_investigations")
        .select(`
          *,
          exam_centers (
            *
          )
        `)
        .single();
      if (error) throw error;
      const centerName = data?.exam_centers?.center_name || data?.exam_centers?.name || "Center #4092-B";
      return {
        active: 12,
        detected_today: 3,
        under_review: 47,
        threat_level: data.threat_level,
        confidence_score: data.confidence_score,
        primary_suspect: centerName,
        suspect_details: data.exam_centers ? `${data.exam_centers.state} District` : "Northern District",
        questions: [
          { id: "Q-4921", subject: "Calculus Integration", author: "Dr. Sarah Jenkins (Center #4092-B)", match: "99.1%", status: "Flagged" },
          { id: "Q-4925", subject: "Linear Algebra Matrix", author: "Prof. M. Rossi (Center #1108-A)", match: "84.2%", status: "Review" }
        ],
        trace: [
          { stage: "Paper Generated", time: "Oct 12, 02:30 AM", detail: "Secure Vault HQ", status: "completed" },
          { stage: "Print Completed", time: "Oct 12, 08:42 AM", detail: `${centerName} Local Server`, status: "completed" },
          { stage: "Anomalous Access", time: "Oct 12, 09:15 AM", detail: "Unauthorized USB device detected on Printer Terminal 3.", status: "anomaly" },
          { stage: "Leak Detected", time: "Oct 12, 11:45 AM", detail: "Image uploaded to external forum (DarkWeb node Alpha).", status: "leak" }
        ]
      };
    } catch (err) {
      console.error("Error fetching leak investigations:", err);
      throw err;
    }
  },

  // AUDIT LOGS
  async getAuditLogs() {
    try {
      let { data, error } = await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;

      // Auto-seed default logs if the table is currently empty
      if (!data || data.length === 0) {
        const defaultLogs = [
          { category: "Security", message: "Anomalous vault access request blocked from non-whitelisted node", user_info: "Security Intelligence System", ip_address: "89.207.12.190" },
          { category: "Distribution", message: "Guwahati Hub completed local paper decryption sequence", user_info: "Director Rajesh Sharma", ip_address: "192.168.4.12" },
          { category: "Examination", message: "Locked exam paper structure for National Physics Entrance 2026", user_info: "System Auto-Compiler", ip_address: "127.0.0.1" },
          { category: "Approval", message: "Approved 12 Calculus Questions for Section A", user_info: "Reviewer Prof. T. Verma", ip_address: "10.0.2.82" },
          { category: "User Action", message: "Assigned educator Dr. Sharma to National Biology Entrance Exam", user_info: "Administrator Admin", ip_address: "192.168.1.45" },
          { category: "Examination", message: "Created examination: National Biology Entrance 2026", user_info: "Administrator Admin", ip_address: "192.168.1.45" }
        ];

        const { error: seedError } = await supabase.from("audit_logs").insert(defaultLogs);
        if (seedError) console.error("Could not seed default audit logs:", seedError);

        const refetch = await supabase
          .from("audit_logs")
          .select("*")
          .order("created_at", { ascending: false });
        
        data = refetch.data || [];
      }

      return data.map(log => ({
        id: log.id,
        category: log.category,
        title: log.message,
        details: `Log Entry ID: ${log.id}. Category: ${log.category}. Source IP Address: ${log.ip_address || "Localhost"}. System Operator: ${log.user_info}.`,
        time: new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date(log.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
        userLabel: log.user_info,
        actor: (log.user_info.includes("System") || log.user_info.includes("Compiler")) ? "bot" : "user",
        ipAddress: log.ip_address,
        color: log.category === "Security" ? "error" : log.category === "Examination" ? "primary" : log.category === "Distribution" ? "secondary" : "tertiary",
        created_at: log.created_at
      }));
    } catch (err) {
      console.error("Error fetching audit logs:", err);
      throw err;
    }
  },

  async createAuditLog(log: any) {
    try {
      const { data, error } = await supabase
        .from("audit_logs")
        .insert([{
          category: log.category,
          message: log.message,
          user_info: log.user_info,
          ip_address: log.ip_address || "127.0.0.1"
        }])
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Error creating audit log:", err);
      throw err;
    }
  },

  async assignTeacherToExam(teacherId: string, examId: string) {
    try {
      const { data, error } = await supabase
        .from("exam_teachers")
        .insert([{ teacher_id: teacherId, exam_id: examId }])
        .select();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error(`Error assigning teacher ${teacherId} to exam ${examId}:`, err);
      throw err;
    }
  },

  async getTeacherExams(teacherId: string) {
    try {
      const { data, error } = await supabase
        .from("exam_teachers")
        .select(`
          exam_id,
          examinations (
            title,
            code
          )
        `)
        .eq("teacher_id", teacherId);
      if (error) throw error;
      return (data || []).map((item: any) => ({
        id: item.exam_id,
        title: item.examinations?.title || "Unknown Exam",
        code: item.examinations?.code || ""
      }));
    } catch (err) {
      console.error(`Error fetching exams for teacher ${teacherId}:`, err);
      throw err;
    }
  },

  async removeTeacherFromExam(teacherId: string, examId: string) {
    try {
      const { error } = await supabase
        .from("exam_teachers")
        .delete()
        .eq("teacher_id", teacherId)
        .eq("exam_id", examId);
      if (error) throw error;
      return true;
    } catch (err) {
      console.error(`Error removing teacher ${teacherId} from exam ${examId}:`, err);
      throw err;
    }
  },

  async addCenter(center: any) {
    try {
      const { data, error } = await supabase
        .from("exam_centers")
        .insert([center])
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Error adding exam center in Supabase:", err);
      throw err;
    }
  },

  async updateCenter(centerId: string, centerData: any) {
    try {
      const { data, error } = await supabase
        .from("exam_centers")
        .update(centerData)
        .eq("id", centerId)
        .select();
      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("No rows updated. This usually means you need to check RLS update policies.");
      }
      return data[0];
    } catch (err) {
      console.error(`Error updating center ${centerId}:`, err);
      throw err;
    }
  },

  async updateCenterStatus(centerId: string, status: string) {
    return this.updateCenter(centerId, { status });
  },

  async assignExamToCenter(centerId: string, examId: string, assignedCopies: number, assignedBy: string = "Admin") {
    try {
      const { data, error } = await supabase
        .from("distribution_status")
        .insert([{
          center_id: centerId,
          exam_id: examId,
          assigned_copies: assignedCopies,
          approved_copies: 0,
          printed_copies: 0,
          assigned_by: assignedBy,
          status: "Awaiting Approval"
        }])
        .select();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error(`Error assigning exam ${examId} to center ${centerId}:`, err);
      throw err;
    }
  },

  async createSections(sections: any[]) {
    try {
      const { data, error } = await supabase
        .from("sections")
        .insert(sections)
        .select();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Error creating sections:", err);
      throw err;
    }
  },

  async getSections(examId: string) {
    try {
      const { data, error } = await supabase
        .from("sections")
        .select("*")
        .eq("exam_id", examId);
      if (error) throw error;
      return data;
    } catch (err) {
      console.error(`Error fetching sections for exam ${examId}:`, err);
      throw err;
    }
  },

  async updateExamination(examId: string, examData: any) {
    try {
      const { data, error } = await supabase
        .from("examinations")
        .update(examData)
        .eq("id", examId)
        .select();
      if (error) throw error;
      return data[0];
    } catch (err) {
      console.error(`Error updating examination ${examId}:`, err);
      throw err;
    }
  },

  async deleteExamination(examId: string) {
    try {
      const { error } = await supabase
        .from("examinations")
        .delete()
        .eq("id", examId);
      if (error) throw error;
      return true;
    } catch (err) {
      console.error(`Error deleting examination ${examId}:`, err);
      throw err;
    }
  },

  async addSection(section: any) {
    try {
      const { data, error } = await supabase
        .from("sections")
        .insert([section])
        .select();
      if (error) throw error;
      return data[0];
    } catch (err) {
      console.error("Error adding section:", err);
      throw err;
    }
  },

  async updateSection(sectionId: string, sectionData: any) {
    try {
      const { data, error } = await supabase
        .from("sections")
        .update(sectionData)
        .eq("id", sectionId)
        .select();
      if (error) throw error;
      return data[0];
    } catch (err) {
      console.error(`Error updating section ${sectionId}:`, err);
      throw err;
    }
  },

  async deleteSection(sectionId: string) {
    try {
      const { error } = await supabase
        .from("sections")
        .delete()
        .eq("id", sectionId);
      if (error) throw error;
      return true;
    } catch (err) {
      console.error(`Error deleting section ${sectionId}:`, err);
      throw err;
    }
  },

  async getExamTeachers(examId: string) {
    try {
      const { data, error } = await supabase
        .from("exam_teachers")
        .select("teacher_id")
        .eq("exam_id", examId);
      if (error) throw error;
      return (data || []).map(item => item.teacher_id);
    } catch (err) {
      console.error(`Error fetching teachers for exam ${examId}:`, err);
      throw err;
    }
  }
};
