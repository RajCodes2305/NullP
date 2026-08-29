import React, { useEffect, useState } from "react";

function StudentToday() {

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


    // ==========================================
    // DAYS
    // ==========================================

    const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];


    // ==========================================
    // LOAD DATA
    // ==========================================

    useEffect(() => {

        const loadData = async () => {

            try {

                setLoading(true);

                setError("");


                // Check login

                if (!user || !user.id) {

                    setError(
                        "Student login information not found."
                    );

                    return;

                }


                // ==================================
                // GET PROFILE
                // ==================================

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


                // ==================================
                // GET TIMETABLE
                // ==================================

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
    // CURRENT DAY
    // ==========================================

    const today =
        days[new Date().getDay()];


    // ==========================================
    // TODAY'S CLASSES
    // ==========================================

    const todayClasses =
        timetable
            .filter(
                (item) =>
                    item.day_of_week === today
            )
            .sort(
                (a, b) =>
                    a.start_time.localeCompare(
                        b.start_time
                    )
            );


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

                <button
                    onClick={() =>
                        window.location.href = "/student/timetable"
                    }
                >
                    Timetable
                </button>

                <button className="nav-active">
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
                        Loading Today's Classes...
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
                            Today's Classes
                        </h1>

                        <p>
                            {today}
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


                {/* TODAY'S CLASSES */}

                <section className="panel">


                    <div className="panel-head">

                        <div>

                            <h2>
                                {today}
                            </h2>

                            <p className="muted">

                                Your classes for today.

                            </p>

                        </div>

                    </div>


                    {todayClasses.length === 0 ? (

                        <div className="empty-timetable">

                            <div className="empty-icon">
                                📅
                            </div>

                            <h3>
                                No classes today
                            </h3>

                            <p>
                                You don't have any
                                scheduled classes today.
                            </p>

                        </div>

                    ) : (

                        <div>

                            {todayClasses.map(
                                (classItem) => (

                                    <div
                                        key={
                                            classItem.id
                                        }
                                        className="panel"
                                        style={{
                                            marginBottom:
                                                "15px"
                                        }}
                                    >

                                        <div>

                                            <strong>

                                                {
                                                    classItem.subject_code
                                                }

                                            </strong>

                                            <h3>

                                                {
                                                    classItem.subject_name
                                                }

                                            </h3>

                                            <p
                                                className="muted"
                                            >

                                                {
                                                    classItem.faculty_name ||
                                                    "Faculty"
                                                }

                                            </p>

                                        </div>


                                        <div>

                                            <strong>

                                                {
                                                    classItem.start_time
                                                        .substring(
                                                            0,
                                                            5
                                                        )
                                                }

                                                {" – "}

                                                {
                                                    classItem.end_time
                                                        .substring(
                                                            0,
                                                            5
                                                        )
                                                }

                                            </strong>

                                            <p
                                                className="muted"
                                            >

                                                Room:{" "}

                                                {
                                                    classItem.room ||
                                                    "Room TBD"
                                                }

                                            </p>

                                        </div>

                                    </div>

                                )
                            )}

                        </div>

                    )}

                </section>

            </main>

        </div>

    );

}


export default StudentToday;