import React, { useEffect, useState } from "react";

function StudentTimetable() {

    const [profile, setProfile] = useState(null);

    const [timetable, setTimetable] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // ==========================================
    // GET LOGGED-IN USER
    // ==========================================

    const storedUser =
        localStorage.getItem("nullsync_user");

    const user = storedUser
        ? JSON.parse(storedUser)
        : null;


    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];


    const timeSlots = [
        "08:00",
        "09:00",
        "10:00",
        "11:00",
        "12:00",
        "13:00",
        "14:00",
        "15:00",
        "16:00"
    ];


    // ==========================================
    // LOAD PROFILE + TIMETABLE
    // ==========================================

    useEffect(() => {

        const loadData = async () => {

            try {

                setLoading(true);

                setError("");


                if (!user || !user.id) {

                    setError(
                        "Student login information not found."
                    );

                    return;

                }


                // GET PROFILE

                const profileResponse =
                    await fetch(
                        `http://localhost:5000/api/auth/profile/${user.id}`
                    );


                const profileData =
                    await profileResponse.json();


                if (!profileData.success) {

                    setError(
                        profileData.message ||
                        "Unable to load student profile."
                    );

                    return;

                }


                setProfile(
                    profileData.profile
                );


                const division =
                    profileData.profile.division;


                if (!division) {

                    setError(
                        "Your division has not been assigned yet."
                    );

                    return;

                }


                // GET TIMETABLE

                const timetableResponse =
                    await fetch(
                        `http://localhost:5000/api/timetable/division/${division}`
                    );


                const timetableData =
                    await timetableResponse.json();


                if (!timetableData.success) {

                    setError(
                        timetableData.message ||
                        "Unable to load timetable."
                    );

                    return;

                }


                setTimetable(
                    timetableData.timetable
                );

            }

            catch (err) {

                console.error(err);

                setError(
                    "Unable to connect to the server."
                );

            }

            finally {

                setLoading(false);

            }

        };


        loadData();

    }, []);


    // ==========================================
    // FIND CLASS
    // ==========================================

    const getClass = (day, time) => {

        return timetable.find((item) => {

            const itemTime =
                item.start_time.substring(0, 5);

            return (
                item.day_of_week === day &&
                itemTime === time
            );

        });

    };


    // ==========================================
    // LOGOUT
    // ==========================================

    const logout = () => {

        localStorage.removeItem(
            "nullsync_user"
        );

        window.location.href = "/";

    };


    // ==========================================
    // SIDEBAR
    // ==========================================

    const Sidebar = () => (

        <aside className="sidebar">

            <div className="brand">

                Null<span>Sync</span>

            </div>


            <div className="role-pill">

                STUDENT

            </div>


<nav>
                <button
                    onClick={() =>
                        window.location.href = "/student"
                    }
                >
                    Attendance
                </button>

                <button
                    onClick={() =>
                        window.location.href = "/student/stats"
                    }
                >
                    Attendance Stats
                </button>

                <button className="nav-active">
                    Timetable
                </button>

                <button
                    onClick={() =>
                        window.location.href = "/student/today"
                    }
                >
                    Today
                </button>

                <button
                    onClick={() =>
                        window.location.href = "/notices"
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

    );


    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {

        return (

            <div className="app-shell">

                <Sidebar />

                <main className="main">

                    <h2>
                        Loading Timetable...
                    </h2>

                </main>

            </div>

        );

    }


    // ==========================================
    // ERROR
    // ==========================================

    if (error) {

        return (

            <div className="app-shell">

                <Sidebar />

                <main className="main">

                    <div className="error-message">

                        {error}

                    </div>

                </main>

            </div>

        );

    }


    // ==========================================
    // MAIN PAGE
    // ==========================================

    return (

        <div className="app-shell">

            <Sidebar />


            <main className="main">


                {/* HEADER */}

                <header className="page-header">

                    <div>

                        <h1>
                            My Timetable
                        </h1>

                        <p>
                            Weekly class schedule
                        </p>

                    </div>


                    <div className="user-mini">

                        {user
                            ? user.name
                            : "Student"
                        }

                        <small>

                            Division{" "}

                            {profile?.division || "-"}

                        </small>

                    </div>

                </header>


                {/* STUDENT INFORMATION */}

                <section className="stats-grid">


                    <div className="stat-card">

                        <span>
                            Roll Number
                        </span>

                        <strong>
                            {profile?.roll_no || "-"}
                        </strong>

                    </div>


                    <div className="stat-card">

                        <span>
                            Division
                        </span>

                        <strong>
                            {profile?.division || "-"}
                        </strong>

                    </div>


                    <div className="stat-card">

                        <span>
                            Semester
                        </span>

                        <strong>
                            {profile?.semester || "-"}
                        </strong>

                    </div>


                    <div className="stat-card">

                        <span>
                            Department
                        </span>

                        <strong>
                            {profile?.department || "-"}
                        </strong>

                    </div>


                </section>


                {/* TIMETABLE */}

                <section className="panel">


                    <div className="panel-head">

                        <div>

                            <h2>
                                Weekly Schedule
                            </h2>

                            <p className="muted">

                                Timetable for Division{" "}

                                {profile?.division}

                            </p>

                        </div>

                    </div>


                    {timetable.length === 0 ? (

                        <div className="empty-timetable">

                            <div className="empty-icon">
                                📅
                            </div>

                            <h3>
                                No timetable available
                            </h3>

                            <p>
                                Your timetable hasn't been
                                created yet.
                            </p>

                        </div>

                    ) : (

                        <div className="weekly-grid-wrapper">

                            <div className="weekly-grid">


                                {/* TIME HEADER */}

                                <div className="grid-header time-header">

                                    Time

                                </div>


                                {/* DAY HEADERS */}

                                {days.map((day) => (

                                    <div
                                        key={day}
                                        className="grid-header"
                                    >

                                        {day}

                                    </div>

                                ))}


                                {/* TIME ROWS */}

                                {timeSlots.map((time) => (

                                    <React.Fragment
                                        key={time}
                                    >

                                        <div className="grid-time">

                                            {time}

                                        </div>


                                        {days.map((day) => {

                                            const classItem =
                                                getClass(
                                                    day,
                                                    time
                                                );


                                            return (

                                                <div
                                                    key={
                                                        `${day}-${time}`
                                                    }
                                                    className="grid-cell"
                                                >

                                                    {classItem && (

                                                        <div className="class-block">


                                                            <div className="class-code">

                                                                {
                                                                    classItem.subject_code
                                                                }

                                                            </div>


                                                            <div className="class-name">

                                                                {
                                                                    classItem.subject_name
                                                                }

                                                            </div>


                                                            <div className="class-faculty">

                                                                {
                                                                    classItem.faculty_name ||
                                                                    "Faculty"
                                                                }

                                                            </div>


                                                            <div className="class-details">

                                                                <span>

                                                                    {classItem.room ||
                                                                        "Room TBD"}

                                                                </span>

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


export default StudentTimetable;