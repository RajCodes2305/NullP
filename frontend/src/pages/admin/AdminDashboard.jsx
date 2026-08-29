import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [students, setStudents] = useState([]);
    const [faculty, setFaculty] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [activeTab, setActiveTab] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get("tab") || "overview";
    });

    const setActiveTabWithUrl = (tab) => {
        setActiveTab(tab);
        const url = new URL(window.location);
        url.searchParams.set("tab", tab);
        window.history.replaceState({}, "", url);
    };
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Subject management
    const [showSubjectForm, setShowSubjectForm] = useState(false);
    const [editingSubject, setEditingSubject] = useState(null);
    const [subjectForm, setSubjectForm] = useState({ subject_code: "", subject_name: "", faculty_id: "" });
    const [subjectMessage, setSubjectMessage] = useState("");
    const [subjectError, setSubjectError] = useState("");
    const [savingSubject, setSavingSubject] = useState(false);

    // Student management
    const [showStudentForm, setShowStudentForm] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [studentForm, setStudentForm] = useState({ name: "", email: "", password: "", roll_no: "", division: "", semester: "", department: "" });
    const [studentMessage, setStudentMessage] = useState("");
    const [studentError, setStudentError] = useState("");
    const [savingStudent, setSavingStudent] = useState(false);

    // Faculty management
    const [showFacultyForm, setShowFacultyForm] = useState(false);
    const [editingFaculty, setEditingFaculty] = useState(null);
    const [facultyForm, setFacultyForm] = useState({ name: "", email: "", password: "", employee_id: "", department: "" });
    const [facultyMessage, setFacultyMessage] = useState("");
    const [facultyError, setFacultyError] = useState("");
    const [savingFaculty, setSavingFaculty] = useState(false);

    const storedUser = localStorage.getItem("nullsync_user");
    const user = storedUser ? JSON.parse(storedUser) : null;


    // ==========================================
    // LOAD DATA
    // ==========================================

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError("");
                const [statsRes, studentsRes, facultyRes, subjectsRes] = await Promise.all([
                    fetch("http://localhost:5000/api/admin/stats"),
                    fetch("http://localhost:5000/api/admin/students"),
                    fetch("http://localhost:5000/api/admin/faculty"),
                    fetch("http://localhost:5000/api/admin/subjects")
                ]);
                const statsData = await statsRes.json();
                const studentsData = await studentsRes.json();
                const facultyData = await facultyRes.json();
                const subjectsData = await subjectsRes.json();
                setStats(statsData.stats);
                setStudents(studentsData.students || []);
                setFaculty(facultyData.faculty || []);
                setSubjects(subjectsData.subjects || []);
            } catch (err) {
                console.error(err);
                setError("Unable to load admin data.");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);


    // ==========================================
    // RELOAD HELPERS
    // ==========================================

    const reloadStudents = async () => {
        const res = await fetch("http://localhost:5000/api/admin/students");
        const data = await res.json();
        if (data.success) setStudents(data.students || []);
    };

    const reloadFaculty = async () => {
        const res = await fetch("http://localhost:5000/api/admin/faculty");
        const data = await res.json();
        if (data.success) setFaculty(data.faculty || []);
    };

    const reloadSubjects = async () => {
        const res = await fetch("http://localhost:5000/api/admin/subjects");
        const data = await res.json();
        if (data.success) setSubjects(data.subjects || []);
    };


    // ==========================================
    // STUDENT MANAGEMENT
    // ==========================================

    const resetStudentForm = () => {
        setStudentForm({ name: "", email: "", password: "", roll_no: "", division: "", semester: "", department: "" });
        setEditingStudent(null);
        setShowStudentForm(false);
        setStudentMessage(""); setStudentError("");
    };

    const startEditStudent = (s) => {
        setEditingStudent(s);
        setStudentForm({ name: s.name || "", email: s.email || "", password: "", roll_no: s.roll_no || "", division: s.division || "", semester: s.semester || "", department: s.department || "" });
        setStudentMessage(""); setStudentError("");
        setShowStudentForm(true);
    };

    const saveStudent = async (e) => {
        e.preventDefault();
        setSavingStudent(true); setStudentMessage(""); setStudentError("");
        try {
            const isEditing = Boolean(editingStudent);
            const url = isEditing ? `http://localhost:5000/api/admin/students/${editingStudent.id}` : "http://localhost:5000/api/admin/students";
            const body = { ...studentForm };
            if (isEditing && (!body.password || body.password.trim() === "")) delete body.password;
            const res = await fetch(url, { method: isEditing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Failed to save student.");
            setStudentMessage(isEditing ? "Student updated successfully." : "Student added successfully.");
            setStudentForm({ name: "", email: "", password: "", roll_no: "", division: "", semester: "", department: "" });
            setEditingStudent(null); setShowStudentForm(false);
            await reloadStudents();
        } catch (err) {
            setStudentError(err.message || "Unable to save student.");
        } finally { setSavingStudent(false); }
    };

    const deleteStudent = async (id) => {
        if (!window.confirm("Are you sure you want to delete this student?")) return;
        try {
            setStudentMessage(""); setStudentError("");
            const res = await fetch(`http://localhost:5000/api/admin/students/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Failed to delete.");
            setStudentMessage("Student deleted successfully.");
            await reloadStudents();
        } catch (err) { setStudentError(err.message || "Unable to delete student."); }
    };


    // ==========================================
    // FACULTY MANAGEMENT
    // ==========================================

    const resetFacultyForm = () => {
        setFacultyForm({ name: "", email: "", password: "", employee_id: "", department: "" });
        setEditingFaculty(null);
        setShowFacultyForm(false);
        setFacultyMessage(""); setFacultyError("");
    };

    const startEditFaculty = (f) => {
        setEditingFaculty(f);
        setFacultyForm({ name: f.name || "", email: f.email || "", password: "", employee_id: f.employee_id || "", department: f.department || "" });
        setFacultyMessage(""); setFacultyError("");
        setShowFacultyForm(true);
    };

    const saveFaculty = async (e) => {
        e.preventDefault();
        setSavingFaculty(true); setFacultyMessage(""); setFacultyError("");
        try {
            const isEditing = Boolean(editingFaculty);
            const url = isEditing ? `http://localhost:5000/api/admin/faculty/${editingFaculty.id}` : "http://localhost:5000/api/admin/faculty";
            const body = { ...facultyForm };
            if (isEditing && (!body.password || body.password.trim() === "")) delete body.password;
            const res = await fetch(url, { method: isEditing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Failed to save faculty.");
            setFacultyMessage(isEditing ? "Faculty updated successfully." : "Faculty added successfully.");
            setFacultyForm({ name: "", email: "", password: "", employee_id: "", department: "" });
            setEditingFaculty(null); setShowFacultyForm(false);
            await reloadFaculty();
        } catch (err) {
            setFacultyError(err.message || "Unable to save faculty.");
        } finally { setSavingFaculty(false); }
    };

    const deleteFaculty = async (id) => {
        if (!window.confirm("Are you sure you want to delete this faculty member?")) return;
        try {
            setFacultyMessage(""); setFacultyError("");
            const res = await fetch(`http://localhost:5000/api/admin/faculty/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Failed to delete.");
            setFacultyMessage("Faculty deleted successfully.");
            await reloadFaculty();
        } catch (err) { setFacultyError(err.message || "Unable to delete faculty."); }
    };


    // ==========================================
    // SUBJECT MANAGEMENT
    // ==========================================

    const resetSubjectForm = () => {
        setSubjectForm({ subject_code: "", subject_name: "", faculty_id: "" });
        setEditingSubject(null); setShowSubjectForm(false);
        setSubjectMessage(""); setSubjectError("");
    };

    const startEditSubject = (s) => {
        setEditingSubject(s);
        setSubjectForm({ subject_code: s.subject_code || "", subject_name: s.subject_name || "", faculty_id: s.faculty_id ? String(s.faculty_id) : "" });
        setSubjectMessage(""); setSubjectError("");
        setShowSubjectForm(true);
    };

    const saveSubject = async (e) => {
        e.preventDefault();
        setSavingSubject(true); setSubjectMessage(""); setSubjectError("");
        try {
            const isEditing = Boolean(editingSubject);
            const url = isEditing ? `http://localhost:5000/api/admin/subjects/${editingSubject.id}` : "http://localhost:5000/api/admin/subjects";
            const res = await fetch(url, { method: isEditing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject_code: subjectForm.subject_code.trim(), subject_name: subjectForm.subject_name.trim(), faculty_id: subjectForm.faculty_id ? Number(subjectForm.faculty_id) : null }) });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Failed to save subject.");
            setSubjectMessage(isEditing ? "Subject updated successfully." : "Subject added successfully.");
            setSubjectForm({ subject_code: "", subject_name: "", faculty_id: "" });
            setEditingSubject(null); setShowSubjectForm(false);
            await reloadSubjects();
        } catch (err) { setSubjectError(err.message || "Unable to save subject."); }
        finally { setSavingSubject(false); }
    };

    const deleteSubject = async (id) => {
        if (!window.confirm("Are you sure you want to delete this subject?")) return;
        try {
            setSubjectMessage(""); setSubjectError("");
            const res = await fetch(`http://localhost:5000/api/admin/subjects/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Failed to delete.");
            setSubjectMessage("Subject deleted successfully.");
            await reloadSubjects();
        } catch (err) { setSubjectError(err.message || "Unable to delete subject."); }
    };


    const logout = () => {
        localStorage.removeItem("nullsync_user");
        navigate("/");
    };

    if (loading) {
        return (
            <div className="app-shell">
                <main className="main"><h2>Loading Admin Dashboard...</h2></main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="app-shell">
                <main className="main"><div className="error-message">{error}</div></main>
            </div>
        );
    }

    return (
        <div className="app-shell">

            {/* SIDEBAR */}
            <aside className="sidebar">
                <div className="brand">Null<span>Sync</span></div>
                <div className="role-pill">ADMIN</div>
                <nav>
                    <button className={activeTab === "overview" ? "nav-active" : ""} onClick={() => setActiveTabWithUrl("overview")}>Dashboard</button>
                    <button className={activeTab === "students" ? "nav-active" : ""} onClick={() => setActiveTabWithUrl("students")}>Students</button>
                    <button className={activeTab === "faculty" ? "nav-active" : ""} onClick={() => setActiveTabWithUrl("faculty")}>Faculty</button>
                    <button className={activeTab === "subjects" ? "nav-active" : ""} onClick={() => setActiveTabWithUrl("subjects")}>Subjects</button>
                    <button className={window.location.pathname === "/admin/timetable" ? "nav-active" : ""} onClick={() => navigate("/admin/timetable")}>Timetable</button>
                    <button className={window.location.pathname === "/notices" ? "nav-active" : ""} onClick={() => window.location.href = "/notices"}>Notices</button>
                </nav>
                <button className="logout" onClick={logout}>Logout</button>
            </aside>

            {/* MAIN */}
            <main className="main">

                <header className="page-header">
                    <div>
                        <h1>Admin Dashboard</h1>
                        <p>Manage and monitor NullSync.</p>
                    </div>
                    <div className="user-mini">
                        {user ? user.name : "Admin"}
                        <small>Administrator</small>
                    </div>
                </header>


                {/* ========== OVERVIEW ========== */}
                {activeTab === "overview" && (
                    <>
                        <section className="stats">
                            <div className="stat-card"><span>Total Students</span><strong>{stats?.students}</strong></div>
                            <div className="stat-card"><span>Total Faculty</span><strong>{stats?.faculty}</strong></div>
                            <div className="stat-card"><span>Total Subjects</span><strong>{stats?.subjects}</strong></div>
                            <div className="stat-card"><span>Average Attendance</span><strong>{stats?.averageAttendance}%</strong></div>
                        </section>
                        <section className="panel">
                            <div className="panel-head"><div><h2>System Overview</h2><p className="muted">Current NullSync database statistics.</p></div></div>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" }}>
                                <div><strong>{stats?.attendanceRecords}</strong><p className="muted">Attendance Records</p></div>
                                <div><strong>{students.length}</strong><p className="muted">Registered Students</p></div>
                                <div><strong>{faculty.length}</strong><p className="muted">Registered Faculty</p></div>
                            </div>
                        </section>
                    </>
                )}


                {/* ========== STUDENTS ========== */}
                {activeTab === "students" && (
                    <>
                        <section className="panel">
                            <div className="panel-head" style={{ alignItems: "center" }}>
                                <div><h2>Student Management</h2><p className="muted">Add, edit and remove students.</p></div>
                                <button className="primary" onClick={() => { setEditingStudent(null); setStudentForm({ name: "", email: "", password: "", roll_no: "", division: "", semester: "", department: "" }); setStudentMessage(""); setStudentError(""); setShowStudentForm(true); }}>+ Add Student</button>
                            </div>
                            {studentMessage && <div style={{ marginTop: "15px", padding: "10px 14px", borderRadius: "8px", background: "#dcfce7", color: "#166534", fontWeight: "600" }}>{studentMessage}</div>}
                            {studentError && <div style={{ marginTop: "15px", padding: "10px 14px", borderRadius: "8px", background: "#fee2e2", color: "#991b1b", fontWeight: "600" }}>{studentError}</div>}
                            {showStudentForm && (
                                <div style={{ marginTop: "20px", padding: "20px", border: "1px solid #e5e7eb", borderRadius: "10px" }}>
                                    <h3>{editingStudent ? "Edit Student" : "Add New Student"}</h3>
                                    <form onSubmit={saveStudent} className="timetable-form" style={{ marginTop: "15px" }}>
                                        <div className="timetable-form-group"><label>Full Name</label><input type="text" value={studentForm.name} onChange={e => setStudentForm({ ...studentForm, name: e.target.value })} required /></div>
                                        <div className="timetable-form-group"><label>Email</label><input type="email" value={studentForm.email} onChange={e => setStudentForm({ ...studentForm, email: e.target.value })} required /></div>
                                        <div className="timetable-form-group"><label>{editingStudent ? "New Password (leave blank to keep)" : "Password"}</label><input type="password" value={studentForm.password} onChange={e => setStudentForm({ ...studentForm, password: e.target.value })} required={!editingStudent} /></div>
                                        <div className="timetable-form-group"><label>Roll No</label><input type="text" value={studentForm.roll_no} onChange={e => setStudentForm({ ...studentForm, roll_no: e.target.value })} /></div>
                                        <div className="timetable-form-group"><label>Division</label><input type="text" value={studentForm.division} onChange={e => setStudentForm({ ...studentForm, division: e.target.value })} /></div>
                                        <div className="timetable-form-group"><label>Semester</label><input type="text" value={studentForm.semester} onChange={e => setStudentForm({ ...studentForm, semester: e.target.value })} /></div>
                                        <div className="timetable-form-group"><label>Department</label><input type="text" value={studentForm.department} onChange={e => setStudentForm({ ...studentForm, department: e.target.value })} /></div>
                                        <div className="timetable-form-actions">
                                            <button type="submit" className="primary" disabled={savingStudent}>{savingStudent ? "Saving..." : editingStudent ? "Update Student" : "Add Student"}</button>
                                            <button type="button" className="secondary" onClick={resetStudentForm} disabled={savingStudent}>Cancel</button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </section>

                        {(() => {
                            const grouped = {};
                            students.forEach(s => {
                                const div = s.division || "Unassigned";
                                if (!grouped[div]) grouped[div] = [];
                                grouped[div].push(s);
                            });
                            const divKeys = Object.keys(grouped).sort();
                            return divKeys.map(div => (
                                <section key={div} className="panel" style={{ borderLeft: "4px solid var(--primary)" }}>
                                    <div className="panel-head">
                                        <div>
                                            <h2 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                Division {div}
                                                <span className="badge">{grouped[div].length} students</span>
                                            </h2>
                                        </div>
                                    </div>
                                    <div className="table-wrap">
                                        <table>
                                            <thead><tr><th>Roll No</th><th>Name</th><th>Email</th><th>Semester</th><th>Department</th><th>Actions</th></tr></thead>
                                            <tbody>
                                                {grouped[div].map(s => (
                                                    <tr key={s.id}>
                                                        <td>{s.roll_no}</td>
                                                        <td><strong>{s.name}</strong></td>
                                                        <td>{s.email}</td>
                                                        <td>{s.semester}</td>
                                                        <td>{s.department}</td>
                                                        <td><div className="table-actions">
                                                            <button className="secondary" onClick={() => startEditStudent(s)}>✏️ Edit</button>
                                                            <button className="danger" onClick={() => deleteStudent(s.id)}>🗑 Delete</button>
                                                        </div></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            ));
                        })()}
                    </>
                )}


                {/* ========== FACULTY ========== */}
                {activeTab === "faculty" && (
                    <>
                        <section className="panel">
                            <div className="panel-head" style={{ alignItems: "center" }}>
                                <div><h2>Faculty Management</h2><p className="muted">Add, edit and remove faculty members.</p></div>
                                <button className="primary" onClick={() => { setEditingFaculty(null); setFacultyForm({ name: "", email: "", password: "", employee_id: "", department: "" }); setFacultyMessage(""); setFacultyError(""); setShowFacultyForm(true); }}>+ Add Faculty</button>
                            </div>
                            {facultyMessage && <div style={{ marginTop: "15px", padding: "10px 14px", borderRadius: "8px", background: "#dcfce7", color: "#166534", fontWeight: "600" }}>{facultyMessage}</div>}
                            {facultyError && <div style={{ marginTop: "15px", padding: "10px 14px", borderRadius: "8px", background: "#fee2e2", color: "#991b1b", fontWeight: "600" }}>{facultyError}</div>}
                            {showFacultyForm && (
                                <div style={{ marginTop: "20px", padding: "20px", border: "1px solid #e5e7eb", borderRadius: "10px" }}>
                                    <h3>{editingFaculty ? "Edit Faculty" : "Add New Faculty"}</h3>
                                    <form onSubmit={saveFaculty} className="timetable-form" style={{ marginTop: "15px" }}>
                                        <div className="timetable-form-group"><label>Full Name</label><input type="text" value={facultyForm.name} onChange={e => setFacultyForm({ ...facultyForm, name: e.target.value })} required /></div>
                                        <div className="timetable-form-group"><label>Email</label><input type="email" value={facultyForm.email} onChange={e => setFacultyForm({ ...facultyForm, email: e.target.value })} required /></div>
                                        <div className="timetable-form-group"><label>{editingFaculty ? "New Password (leave blank to keep)" : "Password"}</label><input type="password" value={facultyForm.password} onChange={e => setFacultyForm({ ...facultyForm, password: e.target.value })} required={!editingFaculty} /></div>
                                        <div className="timetable-form-group"><label>Employee ID</label><input type="text" value={facultyForm.employee_id} onChange={e => setFacultyForm({ ...facultyForm, employee_id: e.target.value })} /></div>
                                        <div className="timetable-form-group"><label>Department</label><input type="text" value={facultyForm.department} onChange={e => setFacultyForm({ ...facultyForm, department: e.target.value })} /></div>
                                        <div className="timetable-form-actions">
                                            <button type="submit" className="primary" disabled={savingFaculty}>{savingFaculty ? "Saving..." : editingFaculty ? "Update Faculty" : "Add Faculty"}</button>
                                            <button type="button" className="secondary" onClick={resetFacultyForm} disabled={savingFaculty}>Cancel</button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </section>
                        <section className="panel">
                            <div className="panel-head"><div><h2>All Faculty</h2><p className="muted">Registered faculty.</p></div></div>
                            <div className="table-wrap">
                                <table>
                                    <thead><tr><th>Employee ID</th><th>Name</th><th>Email</th><th>Department</th><th>Actions</th></tr></thead>
                                    <tbody>
                                        {faculty.length === 0 ? (
                                            <tr><td colSpan="5" style={{ textAlign: "center" }}>No faculty found.</td></tr>
                                        ) : faculty.map(f => (
                                            <tr key={f.id}>
                                                <td>{f.employee_id}</td>
                                                <td><strong>{f.name}</strong></td>
                                                <td>{f.email}</td>
                                                <td>{f.department}</td>
                                                <td><div className="table-actions">
                                                    <button className="secondary" onClick={() => startEditFaculty(f)}>✏️ Edit</button>
                                                    <button className="danger" onClick={() => deleteFaculty(f.id)}>🗑 Delete</button>
                                                </div></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                )}


                {/* ========== SUBJECTS ========== */}
                {activeTab === "subjects" && (
                    <>
                        <section className="panel">
                            <div className="panel-head" style={{ alignItems: "center" }}>
                                <div><h2>Subject Management</h2><p className="muted">Add, edit, delete and assign faculty to subjects.</p></div>
                                <button className="primary" onClick={() => { setEditingSubject(null); setSubjectForm({ subject_code: "", subject_name: "", faculty_id: "" }); setSubjectMessage(""); setSubjectError(""); setShowSubjectForm(true); }}>+ Add Subject</button>
                            </div>
                            {subjectMessage && <div style={{ marginTop: "15px", padding: "10px 14px", borderRadius: "8px", background: "#dcfce7", color: "#166534", fontWeight: "600" }}>{subjectMessage}</div>}
                            {subjectError && <div style={{ marginTop: "15px", padding: "10px 14px", borderRadius: "8px", background: "#fee2e2", color: "#991b1b", fontWeight: "600" }}>{subjectError}</div>}
                            {showSubjectForm && (
                                <div style={{ marginTop: "20px", padding: "20px", border: "1px solid #e5e7eb", borderRadius: "10px" }}>
                                    <h3>{editingSubject ? "Edit Subject" : "Add New Subject"}</h3>
                                    <form onSubmit={saveSubject} className="timetable-form" style={{ marginTop: "15px" }}>
                                        <div className="timetable-form-group"><label>Subject Code</label><input type="text" value={subjectForm.subject_code} onChange={e => setSubjectForm({ ...subjectForm, subject_code: e.target.value })} placeholder="e.g. CSD201" required /></div>
                                        <div className="timetable-form-group"><label>Subject Name</label><input type="text" value={subjectForm.subject_name} onChange={e => setSubjectForm({ ...subjectForm, subject_name: e.target.value })} placeholder="e.g. Data Structures" required /></div>
                                        <div className="timetable-form-group">
                                            <label>Assign Faculty</label>
                                            <select value={subjectForm.faculty_id} onChange={e => setSubjectForm({ ...subjectForm, faculty_id: e.target.value })}>
                                                <option value="">Not Assigned</option>
                                                {faculty.map(f => <option key={f.id} value={f.id}>{f.name}{f.employee_id ? ` (${f.employee_id})` : ""}</option>)}
                                            </select>
                                        </div>
                                        <div className="timetable-form-actions">
                                            <button type="submit" className="primary" disabled={savingSubject}>{savingSubject ? "Saving..." : editingSubject ? "Update Subject" : "Add Subject"}</button>
                                            <button type="button" className="secondary" onClick={resetSubjectForm} disabled={savingSubject}>Cancel</button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </section>
                        <section className="panel">
                            <div className="panel-head"><div><h2>All Subjects</h2><p className="muted">Manage subjects and their assigned faculty.</p></div></div>
                            <div className="table-wrap">
                                <table>
                                    <thead><tr><th>Code</th><th>Subject</th><th>Faculty</th><th>Actions</th></tr></thead>
                                    <tbody>
                                        {subjects.length === 0 ? (
                                            <tr><td colSpan="4" style={{ textAlign: "center" }}>No subjects found.</td></tr>
                                        ) : subjects.map(s => (
                                            <tr key={s.id}>
                                                <td><strong>{s.subject_code}</strong></td>
                                                <td>{s.subject_name}</td>
                                                <td>{s.faculty_name || <span className="muted">Not Assigned</span>}</td>
                                                <td><div className="table-actions">
                                                    <button className="secondary" onClick={() => startEditSubject(s)}>✏️ Edit</button>
                                                    <button className="danger" onClick={() => deleteSubject(s.id)}>🗑 Delete</button>
                                                </div></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                )}

            </main>
        </div>
    );
}

export default AdminDashboard;
