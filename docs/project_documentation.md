# EduTrack – Smart Student Marks Management System
## Comprehensive Project Documentation

### 1. Project Overview
**EduTrack – Smart Student Marks Management System** is a full-stack college internal examination management platform built with **React.js + Tailwind CSS**, **Spring Boot 3 (Java)**, and **Supabase (PostgreSQL)**.

It digitizes internal test mark entry (`IT1` and `IT2`, each out of 50), enforces automated server-side score conversion (`((IT1 + IT2) / 100) × 40`), evaluates dual pass criteria (individual ≥ 30/50 and combined ≥ 60/100), assigns grades using admin-configurable thresholds, enforces role-based access control via JWT + BCrypt, and generates downloadable PDF result statements.

---

### 2. Internal Marks Calculation Rules
1. **Input Validation**:
   - `Internal Test 1 (IT1)` ∈ `[0.00, 50.00]`
   - `Internal Test 2 (IT2)` ∈ `[0.00, 50.00]`
   - Stored and rounded to 2 decimal places (`RoundingMode.HALF_UP`).
2. **Formulas**:
   - `Total Marks = IT1 + IT2` (out of 100)
   - `Converted Marks = ((IT1 + IT2) / 100) × 40` (out of 40)
3. **Pass Criteria**:
   - `PASS` if and only if: `IT1 >= 30.00` **AND** `IT2 >= 30.00` **AND** `Total Marks >= 60.00` (i.e. `Converted Marks >= 24.00`).
   - `FAIL` if either individual test is `< 30.00` or combined total is `< 60.00`.
4. **Grade Resolution**:
   - If `Result == FAIL`, Grade is `F`.
   - If `Result == PASS`, the highest `minimum_mark <= Converted Marks` from `grade_rules` is selected.
   - All calculations execute on the backend (`MarksCalculationService.java`); client previews are purely visual.

---

### 3. Database Architecture (Supabase PostgreSQL)
Normalized PostgreSQL schema with Row-Level Security (RLS) in [`database/edutrack_db.sql`](../database/edutrack_db.sql):
- `users`: Credentials (`username`, BCrypt `password`, `role`, `email`, `active`, `created_at`).
- `students`: Student profile linked 1:1 to `users` (`student_name`, `registration_number`, `class_name`, `email`).
- `teachers`: Teacher profile linked 1:1 to `users` (`teacher_name`, `email`, `department`).
- `parents`: Read-only parent account linked 1:1 to `users` and N:1 to `students` (`parent_name`, `student_id`).
- `subjects`: Master subject catalog (`subject_code`, `subject_name`).
- `teacher_subjects`: Unique `(teacher_id, subject_id)` faculty-subject assignments.
- `marks`: Unique `(student_id, subject_id)` marks & computed results (`internal_test_1`, `internal_test_2`, `total_marks`, `converted_marks`, `grade`, `result`, `created_at`, `updated_at`).
- `grade_rules`: Configurable thresholds (`minimum_mark`, `grade`, `description`).
- `app_settings`: Institution settings (`college_name`).

---

### 4. REST API Endpoints
| Module | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| Auth | `POST /api/auth/login` | Public | Authenticate & receive JWT |
| Auth | `POST /api/auth/register` | Public | Student self-registration |
| Auth | `POST /api/auth/logout` | Public | Stateless logout |
| Auth | `POST /api/auth/change-password` | Authenticated | Change own password |
| Students | `GET /api/students` | Admin, Teacher | List / search students |
| Students | `POST/PUT/DELETE /api/students/**` | Admin | Manage student records |
| Teachers | `GET /api/teachers` | Admin, Teacher | List faculty & subjects |
| Teachers | `POST/PUT/DELETE /api/teachers/**` | Admin | Manage faculty & assign subjects |
| Subjects | `GET /api/subjects` | Authenticated | List subjects (`?assignedOnly=true`) |
| Subjects | `POST/PUT/DELETE /api/subjects/**` | Admin | Manage subject catalog |
| Marks | `GET /api/marks` | Authenticated | Role-filtered marks list |
| Marks | `POST/PUT/DELETE /api/marks/**` | Admin, Teacher | Create/update/delete marks |
| Results | `GET /api/results/student/{studentId}` | Role-scoped | Student result statement |
| Results | `GET /api/results/subject/{subjectId}` | Admin, Teacher | Subject-wise student results |
| Results | `GET /api/results/report/{studentId}` | Role-scoped | Download official PDF report |
| Settings | `GET/PUT /api/grade-rules/**` | Auth / Admin | Configurable grade thresholds |
| Settings | `GET/PUT /api/settings/**` | Public / Admin | Configurable college name |

---

### 5. Security Design
- **BCrypt** (`BCryptPasswordEncoder(10)`) hashes all passwords before database persistence.
- **Stateless JWT** (`HS256`) issued on login and validated by `JwtAuthenticationFilter`.
- **Method- and Route-level RBAC** (`@PreAuthorize` + `SecurityFilterChain`).
- **Horizontal Privilege Isolation**: Students and Parents can only read their own / linked student's marks and PDF reports (`403 Forbidden` otherwise). Teachers can only enter/update marks for subjects assigned in `teacher_subjects`.
- **Environment-based Configuration**: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` are injected via environment variables with no hardcoded production credentials.
