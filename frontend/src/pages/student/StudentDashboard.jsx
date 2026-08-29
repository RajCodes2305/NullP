import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function StudentDashboard() {

    const navigate = useNavigate();

    const [attendance, setAttendance] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // ======================================
    // GET LOGGED-IN USER
    // ======================================

    const storedUser =
        localStorage.getItem("nullsync_user");


    const user = storedUser
        ? JSON.parse(storedUser)
        : null;


    // ======================================
    // LOAD ATTENDANCE
    // ======================================

    useEffect(() => {

        const loadAttendance = async () => {

            try {

                if (!user) {

                    setError(
                        "Student login information not found."
                    );

                    setLoading(false);

                    return;

                }


                // ==================================
                // GET STUDENT PROFILE
                // ==================================

                const profileResponse = await fetch(
                    `http://localhost:5000/api/auth/profile/${user.id}`
                );

                const profileData =
                    await profileResponse.json();


                if (!profileData.success) {

                    throw new Error(
                        "Student profile could not be loaded."
                    );

                }


                const studentId =
                    profileData.profile.id;


                // ==================================
                // GET ATTENDANCE
                // ==================================

                const response = await fetch(
                    `http://localhost:5000/api/attendance/student/${studentId}`
                );


                const data =
                    await response.json();


                if (!data.success) {

                    throw new Error(
                        data.message
                    );

                }


                setAttendance(data);

            }

            catch (err) {

                console.error(err);

                setError(
                    "Unable to load attendance."
                );

            }

            finally {

                setLoading(false);

            }

        };


        loadAttendance();

    }, []);


    // ======================================
    // LOGOUT
    // ======================================

    const logout = () => {

        localStorage.removeItem(
            "nullsync_user"
        );

        navigate("/");

    };


    // ======================================
    // LOADING
    // ======================================

    if (loading) {

        return (

            <div className="app-shell">

                <main className="main">

                    <h2>
                        Loading attendance...
                    </h2>

                </main>

            </div>

        );

    }


    // ======================================
    // ERROR
    // ======================================

    if (error) {

        return (

            <div className="app-shell">

                <main className="main">

                    <div className="error-message">
                        {error}
                    </div>

                </main>

            </div>

        );

    }


    // ======================================
    // SUBJECT-WISE ATTENDANCE CALCULATION
    // ======================================

    const subjectAttendance = {};


    attendance.records?.forEach((record) => {

        const subjectId = record.subject_id;


        if (!subjectAttendance[subjectId]) {

            subjectAttendance[subjectId] = {

                subject_code:
                    record.subject_code,

                subject_name:
                    record.subject_name,

                total: 0,

                present: 0,

                absent: 0

            };

        }


        subjectAttendance[subjectId].total++;


        if (record.status === "Present") {

            subjectAttendance[subjectId].present++;

        }

        else if (record.status === "Absent") {

            subjectAttendance[subjectId].absent++;

        }

    });


    const subjectAttendanceList =
        Object.values(subjectAttendance).map(
            (subject) => {

                const percentage =
                    subject.total === 0
                        ? 0
                        : (
                            (subject.present /
                                subject.total) *
                            100
                        ).toFixed(2);


                return {

                    ...subject,

                    percentage:
                        Number(percentage)

                };

            }
        );


    // ======================================
    // MAIN DASHBOARD
    // ======================================

    return (

        <div className="app-shell">


            {/* ==================================
                SIDEBAR
            ================================== */}

            <aside className="sidebar">

                <div className="brand">

                    Null<span>Sync</span>

                </div>


                <div className="role-pill">

                    STUDENT

                </div>


                <nav>
                    <button
                        className={
                            window.location.pathname === "/student"
                                ? "nav-active"
                                : ""
                        }
                        onClick={() =>
                            navigate("/student")
                        }
                    >
                        Attendance
                    </button>

                    <button
                        className={
                            window.location.pathname === "/student/stats"
                                ? "nav-active"
                                : ""
                        }
                        onClick={() =>
                            navigate("/student/stats")
                        }
                    >
                        Attendance Stats
                    </button>

                    <button
                        className={
                            window.location.pathname === "/student/timetable"
                                ? "nav-active"
                                : ""
                        }
                        onClick={() =>
                            navigate("/student/timetable")
                        }
                    >
                        Timetable
                    </button>

                    <button
                        className={
                            window.location.pathname === "/student/today"
                                ? "nav-active"
                                : ""
                        }
                        onClick={() =>
                            navigate("/student/today")
                        }
                    >
                        Today
                    </button>

                    <button
                        className={
                            window.location.pathname === "/notices"
                                ? "nav-active"
                                : ""
                        }
                        onClick={() =>
                            navigate("/notices")
                        }
                    >
                        Notices
                    </button>
                </nav>


                <button
                    className="logout"
                    onClick={logout}
                >

                    Logout

                </button>

            </aside>


            {/* ==================================
                MAIN
            ================================== */}

            <main className="main">


                {/* ==================================
                    HEADER
                ================================== */}

                <header className="page-header">

                    <div>

                        <h1>
                            Student Dashboard
                        </h1>

                        <p>
                            View your attendance and
                            academic statistics.
                        </p>

                    </div>


                    <div className="user-mini">

                        {user
                            ? user.name
                            : "Student"
                        }

                        <small>
                            Student
                        </small>

                    </div>

                </header>


                {/* ==================================
                    OVERALL ATTENDANCE
                ================================== */}

                <section className="stats-grid">


                    <div className="stat-card">

                        <span>
                            Overall Attendance
                        </span>

                        <strong>
                            {attendance.percentage}%
                        </strong>

                    </div>


                    <div className="stat-card">

                        <span>
                            Classes Attended
                        </span>

                        <strong>
                            {attendance.presentClasses}
                        </strong>

                    </div>


                    <div className="stat-card">

                        <span>
                            Classes Missed
                        </span>

                        <strong>
                            {attendance.absentClasses}
                        </strong>

                    </div>


                    <div className="stat-card">

                        <span>
                            Total Classes
                        </span>

                        <strong>
                            {attendance.totalClasses}
                        </strong>

                    </div>


                </section>


                {/* ==================================
                    SUBJECT-WISE ATTENDANCE
                ================================== */}

                <section className="panel">

                    <div className="panel-head">

                        <div>

                            <h2>
                                Subject-wise Attendance
                            </h2>

                            <p className="muted">
                                Attendance percentage for
                                each subject.
                            </p>

                        </div>

                    </div>


                    <div className="table-wrap">

                        <table>

                            <thead>

                                <tr>

                                    <th>
                                        Subject
                                    </th>

                                    <th>
                                        Code
                                    </th>

                                    <th>
                                        Present
                                    </th>

                                    <th>
                                        Absent
                                    </th>

                                    <th>
                                        Total
                                    </th>

                                    <th>
                                        Attendance
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {subjectAttendanceList.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="6"
                                            style={{
                                                textAlign:
                                                    "center"
                                            }}
                                        >

                                            No subject-wise
                                            attendance available.

                                        </td>

                                    </tr>

                                ) : (

                                    subjectAttendanceList.map(
                                        (subject) => (

                                            <tr
                                                key={
                                                    subject.subject_code
                                                }
                                            >

                                                <td>

                                                    <strong>
                                                        {
                                                            subject.subject_name
                                                        }
                                                    </strong>

                                                </td>


                                                <td>

                                                    {
                                                        subject.subject_code
                                                    }

                                                </td>


                                                <td>

                                                    <span
                                                        style={{
                                                            fontWeight:
                                                                "600",

                                                            color:
                                                                "#16a34a"
                                                        }}
                                                    >
                                                        {
                                                            subject.present
                                                        }
                                                    </span>

                                                </td>


                                                <td>

                                                    <span
                                                        style={{
                                                            fontWeight:
                                                                "600",

                                                            color:
                                                                "#dc2626"
                                                        }}
                                                    >
                                                        {
                                                            subject.absent
                                                        }
                                                    </span>

                                                </td>


                                                <td>

                                                    {
                                                        subject.total
                                                    }

                                                </td>


                                                <td>

                                                    <strong>
                                                        {
                                                            subject.percentage
                                                        }%
                                                    </strong>

                                                </td>

                                            </tr>

                                        )
                                    )

                                )}

                            </tbody>

                        </table>

                    </div>

                </section>


                {/* ==================================
                    ATTENDANCE RECORDS
                ================================== */}

                <section className="panel">

                    <div className="panel-head">

                        <div>

                            <h2>
                                Attendance Records
                            </h2>

                            <p className="muted">
                                Your attendance history.
                            </p>

                        </div>

                    </div>


                    <div className="table-wrap">

                        <table>

                            <thead>

                                <tr>

                                    <th>
                                        Date
                                    </th>

                                    <th>
                                        Subject
                                    </th>

                                    <th>
                                        Code
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {attendance.records.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="4"
                                            style={{
                                                textAlign:
                                                    "center"
                                            }}
                                        >

                                            No attendance
                                            records yet.

                                        </td>

                                    </tr>

                                ) : (

                                    attendance.records.map(
                                        (record) => (

                                            <tr
                                                key={
                                                    record.id
                                                }
                                            >

                                                <td>

                                                    {
                                                        new Date(
                                                            record.attendance_date
                                                        ).toLocaleDateString()
                                                    }

                                                </td>


                                                <td>

                                                    {
                                                        record.subject_name
                                                    }

                                                </td>


                                                <td>

                                                    {
                                                        record.subject_code
                                                    }

                                                </td>


                                                <td>

                                                    <span
                                                        style={{
                                                            fontWeight:
                                                                "600",

                                                            color:
                                                                record.status ===
                                                                "Present"
                                                                    ? "#16a34a"
                                                                    : "#dc2626"
                                                        }}
                                                    >

                                                        {
                                                            record.status
                                                        }

                                                    </span>

                                                </td>

                                            </tr>

                                        )
                                    )

                                )}

                            </tbody>

                        </table>

                    </div>

                </section>

            </main>

        </div>

    );

}


export default StudentDashboard;