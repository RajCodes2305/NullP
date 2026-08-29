import React, { useEffect, useState } from "react";


function NoticeBoard() {

    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [priority, setPriority] = useState("normal");
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [formSuccess, setFormSuccess] = useState("");

    const storedUser = localStorage.getItem("nullsync_user");
    const user = storedUser ? JSON.parse(storedUser) : null;
    const canPost = user && (user.role === "admin" || user.role === "faculty");


    // ==========================================
    // LOAD NOTICES
    // ==========================================

    const loadNotices = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await fetch("http://localhost:5000/api/notices");
            const data = await res.json();
            if (data.success) {
                setNotices(data.notices || []);
            }
        } catch (err) {
            console.error(err);
            setError("Unable to load notices.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadNotices(); }, []);


    // ==========================================
    // POST NOTICE
    // ==========================================

    const handlePost = async (e) => {
        e.preventDefault();
        if (!title.trim() || !message.trim()) {
            setFormError("Title and message are required.");
            return;
        }
        setSaving(true);
        setFormError("");
        setFormSuccess("");
        try {
            const res = await fetch("http://localhost:5000/api/notices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: title.trim(),
                    message: message.trim(),
                    priority,
                    author_id: user.id
                })
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || "Failed to post notice.");
            setFormSuccess("Notice posted successfully.");
            setTitle(""); setMessage(""); setPriority("normal");
            setShowForm(false);
            await loadNotices();
        } catch (err) {
            setFormError(err.message || "Unable to post notice.");
        } finally {
            setSaving(false);
        }
    };


    // ==========================================
    // DELETE NOTICE
    // ==========================================

    const deleteNotice = async (id) => {
        if (!window.confirm("Delete this notice?")) return;
        try {
            const res = await fetch(`http://localhost:5000/api/notices/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (data.success) await loadNotices();
        } catch (err) {
            console.error(err);
        }
    };


    // ==========================================
    // HELPER
    // ==========================================

    const getRoleLabel = (role) => {
        if (role === "admin") return "Administrator";
        if (role === "faculty") return "Faculty";
        return "Student";
    };

    const getPriorityStyle = (p) => {
        if (p === "high") return { background: "#fef2f2", borderLeft: "4px solid #dc2626", marginBottom: "16px", padding: "18px", borderRadius: "10px", animation: "fadeIn 0.25s ease" };
        if (p === "low") return { background: "#f8f9fc", borderLeft: "4px solid #98a2b3", marginBottom: "16px", padding: "18px", borderRadius: "10px", animation: "fadeIn 0.25s ease" };
        return { background: "#fffbeb", borderLeft: "4px solid #d97706", marginBottom: "16px", padding: "18px", borderRadius: "10px", animation: "fadeIn 0.25s ease" };
    };

    const role = user ? user.role : "";


    // ==========================================
    // LOGOUT
    // ==========================================

    const logout = () => {
        localStorage.removeItem("nullsync_user");
        window.location.href = "/";
    };


    // ==========================================
    // SIDEBAR
    // ==========================================

    const Sidebar = () => {
        const activePath = "Notices";
        return (
            <aside className="sidebar">
                <div className="brand">Null<span>Sync</span></div>
                <div className="role-pill">{role.toUpperCase()}</div>
                <nav>
                    {role === "student" && (<>
                        <button onClick={() => window.location.href = "/student"}>Attendance</button>
                        <button onClick={() => window.location.href = "/student/stats"}>Attendance Stats</button>
                        <button onClick={() => window.location.href = "/student/timetable"}>Timetable</button>
                        <button onClick={() => window.location.href = "/student/today"}>Today</button>
                    </>)}
                    {role === "faculty" && (<>
                        <button onClick={() => window.location.href = "/faculty?tab=overview"}>Dashboard</button>
                        <button onClick={() => window.location.href = "/faculty?tab=attendance"}>Mark Attendance</button>
                        <button onClick={() => window.location.href = "/faculty?tab=classes"}>My Classes & Alerts</button>
                        <button onClick={() => window.location.href = "/faculty/timetable"}>Timetable</button>
                    </>)}
                    {role === "admin" && (<>
                        <button onClick={() => window.location.href = "/admin"}>Dashboard</button>
                        <button onClick={() => window.location.href = "/admin?tab=students"}>Students</button>
                        <button onClick={() => window.location.href = "/admin?tab=faculty"}>Faculty</button>
                        <button onClick={() => window.location.href = "/admin?tab=subjects"}>Subjects</button>
                        <button onClick={() => window.location.href = "/admin/timetable"}>Timetable</button>
                    </>)}
                    <button className="nav-active">Notices</button>
                </nav>
                <button className="logout" onClick={logout}>Logout</button>
            </aside>
        );
    };


    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="app-shell">
            <Sidebar />

            <main className="main">

                <header className="page-header">
                    <div>
                        <h1>Notice Board</h1>
                        <p>Important announcements from administration and faculty</p>
                    </div>
                    {canPost && (
                        <button className="primary" onClick={() => { setShowForm(!showForm); setFormError(""); setFormSuccess(""); }}>
                            {showForm ? "Cancel" : "+ Post Notice"}
                        </button>
                    )}
                </header>

                {/* POST FORM */}
                {showForm && canPost && (
                    <div className="panel" style={{ marginBottom: "24px" }}>
                        <h2>Post a New Notice</h2>
                        <form onSubmit={handlePost} className="timetable-form" style={{ marginTop: "16px" }}>
                            <div className="timetable-form-group" style={{ gridColumn: "1 / -1" }}>
                                <label>Title</label>
                                <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Lecture Cancelled / Holiday Notice" required />
                            </div>
                            <div className="timetable-form-group" style={{ gridColumn: "1 / -1" }}>
                                <label>Message</label>
                                <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Write the details here..." rows={4} required style={{ width: "100%", padding: "12px", border: "1px solid #d0d5dd", borderRadius: "8px", fontFamily: "inherit", fontSize: "14px", resize: "vertical" }} />
                            </div>
                            <div className="timetable-form-group">
                                <label>Priority</label>
                                <select value={priority} onChange={e => setPriority(e.target.value)}>
                                    <option value="low">Low</option>
                                    <option value="normal">Normal</option>
                                    <option value="high">High (Urgent)</option>
                                </select>
                            </div>
                            <div className="timetable-form-actions">
                                <button type="submit" className="primary" disabled={saving}>{saving ? "Posting..." : "Post Notice"}</button>
                            </div>
                        </form>
                        {formError && <div className="timetable-error" style={{ marginTop: "12px" }}>{formError}</div>}
                        {formSuccess && <div className="timetable-success" style={{ marginTop: "12px" }}>{formSuccess}</div>}
                    </div>
                )}

                {/* NOTICES */}
                {loading ? (
                    <div className="panel"><p>Loading notices...</p></div>
                ) : error ? (
                    <div className="error-message">{error}</div>
                ) : notices.length === 0 ? (
                    <div className="panel">
                        <div className="empty-state">
                            <h3>No notices yet</h3>
                            <p>There are no announcements at the moment.</p>
                        </div>
                    </div>
                ) : (
                    notices.map(notice => (
                        <div key={notice.id} style={getPriorityStyle(notice.priority)}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                <div>
                                    <h3 style={{ margin: "0 0 6px 0" }}>
                                        {notice.priority === "high" && <span style={{ color: "#dc2626", marginRight: "6px" }}>!</span>}
                                        {notice.title}
                                    </h3>
                                    <p style={{ margin: "0 0 10px 0", lineHeight: "1.5" }}>{notice.message}</p>
                                    <div style={{ display: "flex", gap: "12px", fontSize: "12px", color: "#667085" }}>
                                        <span>By <strong>{notice.author_name}</strong> ({getRoleLabel(notice.author_role)})</span>
                                        <span>{new Date(notice.created_at).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
                                        {notice.priority === "high" && <span style={{ color: "#dc2626", fontWeight: "600" }}>Urgent</span>}
                                        {notice.priority === "low" && <span style={{ color: "#98a2b3" }}>Info</span>}
                                        {notice.priority === "normal" && <span style={{ color: "#d97706" }}>Notice</span>}
                                    </div>
                                </div>
                                {user && user.role === "admin" && (
                                    <button onClick={() => deleteNotice(notice.id)} style={{ border: "none", background: "transparent", color: "#dc2626", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}>
                                        Delete
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}

            </main>
        </div>
    );
}


export default NoticeBoard;
