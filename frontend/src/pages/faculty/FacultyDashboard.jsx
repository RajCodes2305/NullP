import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

function FacultyDashboard() {
    const navigate = useNavigate();

    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [facultyTimetable, setFacultyTimetable] = useState([]);
    const [attendanceStatus, setAttendanceStatus] = useState({});
    const [selectedSubject, setSelectedSubject] = useState("");
    const [selectedClass, setSelectedClass] = useState(null);
    const [attendance, setAttendance] = useState({});
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [belowThreshold, setBelowThreshold] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadingAttendance, setLoadingAttendance] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [activeTab, setActiveTab] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get("tab") || "overview";
    });

    const storedUser = localStorage.getItem("nullsync_user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    const todayDay = new Date().toLocaleDateString("en-US", { weekday: "long" });
    const todaysClasses = facultyTimetable.filter(item => item.day_of_week === todayDay);

    // Students filtered by selected class division
    const filteredStudents = selectedClass
        ? students.filter(s => s.division === selectedClass.division)
        : [];

    // Use a stable reference for the student IDs to avoid useEffect re-runs
    const filteredStudentIds = filteredStudents.map(s => s.id).join(",");
    const prevStudentIdsRef = useRef("");

    const setTab = (tab) => {
        setActiveTab(tab);
        setSelectedClass(null);
        setAttendance({});
        setMessage("");
        setError("");
        const url = new URL(window.location);
        url.searchParams.set("tab", tab);
        window.history.replaceState({}, "", url);
    };

    // ==========================================
    // LOAD DATA
    // ==========================================
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError("");
                if (!user || user.role !== "faculty") throw new Error("Faculty login not found.");

                const profileRes = await fetch("http://localhost:5000/api/auth/profile/" + user.id);
                const profileData = await profileRes.json();
                if (!profileData.success) throw new Error("Profile could not be loaded.");
                const facultyId = profileData.profile.id;

                const [studentsRes, subjectsRes, timetableRes, belowRes] = await Promise.all([
                    fetch("http://localhost:5000/api/attendance/students"),
                    fetch("http://localhost:5000/api/attendance/subjects?facultyId=" + facultyId),
                    fetch("http://localhost:5000/api/timetable/faculty/" + facultyId),
                    fetch("http://localhost:5000/api/attendance/below-threshold/" + facultyId)
                ]);

                const studentsData = await studentsRes.json();
                if (studentsData.success) setStudents(studentsData.students || []);

                const subjectsData = await subjectsRes.json();
                if (subjectsData.success) {
                    setSubjects(subjectsData.subjects || []);
                    if (subjectsData.subjects.length > 0) setSelectedSubject(String(subjectsData.subjects[0].id));
                }

                const timetableData = await timetableRes.json();
                if (timetableData.success) setFacultyTimetable(timetableData.timetable || []);

                const belowData = await belowRes.json();
                if (belowData.success) setBelowThreshold(belowData.students || []);
            } catch (err) {
                setError(err.message || "Unable to load dashboard.");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    // ==========================================
    // CHECK ATTENDANCE STATUS FOR TODAY
    // ==========================================
    useEffect(() => {
        const check = async () => {
            if (facultyTimetable.length === 0) return;
            const today = new Date().toISOString().split("T")[0];
            const status = {};
            for (const item of facultyTimetable) {
                try {
                    const res = await fetch("http://localhost:5000/api/attendance/status/" + item.subject_id + "/" + today);
                    const data = await res.json();
                    if (data.success) status[item.id] = { taken: data.taken, total: data.total, present: data.present, absent: data.absent };
                } catch (e) {}
            }
            setAttendanceStatus(status);
        };
        check();
    }, [facultyTimetable]);

    // ==========================================
    // LOAD EXISTING ATTENDANCE
    // Uses stable studentIds string to avoid re-run issues
    // ==========================================
    useEffect(() => {
        const loadExisting = async () => {
            if (!selectedSubject || !date || filteredStudents.length === 0) return;

            // Avoid re-loading if same students+date+subject
            const key = filteredStudentIds + "|" + date + "|" + selectedSubject;
            if (prevStudentIdsRef.current === key) return;
            prevStudentIdsRef.current = key;

            try {
                setLoadingAttendance(true);
                setMessage("");
                const existing = {};

                for (const student of filteredStudents) {
                    try {
                        const res = await fetch("http://localhost:5000/api/attendance/student/" + student.id);
                        const data = await res.json();
                        if (!data.success) continue;
                        const record = data.records.find(r =>
                            r.attendance_date === date && String(r.subject_id) === String(selectedSubject)
                        );
                        if (record) existing[student.id] = record.status;
                    } catch (e) {}
                }

                setAttendance(existing);

                // Show info if attendance was already taken
                const totalWithRecords = Object.keys(existing).length;
                if (totalWithRecords > 0) {
                    const presentCount = Object.values(existing).filter(s => s === "Present").length;
                    setMessage("📋 Existing attendance loaded — " + presentCount + "/" + totalWithRecords + " present. You can edit and re-save.");
                }
            } catch (e) {} finally { setLoadingAttendance(false); }
        };
        loadExisting();
    }, [selectedSubject, date, filteredStudentIds]);

    // ==========================================
    // ACTIONS
    // ==========================================
    const selectClass = (item) => {
        setSelectedClass(item);
        setSelectedSubject(String(item.subject_id));
        setDate(new Date().toISOString().split("T")[0]);
        setAttendance({});
        setMessage("");
        setError("");
        prevStudentIdsRef.current = ""; // Reset to force reload
    };

    const clearSelection = () => {
        setSelectedClass(null);
        setAttendance({});
        setMessage("");
        setError("");
        prevStudentIdsRef.current = "";
    };

    const changeDate = (newDate) => {
        setDate(newDate);
        setAttendance({});
        setMessage("");
        setError("");
        prevStudentIdsRef.current = ""; // Force reload for new date
    };

    const toggleAttendance = (studentId, status) => {
        setAttendance(prev => {
            const next = { ...prev };
            // If already same status, toggle off (set to opposite default)
            if (next[studentId] === status) {
                next[studentId] = status === "Present" ? "Absent" : "Present";
            } else {
                next[studentId] = status;
            }
            return next;
        });
    };

    const markAll = (status) => {
        const updated = {};
        filteredStudents.forEach(s => { updated[s.id] = status; });
        setAttendance(updated);
    };

    const saveAttendance = async () => {
        if (!selectedSubject || !date) { setError("Select a subject and date."); return; }
        if (filteredStudents.length === 0) { setError("No students in this division."); return; }

        // Check if all students have a status
        const unmarked = filteredStudents.filter(s => !attendance[s.id]);
        if (unmarked.length > 0) {
            setError("Please mark attendance for all students. " + unmarked.length + " students unmarked.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const facultyId = subjects.find(s => String(s.id) === String(selectedSubject))?.faculty_id;
            let saved = 0;
            let failed = 0;
            let updated = 0;
            let created = 0;

            for (const student of filteredStudents) {
                const status = attendance[student.id];
                if (!status) continue;

                try {
                    const res = await fetch("http://localhost:5000/api/attendance/mark", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            student_id: student.id,
                            subject_id: Number(selectedSubject),
                            attendance_date: date,
                            status: status,
                            marked_by: facultyId
                        })
                    });
                    const data = await res.json();
                    if (data.success) {
                        saved++;
                        if (data.message && data.message.includes("updated")) updated++;
                        else created++;
                    } else {
                        failed++;
                        console.error("Save failed for student", student.id, data.message);
                    }
                } catch (e) {
                    failed++;
                    console.error("Network error for student", student.id);
                }
            }

            const presentCount = Object.values(attendance).filter(s => s === "Present").length;
            const absentCount = Object.values(attendance).filter(s => s === "Absent").length;

            setMessage(
                "✅ Attendance saved! " + saved + "/" + filteredStudents.length +
                " records saved (" + presentCount + " present, " + absentCount + " absent)." +
                (failed > 0 ? " " + failed + " failed." : "")
            );

            // Refresh attendance status for today
            const today = new Date().toISOString().split("T")[0];
            if (date === today && selectedClass) {
                try {
                    const res = await fetch("http://localhost:5000/api/attendance/status/" + selectedSubject + "/" + today);
                    const data = await res.json();
                    if (data.success) {
                        setAttendanceStatus(prev => ({
                            ...prev,
                            [selectedClass.id]: { taken: data.taken, total: data.total, present: data.present, absent: data.absent }
                        }));
                    }
                } catch (e) {}
            }
        } catch (e) {
            setError(e.message || "Failed to save attendance.");
        } finally {
            setSaving(false);
        }
    };

    const logout = () => { localStorage.removeItem("nullsync_user"); navigate("/"); };

    // ==========================================
    // SIDEBAR
    // ==========================================
    const Sidebar = () => (
        <aside className="sidebar">
            <div className="brand">Null<span>Sync</span></div>
            <div className="role-pill">FACULTY</div>
            <nav>
                <button className={activeTab === "overview" ? "nav-active" : ""} onClick={() => setTab("overview")}>Dashboard</button>
                <button className={activeTab === "attendance" ? "nav-active" : ""} onClick={() => setTab("attendance")}>Mark Attendance</button>
                <button className={activeTab === "classes" ? "nav-active" : ""} onClick={() => setTab("classes")}>My Classes & Alerts</button>
                <button className={window.location.pathname === "/faculty/timetable" ? "nav-active" : ""} onClick={() => navigate("/faculty/timetable")}>Timetable</button>
                <button className={window.location.pathname === "/notices" ? "nav-active" : ""} onClick={() => navigate("/notices")}>Notices</button>
            </nav>
            <button className="logout" onClick={logout}>Logout</button>
        </aside>
    );

    if (loading) {
        return (
            <div className="app-shell">
                <Sidebar />
                <main className="main"><h2>Loading Faculty Dashboard...</h2></main>
            </div>
        );
    }

    return (
        <div className="app-shell">
            <Sidebar />
            <main className="main">
                <header className="page-header">
                    <div>
                        <h1>Faculty Dashboard</h1>
                        <p>Manage attendance and view your classes.</p>
                    </div>
                    <div className="user-mini">
                        {user ? user.name : "Faculty"}
                        <small>Faculty</small>
                    </div>
                </header>

                {/* ========== OVERVIEW ========== */}
                {activeTab === "overview" && (
                    <>
                        <section className="stats">
                            <div className="stat-card"><span>Total Subjects</span><strong>{subjects.length}</strong></div>
                            <div className="stat-card"><span>Today's Classes</span><strong>{todaysClasses.length}</strong></div>
                            <div className="stat-card"><span>Students Below 75%</span><strong style={{ color: belowThreshold.length > 0 ? "#dc2626" : "#16a34a" }}>{belowThreshold.length}</strong></div>
                            <div className="stat-card"><span>Total Classes/Week</span><strong>{facultyTimetable.length}</strong></div>
                        </section>

                        <section className="panel">
                            <div className="panel-head"><div><h2>Today's Classes</h2><p className="muted">Classes scheduled for {todayDay}.</p></div></div>
                            {todaysClasses.length === 0 ? (
                                <p className="muted" style={{ padding: "20px" }}>No classes scheduled for today.</p>
                            ) : (
                                <div className="table-wrap">
                                    <table>
                                        <thead><tr><th>Time</th><th>Subject</th><th>Division</th><th>Room</th><th>Status</th></tr></thead>
                                        <tbody>
                                            {todaysClasses.map(item => (
                                                <tr key={item.id}>
                                                    <td>{item.start_time?.substring(0,5)} - {item.end_time?.substring(0,5)}</td>
                                                    <td><strong>{item.subject_code}</strong><br/><span className="muted">{item.subject_name}</span></td>
                                                    <td>{item.division}</td>
                                                    <td>{item.room || "TBD"}</td>
                                                    <td>
                                                        {attendanceStatus[item.id]?.taken ? (
                                                            <span style={{ color: "#16a34a", fontWeight: "600" }}>✓ Taken ({attendanceStatus[item.id].present}/{attendanceStatus[item.id].total})</span>
                                                        ) : (
                                                            <span className="muted">○ Not Taken</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}

                {/* ========== MARK ATTENDANCE ========== */}
                {activeTab === "attendance" && (
                    <>
                        {/* TODAY'S CLASSES TO SELECT */}
                        <section className="panel">
                            <div className="panel-head"><div><h2>Select a Class</h2><p className="muted">Click "Select" on any class to mark or edit its attendance.</p></div></div>

                            {/* Date picker for any date */}
                            <div style={{ padding: "0 24px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
                                <label style={{ fontWeight: "600", fontSize: "14px" }}>Date:</label>
                                <input type="date" value={date} max={new Date().toISOString().split("T")[0]}
                                    onChange={e => changeDate(e.target.value)}
                                    style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px" }} />
                                <span className="muted" style={{ fontSize: "13px" }}>
                                    {new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                                </span>
                            </div>

                            {todaysClasses.length === 0 && date === new Date().toISOString().split("T")[0] ? (
                                <p className="muted" style={{ padding: "20px" }}>No classes scheduled for today.</p>
                            ) : (
                                <div className="table-wrap">
                                    <table>
                                        <thead><tr><th>Time</th><th>Subject</th><th>Division</th><th>Room</th><th>Status</th><th>Action</th></tr></thead>
                                        <tbody>
                                            {facultyTimetable.filter(item => item.day_of_week === new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" })).map(item => (
                                                <tr key={item.id} style={{ background: selectedClass?.id === item.id ? "#eef2ff" : "transparent" }}>
                                                    <td>{item.start_time?.substring(0,5)} - {item.end_time?.substring(0,5)}</td>
                                                    <td><strong>{item.subject_code}</strong><br/><span className="muted">{item.subject_name}</span></td>
                                                    <td>{item.division}</td>
                                                    <td>{item.room || "TBD"}</td>
                                                    <td>
                                                        {attendanceStatus[item.id]?.taken && date === new Date().toISOString().split("T")[0] ? (
                                                            <span style={{ color: "#16a34a", fontWeight: "600" }}>✓ Taken</span>
                                                        ) : (
                                                            <span className="muted">○ Not Taken</span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <button className={selectedClass?.id === item.id ? "primary" : "secondary"}
                                                            style={{ padding: "6px 14px", fontSize: "13px" }}
                                                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); selectClass(item); }}>
                                                            {selectedClass?.id === item.id ? "Selected ✓" : "Select"}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {facultyTimetable.filter(item => item.day_of_week === new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" })).length === 0 && (
                                                <tr><td colSpan="6" style={{ textAlign: "center", padding: "20px" }} className="muted">No classes scheduled for this day.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        {/* ATTENDANCE MARKING FORM */}
                        {selectedClass && (
                            <>
                                <div style={{ marginBottom: "15px", padding: "15px", borderRadius: "8px", background: "#eef2ff", borderLeft: "4px solid var(--primary)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <strong>Selected:</strong> {selectedClass.subject_code} — {selectedClass.subject_name} | Division {selectedClass.division} | {selectedClass.start_time?.substring(0,5)} - {selectedClass.end_time?.substring(0,5)}
                                        <br />
                                        <span className="muted" style={{ fontSize: "13px" }}>
                                            📅 {new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                                        </span>
                                    </div>
                                    <button className="secondary" style={{ padding: "6px 14px", fontSize: "13px", flexShrink: 0 }} onClick={clearSelection}>✕ Clear</button>
                                </div>

                                {loadingAttendance && (
                                    <div style={{ padding: "16px", textAlign: "center", color: "#667085" }}>
                                        ⏳ Loading existing attendance records...
                                    </div>
                                )}

                                {message && (
                                    <div style={{ marginBottom: "15px", padding: "12px 16px", borderRadius: "8px",
                                        background: message.startsWith("✅") ? "#dcfce7" : "#e0f2fe",
                                        color: message.startsWith("✅") ? "#166534" : "#0369a1",
                                        fontWeight: "500" }}>
                                        {message}
                                    </div>
                                )}
                                {error && (
                                    <div style={{ marginBottom: "15px", padding: "12px 16px", borderRadius: "8px", background: "#fee2e2", color: "#991b1b", fontWeight: "500" }}>
                                        {error}
                                    </div>
                                )}

                                <section className="panel">
                                    <div className="panel-head">
                                        <div>
                                            <h2>Mark Attendance</h2>
                                            <p className="muted">
                                                Click Present or Absent for each student, then Save.
                                                {Object.keys(attendance).length > 0 && (
                                                    <span style={{ marginLeft: "8px", color: "#16a34a", fontWeight: "600" }}>
                                                        ({Object.values(attendance).filter(s => s === "Present").length}P / {Object.values(attendance).filter(s => s === "Absent").length}A / {filteredStudents.length - Object.keys(attendance).length} unmarked)
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {filteredStudents.length > 0 && (
                                        <>
                                            <div style={{ display: "flex", gap: "10px", marginBottom: "15px", padding: "0 24px" }}>
                                                <button className="primary" style={{ padding: "8px 16px" }} onClick={() => markAll("Present")}>✓ Mark All Present</button>
                                                <button className="secondary" style={{ padding: "8px 16px" }} onClick={() => markAll("Absent")}>✕ Mark All Absent</button>
                                                <span className="muted" style={{ alignSelf: "center", fontSize: "13px" }}>
                                                    {filteredStudents.length} students in Division {selectedClass.division}
                                                </span>
                                            </div>

                                            <div className="table-wrap">
                                                <table>
                                                    <thead><tr><th>#</th><th>Roll No</th><th>Name</th><th>Status</th></tr></thead>
                                                    <tbody>
                                                        {filteredStudents.map((student, idx) => (
                                                            <tr key={student.id} style={{
                                                                background: attendance[student.id] === "Present" ? "#f0fdf4" :
                                                                           attendance[student.id] === "Absent" ? "#fef2f2" : "transparent"
                                                            }}>
                                                                <td className="muted">{idx + 1}</td>
                                                                <td>{student.roll_no}</td>
                                                                <td><strong>{student.name}</strong></td>
                                                                <td>
                                                                    <div style={{ display: "flex", gap: "8px" }}>
                                                                        <button
                                                                            className={attendance[student.id] === "Present" ? "primary" : "secondary"}
                                                                            style={{
                                                                                padding: "6px 16px",
                                                                                fontSize: "13px",
                                                                                fontWeight: "600",
                                                                                minWidth: "90px",
                                                                                background: attendance[student.id] === "Present" ? "#16a34a" : undefined,
                                                                                borderColor: attendance[student.id] === "Present" ? "#16a34a" : undefined
                                                                            }}
                                                                            onClick={() => toggleAttendance(student.id, "Present")}>
                                                                            ✓ Present
                                                                        </button>
                                                                        <button
                                                                            className={attendance[student.id] === "Absent" ? "danger" : "secondary"}
                                                                            style={{
                                                                                padding: "6px 16px",
                                                                                fontSize: "13px",
                                                                                fontWeight: "600",
                                                                                minWidth: "90px"
                                                                            }}
                                                                            onClick={() => toggleAttendance(student.id, "Absent")}>
                                                                            ✕ Absent
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>

                                            <div style={{ marginTop: "20px", padding: "0 24px 24px", display: "flex", gap: "12px", alignItems: "center" }}>
                                                <button className="primary" style={{ padding: "12px 28px", fontSize: "15px" }} onClick={saveAttendance} disabled={saving}>
                                                    {saving ? "⏳ Saving..." : "💾 Save Attendance"}
                                                </button>
                                                {Object.keys(attendance).length === filteredStudents.length && (
                                                    <span style={{ color: "#16a34a", fontWeight: "600", fontSize: "14px" }}>
                                                        ✓ All students marked
                                                    </span>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </section>
                            </>
                        )}

                        {/* REPORTS */}
                        <section className="export-card" style={{ marginTop: "24px" }}>
                            <div className="panel-head"><div><h2>📊 Download Reports</h2><p className="muted">Export attendance data as Excel files.</p></div></div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", padding: "24px" }}>
                                <div style={{ border: "1px solid #e5e7eb", borderRadius: "12px", padding: "24px", textAlign: "center" }}>
                                    <h3 style={{ marginBottom: "8px" }}>📅 Daily Report</h3>
                                    <p className="muted" style={{ marginBottom: "16px" }}>Today's attendance — all classes, present/absent counts.</p>
                                    <a href={"http://localhost:5000/api/reports/faculty/daily/" + (subjects[0]?.faculty_id || "") + "?date=" + date}
                                        download style={{ display: "inline-block", padding: "10px 20px", background: "#4f46e5", color: "white", borderRadius: "8px", textDecoration: "none", fontWeight: "600" }}>
                                        Download Daily Excel
                                    </a>
                                </div>
                                <div style={{ border: "1px solid #e5e7eb", borderRadius: "12px", padding: "24px", textAlign: "center" }}>
                                    <h3 style={{ marginBottom: "8px" }}>📊 Overall Report</h3>
                                    <p className="muted" style={{ marginBottom: "16px" }}>Complete attendance history across all days.</p>
                                    <a href={"http://localhost:5000/api/reports/faculty/overall/" + (subjects[0]?.faculty_id || "")}
                                        download style={{ display: "inline-block", padding: "10px 20px", background: "#4f46e5", color: "white", borderRadius: "8px", textDecoration: "none", fontWeight: "600" }}>
                                        Download Overall Excel
                                    </a>
                                </div>
                            </div>
                        </section>
                    </>
                )}

                {/* ========== MY CLASSES + BELOW 75% ========== */}
                {activeTab === "classes" && (
                    <>
                        <section className="panel">
                            <div className="panel-head"><div><h2>My Classes</h2><p className="muted">All classes assigned to you through the timetable.</p></div></div>
                            {facultyTimetable.length === 0 ? (
                                <p className="muted" style={{ padding: "20px" }}>No timetable classes assigned.</p>
                            ) : (
                                <div className="table-wrap">
                                    <table>
                                        <thead><tr><th>Day</th><th>Time</th><th>Subject</th><th>Division</th><th>Room</th></tr></thead>
                                        <tbody>
                                            {facultyTimetable.map(item => (
                                                <tr key={item.id}>
                                                    <td>{item.day_of_week}</td>
                                                    <td>{item.start_time?.substring(0,5)} - {item.end_time?.substring(0,5)}</td>
                                                    <td><strong>{item.subject_code}</strong><br/><span className="muted">{item.subject_name}</span></td>
                                                    <td>{item.division}</td>
                                                    <td>{item.room || "TBD"}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        <section className="panel" style={{ borderLeft: belowThreshold.length > 0 ? "4px solid #dc2626" : "4px solid #16a34a", marginTop: "24px" }}>
                            <div className="panel-head">
                                <div>
                                    <h2>Students Below 75% Attendance</h2>
                                    <p className="muted">{belowThreshold.length > 0 ? belowThreshold.length + " students need to attend more classes." : "All students are above the 75% threshold."}</p>
                                </div>
                            </div>
                            {belowThreshold.length === 0 ? (
                                <div style={{ padding: "40px", textAlign: "center" }}>
                                    <h3 style={{ color: "#16a34a" }}>✅ All students are above 75%</h3>
                                    <p className="muted">No students are currently below the attendance threshold.</p>
                                </div>
                            ) : (
                                <div className="table-wrap">
                                    <table>
                                        <thead><tr><th>Roll No</th><th>Name</th><th>Division</th><th>Overall %</th><th>Below in Subjects</th></tr></thead>
                                        <tbody>
                                            {belowThreshold.map(s => (
                                                <tr key={s.student_id} style={{ background: "#fef2f2" }}>
                                                    <td><strong>{s.roll_no}</strong></td>
                                                    <td>{s.name}</td>
                                                    <td>{s.division}</td>
                                                    <td><strong style={{ color: "#dc2626" }}>{s.overallPercentage}%</strong></td>
                                                    <td>
                                                        {s.belowSubjects.map(bs => (
                                                            <span key={bs.subject_id} style={{ display: "inline-block", background: "#fee2e2", color: "#991b1b", padding: "2px 8px", borderRadius: "4px", fontSize: "12px", marginRight: "4px", marginBottom: "4px" }}>
                                                                {bs.subject_code}: {bs.percentage}%
                                                            </span>
                                                        ))}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default FacultyDashboard;
