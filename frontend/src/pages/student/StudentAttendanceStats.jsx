import React, { useEffect, useState } from "react";


function StudentAttendanceStats() {

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const storedUser = localStorage.getItem("nullsync_user");
    const user = storedUser ? JSON.parse(storedUser) : null;


    useEffect(() => {

        const loadStats = async () => {
            try {
                setLoading(true);
                setError("");

                if (!user) {
                    setError("Student login information not found.");
                    return;
                }

                // Get profile
                const profileRes = await fetch(`http://localhost:5000/api/auth/profile/${user.id}`);
                const profileData = await profileRes.json();

                if (!profileData.success) {
                    setError("Student profile could not be loaded.");
                    return;
                }

                const studentId = profileData.profile.id;

                // Get attendance stats
                const statsRes = await fetch(`http://localhost:5000/api/attendance/stats/${studentId}`);
                const statsData = await statsRes.json();

                if (!statsData.success) {
                    setError(statsData.message || "Unable to load attendance stats.");
                    return;
                }

                setStats(statsData);

            } catch (err) {
                console.error(err);
                setError("Unable to connect to the server.");
            } finally {
                setLoading(false);
            }
        };

        loadStats();
    }, []);


    const logout = () => {
        localStorage.removeItem("nullsync_user");
        window.location.href = "/";
    };


    const Sidebar = () => (
        <aside className="sidebar">
            <div className="brand">Null<span>Sync</span></div>
            <div className="role-pill">STUDENT</div>
            <nav>
                <button onClick={() => window.location.href = "/student"}>Attendance</button>
                <button className="nav-active">Attendance Stats</button>
                <button onClick={() => window.location.href = "/student/timetable"}>Timetable</button>
                <button onClick={() => window.location.href = "/student/today"}>Today</button>
                <button onClick={() => window.location.href = "/notices"}>Notices</button>
            </nav>
            <button className="logout" onClick={logout}>Logout</button>
        </aside>
    );


    if (loading) {
        return (
            <div className="app-shell">
                <Sidebar />
                <main className="main"><h2>Loading Attendance Stats...</h2></main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="app-shell">
                <Sidebar />
                <main className="main"><div className="error-message">{error}</div></main>
            </div>
        );
    }


    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="app-shell">
            <Sidebar />

            <main className="main">

                <header className="page-header">
                    <div>
                        <h1>Attendance Tracker</h1>
                        <p>See how many classes you can skip while staying above 75%</p>
                    </div>
                </header>

                {/* OVERALL */}
                {stats && stats.overall && (
                    <>
                        {stats.overall.noData ? (
                            <div className="info-message" style={{ marginBottom: "24px", padding: "16px 20px", borderRadius: "10px", background: "#e0f2fe", color: "#0369a1", fontWeight: "500" }}>
                                📋 No attendance has been recorded yet. Your stats will appear once teachers start marking attendance.
                            </div>
                        ) : (
                            <>
                                <section className="stats" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "18px", marginBottom: "24px" }}>
                                    <div className="stat-card" style={{ borderLeft: stats.overall.belowThreshold ? "4px solid #dc2626" : "4px solid #16a34a" }}>
                                        <span>Overall Attendance</span>
                                        <strong style={{ color: stats.overall.belowThreshold ? "#dc2626" : "#16a34a" }}>
                                            {stats.overall.percentage}%
                                        </strong>
                                        {stats.overall.belowThreshold && (
                                            <small className="text-danger">Below 75%!</small>
                                        )}
                                    </div>
                                    <div className="stat-card">
                                        <span>Classes Attended</span>
                                        <strong>{stats.overall.attended}</strong>
                                    </div>
                                    <div className="stat-card">
                                        <span>Total Classes Held</span>
                                        <strong>{stats.overall.total}</strong>
                                    </div>
                                    <div className="stat-card" style={{ borderLeft: "4px solid var(--primary)" }}>
                                        <span>Classes You Can Skip</span>
                                        <strong style={{ color: stats.overall.belowThreshold ? "#dc2626" : "var(--primary)" }}>
                                            {stats.overall.belowThreshold ? 0 : stats.overall.canSkip}
                                        </strong>
                                        <small className="muted">to stay at 75%</small>
                                    </div>
                                </section>

                                {stats.overall.belowThreshold && (
                                    <div className="error-message" style={{ marginBottom: "24px", fontWeight: "600" }}>
                                        ⚠️ Warning: Your overall attendance is below 75%. Attend all future classes to improve.
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}

                {/* PER SUBJECT */}
                <section className="panel">
                    <div className="panel-head">
                        <div>
                            <h2>Subject-wise Attendance</h2>
                            <p className="muted">Classes you can skip per subject while staying above 75%</p>
                        </div>
                    </div>

                    {!stats || stats.subjects.length === 0 ? (
                        <div className="empty-state">
                            <h3>No attendance data yet</h3>
                            <p>Your attendance records will appear here once classes are marked.</p>
                        </div>
                    ) : (
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Subject</th>
                                        <th>Attended</th>
                                        <th>Total Held</th>
                                        <th>Attendance</th>
                                        <th>Can Skip</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.subjects.map(s => (
                                        <tr key={s.subject_id} style={{ background: s.belowThreshold ? "#fef2f2" : "transparent" }}>
                                            <td>
                                                <strong>{s.subject_code}</strong>
                                                <br />
                                                <span className="muted">{s.subject_name}</span>
                                            </td>
                                            <td>{s.attended}</td>
                                            <td>{s.total}</td>
                                            <td>
                                                {s.noData ? (
                                                    <span className="muted" style={{ fontStyle: "italic" }}>-</span>
                                                ) : (
                                                    <>
                                                        <strong style={{ color: s.belowThreshold ? "#dc2626" : "#16a34a" }}>
                                                            {s.percentage}%
                                                        </strong>
                                                        <div className="progress" style={{ marginTop: "4px", height: "6px" }}>
                                                            <div style={{ width: `${Math.min(s.percentage, 100)}%`, background: s.belowThreshold ? "#dc2626" : "#16a34a" }}></div>
                                                        </div>
                                                    </>
                                                )}
                                            </td>
                                            <td>
                                                {s.noData ? (
                                                    <span className="muted" style={{ fontStyle: "italic" }}>-</span>
                                                ) : (
                                                    <strong style={{ fontSize: "18px", color: s.belowThreshold ? "#dc2626" : "var(--primary)" }}>
                                                        {s.belowThreshold ? 0 : s.canSkip}
                                                    </strong>
                                                )}
                                            </td>
                                            <td>
                                                {s.noData ? (
                                                    <span className="badge" style={{ background: "#e0f2fe", color: "#0369a1" }}>No Classes Yet</span>
                                                ) : s.belowThreshold ? (
                                                    <span className="badge danger">Below 75%</span>
                                                ) : (
                                                    <span className="badge success">On Track</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
}


export default StudentAttendanceStats;
