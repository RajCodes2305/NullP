import React from "react";
import { useNavigate } from "react-router-dom";

function HomePage() {
    const navigate = useNavigate();

    return (
        <div className="home-page">

            {/* NAVBAR */}
            <nav className="home-nav">
                <div className="home-nav-inner">
                    <div className="brand" style={{ fontSize: "24px" }}>Null<span>Sync</span></div>
                    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                        <button className="secondary" onClick={() => navigate("/login")}>Log In</button>
                        <button className="primary" onClick={() => navigate("/signup")}>Sign Up Free</button>
                    </div>
                </div>
            </nav>

            {/* HERO */}
            <section className="home-hero">
                <div className="home-hero-content">
                    <div className="home-hero-badge">🚀 Digital Attendance System</div>
                    <h1>
                        Smart Timetable &<br />
                        <span style={{ color: "var(--primary)" }}>Attendance Management</span><br />
                        for Modern Education
                    </h1>
                    <p className="home-hero-sub">
                        NullSync streamlines class scheduling, real-time attendance tracking,
                        and academic reporting — built for admins, faculty, and students.
                    </p>
                    <div style={{ display: "flex", gap: "16px", justifyContent: "center", marginTop: "32px" }}>
                        <button className="primary" style={{ padding: "14px 32px", fontSize: "16px", borderRadius: "12px" }}
                            onClick={() => navigate("/signup")}>
                            Get Started →
                        </button>
                        <button className="secondary" style={{ padding: "14px 32px", fontSize: "16px", borderRadius: "12px" }}
                            onClick={() => document.getElementById("features").scrollIntoView({ behavior: "smooth" })}>
                            Learn More
                        </button>
                    </div>
                </div>
                <div className="home-hero-visual">
                    <div className="hero-card hero-card-1">
                        <div style={{ fontSize: "28px" }}>📅</div>
                        <div><strong>Smart Timetable</strong><br /><small>Conflict-free scheduling</small></div>
                    </div>
                    <div className="hero-card hero-card-2">
                        <div style={{ fontSize: "28px" }}>✅</div>
                        <div><strong>Live Attendance</strong><br /><small>Real-time tracking</small></div>
                    </div>
                    <div className="hero-card hero-card-3">
                        <div style={{ fontSize: "28px" }}>📊</div>
                        <div><strong>Excel Reports</strong><br /><small>One-click export</small></div>
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section className="home-section" id="features">
                <div className="home-section-inner">
                    <h2 className="home-section-title">Everything You Need</h2>
                    <p className="home-section-sub">A complete digital solution for educational institutions</p>

                    <div className="home-features-grid">
                        <div className="home-feature-card">
                            <div className="home-feature-icon">🗓️</div>
                            <h3>Timetable Management</h3>
                            <p>Admins can create and manage weekly timetables with automatic clash detection for teachers, rooms, and divisions.</p>
                        </div>
                        <div className="home-feature-card">
                            <div className="home-feature-icon">📝</div>
                            <h3>Attendance Tracking</h3>
                            <p>Faculty can mark attendance per class with one tap. Students see real-time stats with skip calculators.</p>
                        </div>
                        <div className="home-feature-card">
                            <div className="home-feature-icon">⚠️</div>
                            <h3>75% Alerts</h3>
                            <p>Automatic warnings when students drop below the 75% attendance threshold — visible to both faculty and students.</p>
                        </div>
                        <div className="home-feature-card">
                            <div className="home-feature-icon">📊</div>
                            <h3>Excel Reports</h3>
                            <p>Export daily or overall attendance reports as well-formatted Excel files with one click.</p>
                        </div>
                        <div className="home-feature-card">
                            <div className="home-feature-icon">📢</div>
                            <h3>Notice Board</h3>
                            <p>Admins and faculty can post important announcements visible to all students and staff.</p>
                        </div>
                        <div className="home-feature-card">
                            <div className="home-feature-icon">👥</div>
                            <h3>User Management</h3>
                            <p>Admins can add, edit, and remove students, faculty, and subjects directly from the dashboard.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ABOUT */}
            <section className="home-section home-section-alt" id="about">
                <div className="home-section-inner">
                    <h2 className="home-section-title">About NullSync</h2>
                    <div className="home-about-grid">
                        <div className="home-about-text">
                            <p>
                                NullSync is a modern digital timetable and attendance management system
                                designed for colleges and universities. It replaces manual attendance
                                registers and paper timetables with a fast, reliable, and conflict-free
                                digital solution.
                            </p>
                            <p style={{ marginTop: "16px" }}>
                                Built with React and Node.js, NullSync provides separate dashboards for
                                admins, faculty, and students — each tailored to their specific needs.
                                From clash-free scheduling to real-time attendance tracking with automatic
                                75% threshold alerts, NullSync covers the complete academic workflow.
                            </p>
                            <div style={{ display: "flex", gap: "24px", marginTop: "28px" }}>
                                <div>
                                    <strong style={{ fontSize: "28px", color: "var(--primary)" }}>3</strong>
                                    <p className="muted">User Roles</p>
                                </div>
                                <div>
                                    <strong style={{ fontSize: "28px", color: "var(--primary)" }}>24/7</strong>
                                    <p className="muted">Availability</p>
                                </div>
                                <div>
                                    <strong style={{ fontSize: "28px", color: "var(--primary)" }}>100%</strong>
                                    <p className="muted">Digital</p>
                                </div>
                            </div>
                        </div>
                        <div className="home-about-visual">
                            <div className="about-card">
                                <h4>👩‍🏫 For Faculty</h4>
                                <ul>
                                    <li>Mark attendance in seconds</li>
                                    <li>View your weekly schedule</li>
                                    <li>Track at-risk students</li>
                                    <li>Export Excel reports</li>
                                </ul>
                            </div>
                            <div className="about-card">
                                <h4>🎓 For Students</h4>
                                <ul>
                                    <li>See today's schedule</li>
                                    <li>Track attendance per subject</li>
                                    <li>Know how many classes you can skip</li>
                                    <li>View notices and announcements</li>
                                </ul>
                            </div>
                            <div className="about-card">
                                <h4>⚙️ For Admins</h4>
                                <ul>
                                    <li>Manage timetable with clash protection</li>
                                    <li>Add/edit students and faculty</li>
                                    <li>Post notices and announcements</li>
                                    <li>Export overall reports</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CONTACT */}
            <section className="home-section" id="contact">
                <div className="home-section-inner">
                    <h2 className="home-section-title">Get in Touch</h2>
                    <p className="home-section-sub">Have questions? We'd love to hear from you.</p>

                    <div className="home-contact-grid">
                        <div className="home-contact-card">
                            <div className="home-feature-icon">📧</div>
                            <h3>Email Us</h3>
                            <p>support@nullsync.com</p>
                            <p className="muted">We reply within 24 hours</p>
                        </div>
                        <div className="home-contact-card">
                            <div className="home-feature-icon">💬</div>
                            <h3>Feedback</h3>
                            <p>feedback@nullsync.com</p>
                            <p className="muted">Help us improve NullSync</p>
                        </div>
                        <div className="home-contact-card">
                            <div className="home-feature-icon">🏫</div>
                            <h3>Institutional</h3>
                            <p>enterprise@nullsync.com</p>
                            <p className="muted">Bulk licensing & support</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="home-cta">
                <h2>Ready to Go Digital?</h2>
                <p>Join NullSync today and transform how your institution manages attendance and timetables.</p>
                <div style={{ display: "flex", gap: "16px", justifyContent: "center", marginTop: "24px" }}>
                    <button className="primary" style={{ padding: "14px 32px", fontSize: "16px", borderRadius: "12px", background: "white", color: "var(--primary)" }}
                        onClick={() => navigate("/signup")}>
                        Sign Up Free →
                    </button>
                    <button className="secondary" style={{ padding: "14px 32px", fontSize: "16px", borderRadius: "12px", borderColor: "white", color: "white" }}
                        onClick={() => navigate("/login")}>
                        Log In
                    </button>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="home-footer">
                <div className="home-footer-inner">
                    <div>
                        <div className="brand" style={{ fontSize: "20px" }}>Null<span>Sync</span></div>
                        <p className="muted" style={{ marginTop: "8px" }}>Digital Timetable & Attendance System</p>
                    </div>
                    <div style={{ display: "flex", gap: "32px" }}>
                        <a href="#features">Features</a>
                        <a href="#about">About</a>
                        <a href="#contact">Contact</a>
                    </div>
                    <p className="muted">© 2026 NullSync. All rights reserved.</p>
                </div>
            </footer>

        </div>
    );
}

export default HomePage;
