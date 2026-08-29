import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";


function AdminTimetable() {

    const navigate = useNavigate();

    const [subjects, setSubjects] = useState([]);
    const [timetable, setTimetable] = useState([]);

    const [form, setForm] = useState({
        subject_id: "",
        division: "",
        day_of_week: "Monday",
        slot: "",
        room: ""
    });

    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [filterDivision, setFilterDivision] = useState("");
    const [divisions, setDivisions] = useState([]);

    const storedUser = localStorage.getItem("nullsync_user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    // Fixed 1-hour time slots
    const slots = [
        { value: "08:00-09:00", label: "8:00 - 9:00",   start: "08:00", end: "09:00" },
        { value: "09:00-10:00", label: "9:00 - 10:00",  start: "09:00", end: "10:00" },
        { value: "10:00-11:00", label: "10:00 - 11:00", start: "10:00", end: "11:00" },
        { value: "11:00-12:00", label: "11:00 - 12:00", start: "11:00", end: "12:00" },
        { value: "12:00-13:00", label: "12:00 - 1:00",  start: "12:00", end: "13:00" },
        { value: "13:00-14:00", label: "1:00 - 2:00",   start: "13:00", end: "14:00" },
        { value: "14:00-15:00", label: "2:00 - 3:00",   start: "14:00", end: "15:00" },
        { value: "15:00-16:00", label: "3:00 - 4:00",   start: "15:00", end: "16:00" },
        { value: "16:00-17:00", label: "4:00 - 5:00",   start: "16:00", end: "17:00" }
    ];

    const gridTimeSlots = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];

    // Helper: get slot value from start_time
    const getSlotValue = (startTime) => {
        const t = startTime.substring(0, 5);
        const found = slots.find(s => s.start === t);
        return found ? found.value : "";
    };


    // ==========================================
    // LOAD DATA
    // ==========================================

    const loadSubjects = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/admin/subjects");
            const data = await res.json();
            if (data.success) setSubjects(data.subjects);
        } catch (e) { console.error(e); }
    };

    const loadTimetable = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/timetable");
            const data = await res.json();
            if (data.success) {
                setTimetable(data.timetable);
                const divs = [...new Set(data.timetable.map(t => t.division))].sort();
                setDivisions(divs);
                setFilterDivision(prev => prev || (divs.length > 0 ? divs[0] : ""));
            }
        } catch (e) { console.error(e); }
    };

    useEffect(() => { loadSubjects(); loadTimetable(); }, []);


    // ==========================================
    // FORM HANDLERS
    // ==========================================

    const handleChange = (e) => {
        setMessage(""); setError("");
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const resetForm = () => {
        setForm({ subject_id: "", division: "", day_of_week: "Monday", slot: "", room: "" });
        setEditingId(null); setMessage(""); setError("");
    };

    const startEdit = (item) => {
        setForm({
            subject_id: String(item.subject_id),
            division: item.division,
            day_of_week: item.day_of_week,
            slot: getSlotValue(item.start_time),
            room: item.room || ""
        });
        setEditingId(item.id);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };


    // ==========================================
    // SUBMIT
    // ==========================================

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(""); setError(""); setLoading(true);

        // Resolve slot to start/end times
        const selectedSlot = slots.find(s => s.value === form.slot);
        if (!selectedSlot) {
            setError("Please select a valid time slot.");
            setLoading(false);
            return;
        }

        try {
            const isEditing = Boolean(editingId);
            const url = isEditing
                ? `http://localhost:5000/api/timetable/${editingId}`
                : "http://localhost:5000/api/timetable";

            const res = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    subject_id: form.subject_id,
                    division: form.division,
                    day_of_week: form.day_of_week,
                    start_time: selectedSlot.start,
                    end_time: selectedSlot.end,
                    room: form.room
                })
            });

            const data = await res.json();

            if (!data.success) {
                if (data.conflicts && data.conflicts.length > 0) {
                    setError(data.conflicts.map(c => c.message).join("\n"));
                } else {
                    setError(data.message);
                }
                return;
            }

            setMessage(isEditing ? "Entry updated." : "Entry added.");
            resetForm(); loadTimetable();
        } catch (err) {
            setError("Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    };


    // ==========================================
    // DELETE
    // ==========================================

    const deleteTimetable = async (id) => {
        if (!window.confirm("Delete this timetable entry?")) return;
        try {
            const res = await fetch(`http://localhost:5000/api/timetable/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (data.success) { setMessage("Entry deleted."); loadTimetable(); }
        } catch (e) { console.error(e); }
    };


    // ==========================================
    // EXPORT
    // ==========================================

    const downloadReport = () => {
        window.location.href = "http://localhost:5000/api/reports/admin/overall";
    };


    const logout = () => {
        localStorage.removeItem("nullsync_user");
        navigate("/");
    };


    // ==========================================
    // GRID HELPERS
    // ==========================================

    const filteredTimetable = filterDivision
        ? timetable.filter(t => t.division === filterDivision)
        : [];

    const getClass = (day, time) =>
        filteredTimetable.find(item =>
            item.start_time.substring(0, 5) === time && item.day_of_week === day
        );


    // ==========================================
    // SIDEBAR
    // ==========================================

    const Sidebar = () => (
        <aside className="sidebar">
            <div className="brand">Null<span>Sync</span></div>
            <div className="role-pill">ADMIN</div>
            <nav>
                <button onClick={() => navigate("/admin")}>Dashboard</button>
                <button onClick={() => navigate("/admin?tab=students")}>Students</button>
                <button onClick={() => navigate("/admin?tab=faculty")}>Faculty</button>
                <button onClick={() => navigate("/admin?tab=subjects")}>Subjects</button>
                <button className="nav-active">Timetable</button>
                <button onClick={() => window.location.href = "/notices"}>Notices</button>
            </nav>
            <button className="logout" onClick={logout}>Logout</button>
        </aside>
    );


    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="app-shell">
            <Sidebar />
            <main className="main">

                <header className="page-header">
                    <div>
                        <h1>Timetable Management</h1>
                        <p>Create and manage the college timetable</p>
                    </div>
                    <div className="user-mini">
                        {user ? user.name : "Admin"}
                        <small>Administrator</small>
                    </div>
                </header>


                {/* ADD / EDIT FORM */}
                <div className="panel">
                    <h2>{editingId ? "Edit Timetable Entry" : "Add Timetable Entry"}</h2>
                    <p className="muted" style={{ marginBottom: "20px" }}>
                        {editingId
                            ? "Update the schedule for this class."
                            : "Select a division first, then pick a day and time slot to schedule a subject."}
                    </p>

                    <form onSubmit={handleSubmit} className="timetable-form">
                        <div className="timetable-form-group">
                            <label>Division *</label>
                            <input
                                type="text"
                                name="division"
                                placeholder="e.g. A"
                                value={form.division}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="timetable-form-group">
                            <label>Day *</label>
                            <select name="day_of_week" value={form.day_of_week} onChange={handleChange} required>
                                {days.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>

                        <div className="timetable-form-group">
                            <label>Time Slot *</label>
                            <select name="slot" value={form.slot} onChange={handleChange} required>
                                <option value="">Select a 1-hour slot</option>
                                {slots.map(s => (
                                    <option key={s.value} value={s.value}>{s.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="timetable-form-group">
                            <label>Subject *</label>
                            <select name="subject_id" value={form.subject_id} onChange={handleChange} required>
                                <option value="">Select subject</option>
                                {subjects.map(s => (
                                    <option key={s.id} value={s.id}>
                                        {s.subject_code} - {s.subject_name}
                                        {s.faculty_name ? ` (${s.faculty_name})` : ""}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="timetable-form-group">
                            <label>Room / Lab</label>
                            <input
                                type="text"
                                name="room"
                                placeholder="e.g. Room 301"
                                value={form.room}
                                onChange={handleChange}
                            />
                        </div>

                        {error && (
                            <div className="timetable-error">
                                <strong style={{ display: "block", marginBottom: "4px" }}>
                                    Cannot save - conflicts detected:
                                </strong>
                                {error}
                            </div>
                        )}

                        {message && <div className="timetable-success">{message}</div>}

                        <div className="timetable-form-actions">
                            <button type="submit" className="primary" disabled={loading}>
                                {loading ? "Saving..." : editingId ? "Update Entry" : "+ Add Timetable Entry"}
                            </button>
                            {editingId && (
                                <button type="button" className="secondary" onClick={resetForm}>
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>


                {/* WEEKLY GRID */}
                <div className="panel">
                    <div className="panel-head">
                        <div>
                            <h2>Weekly Timetable</h2>
                            <p className="muted">
                                {filterDivision
                                    ? `Schedule for Division ${filterDivision}`
                                    : "Select a division to view its schedule"}
                            </p>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            <select
                                value={filterDivision}
                                onChange={e => setFilterDivision(e.target.value)}
                                style={{ padding: "8px 11px" }}
                            >
                                {divisions.length === 0 && <option value="">No divisions yet</option>}
                                {divisions.map(d => (
                                    <option key={d} value={d}>Division {d}</option>
                                ))}
                            </select>
                            {filterDivision && <span className="badge">{filteredTimetable.length} classes</span>}
                        </div>
                    </div>

                    {!filterDivision ? (
                        <div className="empty-state">
                            <h3>Select a division</h3>
                            <p>Pick a division above to view its weekly timetable.</p>
                        </div>
                    ) : filteredTimetable.length === 0 ? (
                        <div className="empty-state">
                            <h3>No classes scheduled</h3>
                            <p>Add classes for Division {filterDivision} using the form above.</p>
                        </div>
                    ) : (
                        <div className="weekly-grid-wrapper">
                            <div className="weekly-grid">
                                <div className="grid-header time-header">Time</div>
                                {days.map(day => <div key={day} className="grid-header">{day}</div>)}
                                {gridTimeSlots.map(time => (
                                    <React.Fragment key={time}>
                                        <div className="grid-time">{time}</div>
                                        {days.map(day => {
                                            const c = getClass(day, time);
                                            return (
                                                <div key={day+time} className="grid-cell">
                                                    {c && (
                                                        <div className="class-block">
                                                            <div className="class-code">{c.subject_code}</div>
                                                            <div className="class-name">{c.subject_name}</div>
                                                            <div className="class-faculty">
                                                                {c.faculty_name || "Faculty not assigned"}
                                                            </div>
                                                            <div className="class-details">
                                                                <span>{c.room || "Room TBD"}</span>
                                                            </div>
                                                            <div className="class-actions">
                                                                <button className="class-edit" onClick={() => startEdit(c)}>
                                                                    Edit
                                                                </button>
                                                                <button className="class-delete" onClick={() => deleteTimetable(c.id)}>
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>
                    )}
                </div>


                {/* EXPORT */}
                <div className="panel">
                    <div className="panel-head">
                        <div>
                            <h2>Reports & Export</h2>
                            <p className="muted">Download attendance reports as Excel files</p>
                        </div>
                    </div>
                    <p className="muted" style={{ marginBottom: "16px" }}>
                        Export the complete timetable attendance report.
                    </p>
                    <button className="primary" onClick={downloadReport} style={{ padding: "12px 24px" }}>
                        Download Overall Report (Excel)
                    </button>
                </div>

            </main>
        </div>
    );
}


export default AdminTimetable;
