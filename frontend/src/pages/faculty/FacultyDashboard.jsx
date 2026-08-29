import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function FacultyDashboard() {
    const navigate = useNavigate();

    // ==========================================
    // STATE
    // ==========================================

    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [facultyTimetable, setFacultyTimetable] = useState([]);
    const [attendanceStatus, setAttendanceStatus] = useState({});

    const [selectedSubject, setSelectedSubject] = useState("");
    const [selectedClass, setSelectedClass] = useState(null);
    const [attendance, setAttendance] = useState({});

    const [date, setDate] = useState(
        new Date().toISOString().split("T")[0]
    );

    const filteredStudents = selectedClass
    ? students.filter(
        (student) =>
            student.division === selectedClass.division
      )
    : students;
    

    const [loading, setLoading] = useState(true);
    const [loadingAttendance, setLoadingAttendance] = useState(false);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // ==========================================
    // TODAY'S DAY
    // ==========================================

    const todayDay = new Date().toLocaleDateString("en-US", {
        weekday: "long"
    });

    const todaysClasses = facultyTimetable.filter(
        (item) => item.day_of_week === todayDay
    );
    

    // ==========================================
    // LOGGED-IN USER
    // ==========================================

    const storedUser = localStorage.getItem("nullsync_user");

    const user = storedUser
        ? JSON.parse(storedUser)
        : null;

    // ==========================================
    // LOAD DASHBOARD DATA
    // ==========================================

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                if (!user || user.role !== "faculty") {
                    throw new Error(
                        "Faculty login information not found."
                    );
                }
		

                // ------------------------------
                // FACULTY PROFILE
                // ------------------------------

                const profileResponse = await fetch(
                    "http://localhost:5000/api/auth/profile/" +
                    user.id
                );

                const profileData =
                    await profileResponse.json();

                if (!profileData.success) {
                    throw new Error(
                        "Faculty profile could not be loaded."
                    );
                }

                const facultyId = profileData.profile.id;

                // ------------------------------
                // STUDENTS
                // ------------------------------

                const studentsResponse = await fetch(
                    "http://localhost:5000/api/attendance/students"
                );

                const studentsData =
                    await studentsResponse.json();

                if (!studentsData.success) {
                    throw new Error(
                        studentsData.message ||
                        "Could not load students."
                    );
                }

                setStudents(studentsData.students);

                // ------------------------------
                // SUBJECTS
                // ------------------------------

const subjectsResponse = await fetch(
    "http://localhost:5000/api/attendance/subjects?facultyId=" +
    facultyId
);
                const subjectsData =
                    await subjectsResponse.json();

                if (!subjectsData.success) {
                    throw new Error(
                        subjectsData.message ||
                        "Could not load subjects."
                    );
                }

                setSubjects(subjectsData.subjects);

                if (subjectsData.subjects.length > 0) {
                    setSelectedSubject(
                        String(subjectsData.subjects[0].id)
                    );
                }

                // ------------------------------
                // FACULTY TIMETABLE
                // ------------------------------

                const timetableResponse = await fetch(
                    "http://localhost:5000/api/timetable/faculty/" +
                    facultyId
                );

                const timetableData =
                    await timetableResponse.json();

if (timetableData.success) {
    setFacultyTimetable(
        timetableData.timetable
    );

    console.log(
        "Faculty timetable:",
        timetableData.timetable
    );
}
		    console.log(
        		"Faculty timetable:",
        		timetableData.timetable
   		    );
                }
             catch (err) {
                console.error(
                    "Load dashboard error:",
                    err
                );

                setError(
                    err.message ||
                    "Unable to load faculty dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);
    // ==========================================
// CHECK TODAY'S ATTENDANCE STATUS
// ==========================================

useEffect(() => {

    const checkAttendanceStatus = async () => {

        if (facultyTimetable.length === 0) {
            return;
        }

        const today = new Date()
            .toISOString()
            .split("T")[0];

        const status = {};

        for (const item of facultyTimetable) {

            try {

                const response = await fetch(
                    "http://localhost:5000/api/attendance/status/" +
                    item.subject_id +
                    "/" +
                    today
                );

                const data =
                    await response.json();

                if (data.success) {

                    status[item.id] = {
                        taken: data.taken,
                        total: data.total,
                        present: data.present,
                        absent: data.absent
                    };

                }

            } catch (err) {

                console.error(
                    "Error checking attendance status:",
                    err
                );

            }

        }

        setAttendanceStatus(status);

    };

    checkAttendanceStatus();

}, [facultyTimetable]);

    // ==========================================
    // LOAD EXISTING ATTENDANCE
    // This allows faculty to edit previous days.
    // ==========================================

    useEffect(() => {
        const loadExistingAttendance = async () => {
            if (
                !selectedSubject ||
                !date ||
                filteredStudents.length === 0
            ) {
                return;
            }

            try {
                setLoadingAttendance(true);
                setMessage("");
                setError("");

                const existingAttendance = {};

                for (const student of filteredStudents) {
                    try {
                        const response = await fetch(
                            "http://localhost:5000/api/attendance/student/" +
                            student.id
                        );

                        const data =
                            await response.json();

                        if (!data.success) {
                            continue;
                        }

                        const record =
                            data.records.find(
                                (item) => {
                                    const recordDate =
                                        new Date(
                                            item.attendance_date
                                        )
                                            .toISOString()
                                            .split("T")[0];

                                    return (
                                        Number(
                                            item.subject_id
                                        ) ===
                                            Number(
                                                selectedSubject
                                            ) &&
                                        recordDate === date
                                    );
                                }
                            );

                        if (record) {
                            existingAttendance[
                                student.id
                            ] = record.status;
                        }
                    } catch (studentError) {
                        console.error(
                            "Error loading student attendance:",
                            studentError
                        );
                    }
                }

                setAttendance(existingAttendance);
            } catch (err) {
                console.error(
                    "Load existing attendance error:",
                    err
                );
            } finally {
                setLoadingAttendance(false);
            }
        };

        loadExistingAttendance();
    }, [selectedSubject, date, students]);

    // ==========================================
    // SELECT CLASS FOR ATTENDANCE
    // ==========================================

    const selectClassForAttendance = (item) => {
        setSelectedSubject(String(item.subject_id));
        setDate(new Date().toISOString().split("T")[0]);

        setMessage("");
        setError("");

        window.scrollTo({
            top: document.body.scrollHeight,
            behavior: "smooth"
        });
    };

    // ==========================================
    // SET INDIVIDUAL ATTENDANCE
    // ==========================================

    const setStudentAttendance = (
        studentId,
        status
    ) => {
        setAttendance((previous) => ({
            ...previous,
            [studentId]: status
        }));

        setMessage("");
        setError("");
    };

    // ==========================================
    // MARK ALL PRESENT
    // ==========================================

    const markAllPresent = () => {
        const updatedAttendance = {};

        students.forEach((student) => {
            updatedAttendance[student.id] = "Present";
        });

        setAttendance(updatedAttendance);
        setMessage("");
        setError("");
    };

    // ==========================================
    // MARK ALL ABSENT
    // ==========================================

    const markAllAbsent = () => {
        const updatedAttendance = {};

        students.forEach((student) => {
            updatedAttendance[student.id] = "Absent";
        });

        setAttendance(updatedAttendance);
        setMessage("");
        setError("");
    };

    // ==========================================
    // SAVE / UPDATE ATTENDANCE
    // ==========================================

    const saveAttendance = async () => {
        setMessage("");
        setError("");
	
	if (!selectedClass) {
    setError("Please select a class first.");
    return;
}
	

        if (!selectedSubject) {
            setError("Please select a subject.");
            return;
        }

	if (
    selectedClass &&
    Number(selectedSubject) !== Number(selectedClass.subject_id)
) {
    setError(
        "Selected subject does not match the selected class."
    );
    return;
}

        if (!date) {
            setError("Please select a date.");
            return;
        }

        if (!user || user.role !== "faculty") {
            setError(
                "Faculty login information not found."
            );
            return;
        }

        if (students.length === 0) {
            setError("No students found.");
            return;
        }

        // Check whether every student is marked
	const wrongDivisionStudent = filteredStudents.find(
    (student) =>
        selectedClass &&
        student.division !== selectedClass.division
);

if (wrongDivisionStudent) {
    setError(
        "A student from the wrong division was found."
    );
    return;
}

        const missingStudent = filteredStudents.find(
            (student) =>
                !attendance[student.id]
        );

        if (missingStudent) {
            setError(
                "Please mark attendance for " +
                missingStudent.name +
                "."
            );
            return;
        }

        try {
            setSaving(true);

            // ------------------------------
            // GET FACULTY PROFILE
            // ------------------------------

            const profileResponse = await fetch(
                "http://localhost:5000/api/auth/profile/" +
                user.id
            );

            const profileData =
                await profileResponse.json();

            if (!profileData.success) {
                throw new Error(
                    "Faculty profile could not be loaded."
                );
            }

            const facultyId =
                profileData.profile.id;

            // ------------------------------
            // SAVE EACH STUDENT
            // ------------------------------

            for (const student of filteredStudents) {
                const response = await fetch(
                    "http://localhost:5000/api/attendance/mark",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            student_id:
                                student.id,

                            subject_id:
                                Number(
                                    selectedSubject
                                ),

                            attendance_date:
                                date,

                            status:
                                attendance[
                                    student.id
                                ],

                            marked_by:
                                facultyId
                        })
                    }
                );

                const data =
                    await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message ||
                        "Failed to save attendance."
                    );
                }
            }

            setMessage(
                "Attendance saved successfully for " +
                date +
                "."
            );
        } catch (err) {
            console.error(
                "Save attendance error:",
                err
            );

            setError(
                err.message ||
                "Failed to save attendance."
            );
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // LOGOUT
    // ==========================================

    const logout = () => {
        localStorage.removeItem(
            "nullsync_user"
        );

        navigate("/");
    };

    // ==========================================
    // LOADING SCREEN
    // ==========================================

    if (loading) {
        return (
            <div className="app-shell">
                <aside className="sidebar">
                    <div className="brand">
                        Null<span>Sync</span>
                    </div>

                    <div className="role-pill">
                        FACULTY
                    </div>
                </aside>

                <main className="main">
                    <h2>
                        Loading Faculty Dashboard...
                    </h2>
                </main>
            </div>
        );
    }

    // ==========================================
    // MAIN UI
    // ==========================================

    return (
        <div className="app-shell">

            {/* SIDEBAR */}

            <aside className="sidebar">

                <div className="brand">
                    Null<span>Sync</span>
                </div>

                <div className="role-pill">
                    FACULTY
                </div>

                <nav>
                    <button className="nav-active">
                        Attendance
                    </button>
                </nav>

                <button
                    className="logout"
                    onClick={logout}
                >
                    Logout
                </button>

            </aside>

            {/* MAIN */}

            <main className="main">

                {/* HEADER */}

                <header className="page-header">

                    <div>
                        <h1>
                            Faculty Dashboard
                        </h1>

                        <p>
                            Mark and manage student attendance.
                        </p>
                    </div>

                    <div className="user-mini">

                        {user
                            ? user.name
                            : "Faculty"}

                        <small>
                            Faculty
                        </small>

                    </div>

                </header>

		{/* ==================================
    TODAY'S CLASSES
================================== */}

<section className="panel">

    <div className="panel-head">

        <div>
            <h2>
                Today's Classes
            </h2>

            <p className="muted">
                Classes scheduled for today.
            </p>
        </div>

    </div>

    {todaysClasses.length === 0 ? (

        <p className="muted">
            No classes scheduled for today.
        </p>

    ) : (

        <div className="table-wrap">

            <table>

                <thead>

                    <tr>
                        <th>Time</th>
                        <th>Subject</th>
                        <th>Division</th>
                        <th>Room</th>
			<th>Action</th>
                    </tr>

                </thead>

                <tbody>

                    {todaysClasses.map(
                        (item) => (

<tr
    key={item.id}
    onClick={() => {
    setSelectedClass(item);

    setSelectedSubject(String(item.subject_id));

    setDate(
        new Date().toISOString().split("T")[0]
    );

    setMessage("");
    setError("");
}}
    style={{
    cursor: "pointer",
    background:
        selectedClass?.id === item.id
            ? "#eef2ff"
            : "transparent"
}}
>
                                <td>
                                    {item.start_time?.substring(0, 5)}
                                    {" - "}
                                    {item.end_time?.substring(0, 5)}
                                </td>

                                <td>

                                    <strong>
                                        {item.subject_code}
                                    </strong>

                                    <br />

                                    <span className="muted">
                                        {item.subject_name}
                                    </span>

                                </td>

                                <td>
                                    {item.division}
                                </td>

                                <td>
                                    {item.room || "TBD"}
                                </td>
				<td>

    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>

        {attendanceStatus[item.id]?.taken ? (

    <div>

        <span className="muted">
            ✓ Attendance Taken
        </span>

        <br />

        <small className="muted">
            {attendanceStatus[item.id].present}
            {" / "}
            {attendanceStatus[item.id].total}
            {" Present"}
        </small>

    </div>

) : (

    <span className="muted">
        ○ Attendance Not Taken
    </span>

)}

        <button
            type="button"
            className="primary"
            onClick={() => {
                setSelectedClass(item);
                setSelectedSubject(
                    String(item.subject_id)
                );
                setMessage("");
                setError("");
            }}
        >
            {selectedClass?.id === item.id
                ? "Selected"
                : "Select Class"}
        </button>

    </div>

</td>

                            </tr>

                        )
                    )}

                </tbody>

            </table>

        </div>

    )}

</section>

                {/* ==================================
                    MY CLASSES
                ================================== */}

                <section className="panel">

                    <div className="panel-head">

                        <div>
                            <h2>
                                My Classes
                            </h2>

                            <p className="muted">
                                Classes assigned to you
                                through the timetable.
                            </p>
                        </div>

                    </div>

                    {facultyTimetable.length === 0 ? (
                        <p className="muted">
                            No timetable classes assigned.
                        </p>
                    ) : (
                        <div className="table-wrap">

                            <table>

                                <thead>
                                    <tr>
                                        <th>Day</th>
                                        <th>Time</th>
                                        <th>Subject</th>
                                        <th>Division</th>
                                        <th>Room</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {facultyTimetable.map(
                                        (item) => (
                                            <tr
                                                key={
                                                    item.id
                                                }
                                            >

                                                <td>
                                                    {
                                                        item.day_of_week
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        item.start_time
                                                            ?.substring(
                                                                0,
                                                                5
                                                            )
                                                    }

                                                    {" - "}

                                                    {
                                                        item.end_time
                                                            ?.substring(
                                                                0,
                                                                5
                                                            )
                                                    }
                                                </td>

                                                <td>
                                                    <strong>
                                                        {
                                                            item.subject_code
                                                        }
                                                    </strong>

                                                    <br />

                                                    <span className="muted">
                                                        {
                                                            item.subject_name
                                                        }
                                                    </span>
                                                </td>

                                                <td>
                                                    {
                                                        item.division
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        item.room ||
                                                        "TBD"
                                                    }
                                                </td>

                                            </tr>
                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>
                    )}

                </section>

                {/* ==================================
                    ATTENDANCE
                ================================== */}
		{selectedClass && (
    <div
        style={{
            marginBottom: "15px",
            padding: "15px",
            borderRadius: "8px",
            background: "#f3f4f6"
        }}
    >
        <strong>
            Selected Class:
        </strong>{" "}
        {selectedClass.subject_code}
        {" — "}
        {selectedClass.subject_name}
        {" | Division "}
        {selectedClass.division}
    </div>
)}

                <section className="panel">

                    <div className="panel-head">

                        <div>

                            <h2>
                                Mark Attendance
                            </h2>
			    {selectedClass && (
    <p style={{ marginTop: "8px", fontWeight: "600" }}>
        {selectedClass.subject_code} —{" "}
        {selectedClass.subject_name}
        {" | "}
        Division {selectedClass.division}
        {" | "}
        {selectedClass.start_time?.substring(0, 5)}
        {" - "}
        {selectedClass.end_time?.substring(0, 5)}
    </p>
    
)}
			    {selectedClass && (
    <p className="muted">
    {selectedClass
        ? `Marking attendance for ${selectedClass.subject_code} — ${selectedClass.subject_name}, Division ${selectedClass.division}.`
        : "Select a class and date to mark attendance."}
</p>
)}

                            <p className="muted">
                                Select a subject and date.
                                Previous missed classes can
                                also be marked or corrected.
                            </p>

                        </div>

                    </div>

                    {/* CONTROLS */}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "1fr 1fr",
                            gap: "20px",
                            marginBottom: "25px"
                        }}
                    >

                        {/* SUBJECT */}

                        <div className="form-group">

                            <label>
                                Subject
                            </label>

                            <select
                                value={
                                    selectedSubject
                                }
				disabled={!!selectedClass}
                                onChange={(e) => {
                                    setSelectedSubject(
                                        e.target.value
                                    );

                                    setMessage("");
                                    setError("");
                                }}
                                style={{
                                    width: "100%",
                                    padding: "12px",
                                    borderRadius: "8px",
                                    border:
                                        "1px solid #ddd"
                                }}
                            >

                                <option value="">
                                    Select Subject
                                </option>

                                {subjects.map(
                                    (subject) => (
                                        <option
                                            key={
                                                subject.id
                                            }
                                            value={
                                                subject.id
                                            }
                                        >
                                            {
                                                subject.subject_code
                                            }
                                            {" - "}
                                            {
                                                subject.subject_name
                                            }
                                        </option>
                                    )
                                )}

                            </select>

                        </div>

                        {/* DATE */}

                        <div className="form-group">

                            <label>
                                Attendance Date
                            </label>

                            <input
                                type="date"
                                value={date}
                                max={
                                    new Date()
                                        .toISOString()
                                        .split("T")[0]
                                }
                                onChange={(e) => {
                                    setDate(
                                        e.target.value
                                    );

                                    setMessage("");
                                    setError("");
                                }}
                                style={{
                                    width: "100%",
                                    boxSizing:
                                        "border-box",
                                    padding: "12px",
                                    borderRadius: "8px",
                                    border:
                                        "1px solid #ddd"
                                }}
                            />

                            <small
                                style={{
                                    display: "block",
                                    marginTop: "6px",
                                    color: "#666"
                                }}
                            >
                                You can select today or
                                any previous date.
                            </small>

                        </div>

                    </div>

                    {/* LOADING EXISTING */}

                    {loadingAttendance && (
                        <div
                            style={{
                                padding: "10px",
                                marginBottom: "15px"
                            }}
                        >
                            Loading existing attendance...
                        </div>
                    )}

                    {/* QUICK ACTIONS */}

                    <div
                        style={{
                            display: "flex",
                            gap: "10px",
                            marginBottom: "25px"
                        }}
                    >

                        <button
                            className="secondary"
                            onClick={
                                markAllPresent
                            }
                            disabled={
                                loadingAttendance
                            }
                        >
                            Mark All Present
                        </button>

                        <button
                            className="secondary"
                            onClick={
                                markAllAbsent
                            }
                            disabled={
                                loadingAttendance
                            }
                        >
                            Mark All Absent
                        </button>

                    </div>

                    {/* ERROR */}

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {/* SUCCESS */}

                    {message && (
                        <div
                            className="success"
                            style={{
                                padding: "12px",
                                marginBottom: "20px",
                                borderRadius: "8px"
                            }}
                        >
                            {message}
                        </div>
                    )}

                    {/* STUDENT TABLE */}

                    <div className="table-wrap">

                        <table>

                            <thead>
                                <tr>
                                    <th>Roll No</th>
                                    <th>Student Name</th>
                                    <th>Division</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>

                                {students.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="4"
                                            style={{
                                                textAlign:
                                                    "center"
                                            }}
                                        >
                                            No students found.
                                        </td>
                                    </tr>

                                ) : (

                                    filteredStudents.map(
                                        (student) => (

                                            <tr
                                                key={
                                                    student.id
                                                }
                                            >

                                                <td>
                                                    <strong>
                                                        {
                                                            student.roll_no
                                                        }
                                                    </strong>
                                                </td>

                                                <td>
                                                    {
                                                        student.name
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        student.division
                                                    }
                                                </td>

                                                <td>

                                                    <div
                                                        style={{
                                                            display:
                                                                "flex",
                                                            gap:
                                                                "8px"
                                                        }}
                                                    >

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setStudentAttendance(
                                                                    student.id,
                                                                    "Present"
                                                                )
                                                            }
                                                            disabled={
                                                                loadingAttendance
                                                            }
                                                            style={{
                                                                padding:
                                                                    "8px 14px",
                                                                borderRadius:
                                                                    "7px",
                                                                border:
                                                                    "none",
                                                                cursor:
                                                                    "pointer",
                                                                background:
                                                                    attendance[
                                                                        student.id
                                                                    ] ===
                                                                    "Present"
                                                                        ? "#16a34a"
                                                                        : "#e5e7eb",
                                                                color:
                                                                    attendance[
                                                                        student.id
                                                                    ] ===
                                                                    "Present"
                                                                        ? "white"
                                                                        : "#333"
                                                            }}
                                                        >
                                                            Present
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setStudentAttendance(
                                                                    student.id,
                                                                    "Absent"
                                                                )
                                                            }
                                                            disabled={
                                                                loadingAttendance
                                                            }
                                                            style={{
                                                                padding:
                                                                    "8px 14px",
                                                                borderRadius:
                                                                    "7px",
                                                                border:
                                                                    "none",
                                                                cursor:
                                                                    "pointer",
                                                                background:
                                                                    attendance[
                                                                        student.id
                                                                    ] ===
                                                                    "Absent"
                                                                        ? "#dc2626"
                                                                        : "#e5e7eb",
                                                                color:
                                                                    attendance[
                                                                        student.id
                                                                    ] ===
                                                                    "Absent"
                                                                        ? "white"
                                                                        : "#333"
                                                            }}
                                                        >
                                                            Absent
                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        )
                                    )

                                )}

                            </tbody>

                        </table>

                    </div>

                    {/* SAVE BUTTON */}

                    <div
                        style={{
                            display: "flex",
                            justifyContent:
                                "flex-end",
                            marginTop: "25px"
                        }}
                    >

                        <button
                            className="primary"
                            onClick={
                                saveAttendance
                            }
                            disabled={
    saving ||
    loadingAttendance ||
    !selectedClass
}
                        >
                            {saving
                                ? "Saving..."
                                : "Save Attendance"}
                        </button>

                    </div>

                </section>

            </main>

        </div>
    );
}

export default FacultyDashboard;