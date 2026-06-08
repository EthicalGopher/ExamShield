# ExamShield Database Schema Migration Commands

This document contains the consolidated PostgreSQL / Supabase SQL commands to completely rebuild and initialize the database.

> [!IMPORTANT]
> If you see the error: **`Could not find the table 'public.examinations' in the schema cache`**, it means Supabase's API gateway cache is out-of-date and hasn't recognized the new tables yet.
>
> To fix this immediately, run this command in your Supabase SQL Editor:
> ```sql
> NOTIFY pgrst, 'reload schema';
> ```
> This forces Supabase to reload its API table mapping.

---

## Consolidated Database Setup Script

Copy and run the following script in the Supabase SQL Editor:

```sql
-- =========================================================================
-- 1. DROP EXISTING TABLES (IF ANY) TO ENSURE CLEAN INSTALLATION
-- =========================================================================
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS leak_investigations CASCADE;
DROP TABLE IF EXISTS distribution_status CASCADE;
DROP TABLE IF EXISTS questions CASCADE;
DROP TABLE IF EXISTS exam_teachers CASCADE;
DROP TABLE IF EXISTS teachers CASCADE;
DROP TABLE IF EXISTS sections CASCADE;
DROP TABLE IF EXISTS exam_centers CASCADE;
DROP TABLE IF EXISTS examinations CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

-- =========================================================================
-- 2. CREATE SCHEMA TABLES WITH CONSTRAINTS
-- =========================================================================

-- Examinations Table
CREATE TABLE examinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    subject_code TEXT NOT NULL,
    exam_date TEXT NOT NULL,
    duration INTEGER NOT NULL DEFAULT 180,
    total_marks INTEGER NOT NULL DEFAULT 100,
    instructions TEXT,
    status TEXT NOT NULL DEFAULT 'Draft',
    theme_class TEXT NOT NULL DEFAULT 'primary',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Sections Table
CREATE TABLE sections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    exam_id UUID REFERENCES examinations(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    question_type TEXT NOT NULL,
    total_questions INTEGER NOT NULL,
    marks_per_question INTEGER NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 30
);

-- Teachers Table
CREATE TABLE teachers (
    -- Basic Information
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(20),
    institution VARCHAR(255),
    department VARCHAR(255),
    subject_expertise VARCHAR(255),
    experience_years INTEGER NOT NULL DEFAULT 0,
    designation VARCHAR(100),
    
    -- Account Information
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Question Setter',
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,

    -- Role and Status Constraints
    CONSTRAINT chk_teacher_role CHECK (role IN ('Question Setter', 'Reviewer', 'Moderator')),
    CONSTRAINT chk_teacher_status CHECK (status IN ('Active', 'Inactive', 'Suspended'))
);

-- Exam Teachers Table (Join Table)
CREATE TABLE exam_teachers (
    teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE NOT NULL,
    exam_id UUID REFERENCES examinations(id) ON DELETE CASCADE NOT NULL,
    PRIMARY KEY (teacher_id, exam_id)
);

-- Questions Table
CREATE TABLE questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    exam_id UUID REFERENCES examinations(id) ON DELETE CASCADE NOT NULL,
    section_name TEXT NOT NULL,
    type_label TEXT NOT NULL,
    difficulty_label TEXT NOT NULL,
    difficulty_color_class TEXT NOT NULL,
    marks TEXT NOT NULL,
    question TEXT NOT NULL,
    author_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Exam Centers Table
CREATE TABLE exam_centers (
    -- Basic Information
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    center_code VARCHAR(50) UNIQUE NOT NULL,
    center_name VARCHAR(255) NOT NULL,
    state VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    address TEXT,
    pincode VARCHAR(20),
    
    -- Center Administration
    director_name VARCHAR(255) NOT NULL,
    director_email VARCHAR(255) NOT NULL,
    director_phone VARCHAR(20) NOT NULL,
    
    -- Capacity Info
    capacity INTEGER NOT NULL DEFAULT 0,
    rooms INTEGER NOT NULL DEFAULT 0,
    total_computers INTEGER NOT NULL DEFAULT 0,
    authorized_printers INTEGER NOT NULL DEFAULT 0,
    
    -- Status
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    last_active TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,

    -- Status Constraint
    CONSTRAINT chk_center_status CHECK (status IN ('Active', 'Inactive', 'Printing', 'Suspended', 'Under Investigation'))
);

-- Distribution Status Table
CREATE TABLE distribution_status (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    exam_id UUID REFERENCES examinations(id) ON DELETE CASCADE NOT NULL,
    center_id UUID REFERENCES exam_centers(id) ON DELETE CASCADE NOT NULL,
    assigned_copies integer NOT NULL DEFAULT 0,
    approved_copies integer NOT NULL DEFAULT 0,
    printed_copies integer NOT NULL DEFAULT 0,
    assigned_by TEXT NOT NULL DEFAULT 'Admin',
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    approved_at TIMESTAMP WITH TIME ZONE,
    printing_window TEXT,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    status TEXT NOT NULL DEFAULT 'Awaiting Approval'
);

-- Audit Logs Table
CREATE TABLE audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    exam_id UUID REFERENCES examinations(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    message TEXT NOT NULL,
    user_info TEXT NOT NULL,
    ip_address TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Leak Investigations Table
CREATE TABLE leak_investigations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    exam_id UUID REFERENCES examinations(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    detected_date TEXT NOT NULL,
    threat_level TEXT NOT NULL DEFAULT 'CRITICAL',
    primary_suspect_center_id UUID REFERENCES exam_centers(id) ON DELETE SET NULL,
    confidence_score INTEGER NOT NULL DEFAULT 50,
    status TEXT NOT NULL DEFAULT 'Open',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Admins Table
CREATE TABLE admins (
    -- Basic Information
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(20),
    
    -- Account Information
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Super Admin',
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    
    -- Security & Logs
    last_login TIMESTAMP WITH TIME ZONE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,

    -- Role and Status Constraints
    CONSTRAINT chk_admin_role CHECK (role IN ('Super Admin', 'Security Auditor', 'Operations Manager')),
    CONSTRAINT chk_admin_status CHECK (status IN ('Active', 'Inactive', 'Suspended'))
);

-- =========================================================================
-- 3. ENABLE ROW LEVEL SECURITY (RLS) FOR ALL TABLES
-- =========================================================================
ALTER TABLE examinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE distribution_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE leak_investigations ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 4. CREATE RLS POLICIES FOR ANONYMOUS & AUTHENTICATED ACCESS
-- =========================================================================
CREATE POLICY "Allow public read examinations" ON examinations FOR SELECT USING (true);
CREATE POLICY "Allow public insert examinations" ON examinations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update examinations" ON examinations FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete examinations" ON examinations FOR DELETE USING (true);

CREATE POLICY "Allow public read sections" ON sections FOR SELECT USING (true);
CREATE POLICY "Allow public insert sections" ON sections FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update sections" ON sections FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete sections" ON sections FOR DELETE USING (true);

CREATE POLICY "Allow public read teachers" ON teachers FOR SELECT USING (true);
CREATE POLICY "Allow public insert teachers" ON teachers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update teachers" ON teachers FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read exam_teachers" ON exam_teachers FOR SELECT USING (true);
CREATE POLICY "Allow public insert exam_teachers" ON exam_teachers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete exam_teachers" ON exam_teachers FOR DELETE USING (true);

CREATE POLICY "Allow public read questions" ON questions FOR SELECT USING (true);
CREATE POLICY "Allow public insert questions" ON questions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update questions" ON questions FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read exam_centers" ON exam_centers FOR SELECT USING (true);
CREATE POLICY "Allow public insert exam_centers" ON exam_centers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update exam_centers" ON exam_centers FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read distribution" ON distribution_status FOR SELECT USING (true);
CREATE POLICY "Allow public insert distribution" ON distribution_status FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update distribution" ON distribution_status FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read audit_logs" ON audit_logs FOR SELECT USING (true);
CREATE POLICY "Allow public insert audit_logs" ON audit_logs FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read leak_investigations" ON leak_investigations FOR SELECT USING (true);
CREATE POLICY "Allow public insert leak_investigations" ON leak_investigations FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read admins" ON admins FOR SELECT USING (true);
CREATE POLICY "Allow public insert admins" ON admins FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update admins" ON admins FOR UPDATE USING (true) WITH CHECK (true);

-- =========================================================================
-- 5. SEED INITIAL DATA FOR VERIFICATION
-- =========================================================================

-- Insert Exams
INSERT INTO examinations (id, title, code, subject_code, exam_date, duration, total_marks, instructions, status, theme_class)
VALUES 
('b1010000-0000-0000-0000-000000000000', 'National Biology Entrance Examination 2026', 'EX-BIO-26', 'BIO-203', 'May 15, 2026', 180, 100, 'Standard biology entrance instructions.', 'Draft', 'primary'),
('b1020000-0000-0000-0000-000000000000', 'National Physics Entrance Examination 2026', 'EX-PHY-26', 'PHY-101', 'May 18, 2026', 180, 100, 'Standard physics entrance instructions.', 'Under Review', 'secondary')
ON CONFLICT (id) DO NOTHING;

-- Insert Sections
INSERT INTO sections (exam_id, name, question_type, total_questions, marks_per_question)
VALUES 
('b1010000-0000-0000-0000-000000000000', 'Section A', 'MCQ', 20, 1),
('b1010000-0000-0000-0000-000000000000', 'Section B', 'Short Answer', 10, 3),
('b1010000-0000-0000-0000-000000000000', 'Section C', 'Long Case', 5, 10);

-- Insert Teachers
INSERT INTO teachers (full_name, email, phone_number, institution, department, subject_expertise, experience_years, designation, username, password_hash, role, status)
VALUES 
('Dr. Sharma', 'drsharma@examshield.org', '+919876543211', 'National Science Inst.', 'Biology', 'Genetics', 15, 'Professor', 'drsharma', '$2b$12$SecurePasswordHash...', 'Question Setter', 'Active'),
('Prof. T. Verma', 'tverma@examshield.org', '+919876543212', 'Delhi University', 'Mathematics', 'Calculus', 18, 'Professor', 'tverma', '$2b$12$SecurePasswordHash...', 'Reviewer', 'Active'),
('Ankita Rao', 'arao@examshield.org', '+919876543213', 'IIT Bombay', 'Physics', 'Mechanics', 5, 'Assistant Professor', 'ankitarao', '$2b$12$SecurePasswordHash...', 'Reviewer', 'Active')
ON CONFLICT (username) DO NOTHING;

-- Insert Questions
INSERT INTO questions (exam_id, section_name, type_label, difficulty_label, difficulty_color_class, marks, author_name, question, status)
VALUES 
('b1010000-0000-0000-0000-000000000000', 'Section A', 'Short Answer', 'Medium', 'text-secondary bg-secondary/10 border-secondary/20', '3 Marks', 'Dr. Das', 'Briefly explain the role of RuBisCO in the Calvin cycle and discuss one condition under which its oxygenase activity exceeds its carboxylase activity.', 'Pending'),
('b1010000-0000-0000-0000-000000000000', 'Section A', 'Long Case', 'Hard', 'text-error bg-error/10 border-error/20', '10 Marks', 'Dr. Sharma', 'Design an experiment to trace the path of carbon in photosynthesis using a radioactive isotope. Predict the sequence of intermediates you would expect to identify.', 'Pending');

-- Insert Exam Centers
INSERT INTO exam_centers (center_code, center_name, state, district, address, pincode, director_name, director_email, director_phone, capacity, rooms, total_computers, authorized_printers, status)
VALUES 
('C-4092-B', 'Guwahati Examination Hub', 'Assam', 'Kamrup Metropolitan', 'Sector 4, G.S. Road, Guwahati', '781005', 'Rajesh Sharma', 'director.gh@examshield.org', '+919876543212', 15000, 45, 1200, 4, 'Active'),
('S-1108-A', 'Silchar Hub', 'Assam', 'Cachar', 'Silchar Bypass Rd', '788015', 'M. Rossi', 'director.sh@examshield.org', '+919876543213', 12000, 35, 950, 3, 'Active'),
('D-2204-C', 'Dibrugarh Hub', 'Assam', 'Dibrugarh', 'University Rd, Dibrugarh', '786004', 'Dr. J. K. Phukan', 'director.dh@examshield.org', '+919876543214', 18000, 50, 1400, 5, 'Active')
ON CONFLICT (center_code) DO NOTHING;

-- Insert Distribution Status
INSERT INTO distribution_status (exam_id, center_id, assigned_copies, approved_copies, printed_copies, status, printing_window)
SELECT 
  'b1010000-0000-0000-0000-000000000000', 
  id, 
  CASE WHEN center_name LIKE 'Guwahati%' THEN 12500 WHEN center_name LIKE 'Dibrugarh%' THEN 14000 ELSE 10800 END,
  CASE WHEN center_name LIKE 'Guwahati%' THEN 0 WHEN center_name LIKE 'Dibrugarh%' THEN 14000 ELSE 10800 END,
  CASE WHEN center_name LIKE 'Guwahati%' THEN 0 WHEN center_name LIKE 'Dibrugarh%' THEN 0 ELSE 3240 END,
  CASE WHEN center_name LIKE 'Guwahati%' THEN 'Awaiting Approval' WHEN center_name LIKE 'Dibrugarh%' THEN 'Approved' ELSE 'Printing' END,
  CASE WHEN center_name LIKE 'Guwahati%' THEN NULL WHEN center_name LIKE 'Dibrugarh%' THEN '08:00 AM - 10:00 AM' ELSE '09:00 AM - 12:00 PM' END
FROM exam_centers
WHERE center_name IN ('Guwahati Examination Hub', 'Dibrugarh Hub', 'Silchar Hub');

-- Insert Leak Investigation
INSERT INTO leak_investigations (exam_id, title, detected_date, threat_level, primary_suspect_center_id, confidence_score, status)
SELECT 
  'b1010000-0000-0000-0000-000000000000',
  'Advanced Mathematics - Paper II',
  'Oct 12, 11:45 AM',
  'CRITICAL',
  id,
  98,
  'Open'
FROM exam_centers
WHERE center_code = 'C-4092-B'
LIMIT 1;

-- Insert Audit Logs
INSERT INTO audit_logs (category, message, user_info, ip_address)
VALUES
('Examination', 'Admin created examination', 'Admin (ID: 1042)', '192.168.1.45'),
('User Action', 'Teacher assigned', 'Admin (ID: 1042)', '192.168.1.45'),
('Approval', 'Question approved', 'Reviewer (ID: 2011)', '10.4.11.2'),
('Examination', 'Paper generated', 'System Auto', '127.0.0.1'),
('Distribution', 'Guwahati Hub approved distribution', 'Center Director', '127.0.0.1'),
('Security', 'Anomalous login attempt blocked', 'Security System', '89.207.12.190');

-- Insert Admin
INSERT INTO admins (full_name, email, phone_number, username, password_hash, role, status)
VALUES (
    'System Administrator', 
    'admin@examshield.gov.in', 
    '+919876543210', 
    'sysadmin', 
    '$2b$12$SecurePasswordHashForSysAdminHere...', 
    'Super Admin', 
    'Active'
) ON CONFLICT (username) DO NOTHING;

-- =========================================================================
-- 6. RELOAD API GATEWAY SCHEMA CACHE
-- =========================================================================
NOTIFY pgrst, 'reload schema';
```

