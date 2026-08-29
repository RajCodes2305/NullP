import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";


function FacultyTimetable() {

    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [timetable, setTimetable] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const storedUser = localStorage.getItem("nullsync_user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const timeSlots = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];


    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError("");
                if (!user || user.role !== "faculty") {
                    setError("Faculty login information not found.");
                    return;
                }
                const profileResponse = await fetch(`http://localhost:5000/api/auth/profile/${user.id}`);
                const profileData = await profileResponse.json();
                if (!profileData.success) {
                    setError("Faculty profile could not be loaded.");
                    return;
                }
                setProfile(profileData.profile);
                const facultyId = profileData.profile.id;
                const timetableResponse = await fetch(`http://localhost:5000/api/timetable/faculty/${facultyId}`);
                const timetableData = await timetableResponse.json();
                if (timetableData.success) {
                    setTimetable(timetableData.timetable);
                }
            } catch (err) {
                console.error(err);
                setError("Unable to connect to the server.");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);


    const getClass = (day, time) => {
        return timetable.find((item) => {
            const itemTime = item.start_time.substring(0, 5);
            return item.day_of_week === day && itemTime === time;
        });
    };

    const logout = () => {
        localStorage.removeItem("nullsync_user");
        window.location.href = "/";
    };

    const Sidebar = () => (
        <aside className="sidebar">
            <div className="brand">Null<span>Sync</span></div>
            <div className="role-pill">FACULTY</div>
            <nav>
                <button onClick={() => navigate("/faculty?tab=overview")}>Dashboard</button>
                <button onClick={() => navigate("/faculty?tab=attendance")}>Mark Attendance</button>
                <button onClick={() => navigate("/faculty?tab=classes")}>My Classes & Alerts</button>
                <button className="nav-active">Timetable</button>
                <button onClick={() => navigate("/notices")}>Notices</button>
            </nav>
            <button className="logout" onClick={logout}>Logout</button>
        </aside>
    );

    if (loading) {
        return (
            <div className="app-shell">
                <Sidebar />
                <main className="main">
                    <h2>Loading Timetable...</h2>
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="app-shell">
                <Sidebar />
                <main className="main">
                    <div className="error-message">{error}</div>
                </main>
            </div>
        );
    }

    return (
        <div className="app-shell">
            <Sidebar />
            <main className="main">
                <header className="page-header">
                    <div>
                        <h1>My Timetable</h1>
                        <p>Weekly teaching schedule</p>
                    </div>
                    <div className="user-mini">
                        {user ? user.name : "Faculty"}
                        <small>{profile?.employee_id || "Faculty"}</small>
                    </div>
                </header>

                <section className="stats" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "18px", marginBottom: "24px" }}>
                    <div className="stat-card">
                        <span>Total Classes</span>
                        <strong>{timetable.length}</strong>
                    </div>
                    <div className="stat-card">
                        <span>Subjects</span>
                        <strong>{new Set(timetable.map((t) => t.subject_id)).size}</strong>
                    </div>
                    <div className="stat-card">
                        <span>Divisions</span>
                        <strong>{new Set(timetable.map((t) => t.division)).size}</strong>
                    </div>
                </section>

                <section className="panel">
                    <div className="panel-head">
                        <div>
                            <h2>Weekly Schedule</h2>
                            <p className="muted">Your complete teaching timetable</p>
                        </div>
                    </div>
                    {timetable.length === 0 ? (
                        <div className="empty-state">
                            <h3>No timetable available</h3>
                            <p>Your timetable hasn't been created yet.</p>
                        </div>
                    ) : (
                        <div className="weekly-grid-wrapper">
                            <div className="weekly-grid">
                                <div className="grid-header time-header">Time</div>
                                {days.map((day) => (
                                    <div key={day} className="grid-header">{day}</div>
                                ))}
                                {timeSlots.map((time) => (
                                    <React.Fragment key={time}>
                                        <div className="grid-time">{time}</div>
                                        {days.map((day) => {
                                            const classItem = getClass(day, time);
                                            return (
                                                <div key={`${day}-${time}`} className="grid-cell">
                                                    {classItem && (
                                                        <div className="class-block">
                                                            <div className="class-code">{classItem.subject_code}</div>
                                                            <div className="class-name">{classItem.subject_name}</div>
                                                            <div className="class-details">
                                                                <span>Div {classItem.division}</span>
                                                                <span>{classItem.room || "Room TBD"}</span>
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
                </section>
            </main>
        </div>
    );
}


export default FacultyTimetable;