---

## Additional Seed Data: Dr. Sharma's Question Submissions

Run this script in the Supabase SQL Editor to insert a comprehensive set of biology exam questions authored by **Dr. Sharma** for the *National Biology Entrance Examination 2026* (ID: `b1010000-0000-0000-0000-000000000000`):

```sql
-- Insert Additional Questions by Dr. Sharma
INSERT INTO questions (exam_id, section_name, type_label, difficulty_label, difficulty_color_class, marks, author_name, question, status)
VALUES 
-- Section A: MCQ (1 Mark)
('b1010000-0000-0000-0000-000000000000', 'Section A', 'MCQ', 'Easy', 'text-[#10b981] bg-[#10b981]/10 border-[#10b981]/20', '1 Mark', 'Dr. Sharma', 'Which chromosomal aberration is responsible for Cri-du-chat syndrome in humans?

Option A: Duplication of short arm of chromosome 5
Option B: Deletion of short arm of chromosome 5
Option C: Trisomy of chromosome 18
Option D: Monosomy of chromosome X', 'Pending'),
('b1010000-0000-0000-0000-000000000000', 'Section A', 'MCQ', 'Medium', 'text-secondary bg-secondary/10 border-secondary/20', '1 Mark', 'Dr. Sharma', 'In a dihybrid cross of two heterozygous individuals (AaBb x AaBb), assuming independent assortment, what is the probability of obtaining an offspring with the genotype AABb?

Option A: 1/16
Option B: 1/8
Option C: 3/16
Option D: 1/4', 'Pending'),
('b1010000-0000-0000-0000-000000000000', 'Section A', 'MCQ', 'Medium', 'text-secondary bg-secondary/10 border-secondary/20', '1 Mark', 'Dr. Sharma', 'Which post-transcriptional modification is primarily responsible for producing different functional mRNA variants from a single pre-mRNA transcript?

Option A: 5'' Capping
Option B: Alternative Splicing
Option C: Polyadenylation
Option D: RNA Editing', 'Pending'),

-- Section B: Short Answer (3 Marks)
('b1010000-0000-0000-0000-000000000000', 'Section B', 'Short Answer', 'Medium', 'text-secondary bg-secondary/10 border-secondary/20', '3 Marks', 'Dr. Sharma', 'Explain the mechanism of action of the Lac Operon in Escherichia coli under conditions where both lactose and glucose are present in the growth medium.', 'Pending'),
('b1010000-0000-0000-0000-000000000000', 'Section B', 'Short Answer', 'Easy', 'text-[#10b981] bg-[#10b981]/10 border-[#10b981]/20', '3 Marks', 'Dr. Sharma', 'Describe the concept of codominance and incomplete dominance using suitable biological examples. How do their F2 phenotypic ratios differ from classical Mendelian genetics?', 'Pending'),

-- Section C: Long Case (10 Marks)
('b1010000-0000-0000-0000-000000000000', 'Section C', 'Long Case', 'Hard', 'text-error bg-error/10 border-error/20', '10 Marks', 'Dr. Sharma', 'A patient presents with symptoms of a rare metabolic disorder. Pedigree analysis strongly suggests a maternal mitochondrial inheritance pattern. Design a detailed molecular diagnostic protocol using PCR and restriction fragment length polymorphism (RFLP) to identify the causative mutation in the MT-ND1 gene. Specify your positive and negative control setup.', 'Pending'),
('b1010000-0000-0000-0000-000000000000', 'Section C', 'Long Case', 'Hard', 'text-error bg-error/10 border-error/20', '10 Marks', 'Dr. Sharma', 'Analyze the genetic basis of CRISPR-Cas9 genome editing. Detail the function of the single guide RNA (sgRNA) and the Cas9 endonuclease. Discuss two major mechanisms of double-strand break repair (NHEJ and HDR) triggered by Cas9 cleavage, and explain how researchers exploit these pathways for gene knockout versus gene knock-in applications.', 'Pending');

-- Reload Schema Cache
NOTIFY pgrst, 'reload schema';
```

