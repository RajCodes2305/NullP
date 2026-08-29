import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {

    const navigate = useNavigate();


    const [stats, setStats] = useState(null);

    const [students, setStudents] = useState([]);

    const [faculty, setFaculty] = useState([]);

    const [subjects, setSubjects] = useState([]);
    
    const [showSubjectForm, setShowSubjectForm] = useState(false);

const [editingSubject, setEditingSubject] = useState(null);

const [subjectForm, setSubjectForm] = useState({
    subject_code: "",
    subject_name: "",
    faculty_id: ""
});

const [subjectMessage, setSubjectMessage] = useState("");

const [subjectError, setSubjectError] = useState("");

const [savingSubject, setSavingSubject] = useState(false);

    const [activeTab, setActiveTab] =
        useState("overview");

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // ======================================
    // GET USER
    // ======================================

    const storedUser =
        localStorage.getItem("nullsync_user");

    const user = storedUser
        ? JSON.parse(storedUser)
        : null;


    // ======================================
    // LOAD ADMIN DATA
    // ======================================

    useEffect(() => {

        const loadData = async () => {

            try {

                setLoading(true);

                setError("");


                const [
                    statsResponse,
                    studentsResponse,
                    facultyResponse,
                    subjectsResponse
                ] = await Promise.all([

                    fetch(
                        "http://localhost:5000/api/admin/stats"
                    ),

                    fetch(
                        "http://localhost:5000/api/admin/students"
                    ),

                    fetch(
                        "http://localhost:5000/api/admin/faculty"
                    ),

                    fetch(
                        "http://localhost:5000/api/admin/subjects"
                    )

                ]);


                const statsData =
                    await statsResponse.json();

                const studentsData =
                    await studentsResponse.json();

                const facultyData =
                    await facultyResponse.json();

                const subjectsData =
                    await subjectsResponse.json();


                setStats(statsData.stats);

                setStudents(
                    studentsData.students
                );

                setFaculty(
                    facultyData.faculty
                );

                setSubjects(
                    subjectsData.subjects
                );

            }

            catch (err) {

                console.error(err);

                setError(
                    "Unable to load admin data."
                );

            }

            finally {

                setLoading(false);

            }

        };


        loadData();

    }, []);

// ======================================
// SUBJECT MANAGEMENT
// ======================================

const resetSubjectForm = () => {

    setSubjectForm({
        subject_code: "",
        subject_name: "",
        faculty_id: ""
    });

    setEditingSubject(null);

    setShowSubjectForm(false);

    setSubjectMessage("");

    setSubjectError("");

};


// ======================================
// START EDITING SUBJECT
// ======================================

const startEditSubject = (subject) => {

    setEditingSubject(subject);

    setSubjectForm({

        subject_code:
            subject.subject_code || "",

        subject_name:
            subject.subject_name || "",

        faculty_id:
            subject.faculty_id
                ? String(subject.faculty_id)
                : ""

    });

    setSubjectMessage("");

    setSubjectError("");

    setShowSubjectForm(true);

};


// ======================================
// HANDLE SUBJECT FORM CHANGE
// ======================================

const handleSubjectChange = (e) => {

    const {
        name,
        value
    } = e.target;


    setSubjectForm(
        previous => ({

            ...previous,

            [name]: value

        })
    );

};


// ======================================
// SAVE SUBJECT
// ======================================

const saveSubject = async (e) => {

    e.preventDefault();


    try {

        setSavingSubject(true);

        setSubjectMessage("");

        setSubjectError("");


        const isEditing =
            Boolean(editingSubject);


        const url = isEditing

            ? `http://localhost:5000/api/admin/subjects/${editingSubject.id}`

            : "http://localhost:5000/api/admin/subjects";


        const response = await fetch(
            url,
            {

                method:
                    isEditing
                        ? "PUT"
                        : "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify({

                        subject_code:
                            subjectForm.subject_code.trim(),

                        subject_name:
                            subjectForm.subject_name.trim(),

                        faculty_id:
                            subjectForm.faculty_id
                                ? Number(
                                    subjectForm.faculty_id
                                )
                                : null

                    })

            }
        );


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Failed to save subject."
            );

        }


        // Reload subjects

        const subjectsResponse =
            await fetch(
                "http://localhost:5000/api/admin/subjects"
            );


        const subjectsData =
            await subjectsResponse.json();


        if (
            subjectsData.success
        ) {

            setSubjects(
                subjectsData.subjects
            );

        }


        setSubjectMessage(
            isEditing
                ? "Subject updated successfully."
                : "Subject added successfully."
        );


        setSubjectForm({

            subject_code: "",

            subject_name: "",

            faculty_id: ""

        });


        setEditingSubject(null);

        setShowSubjectForm(false);

    }

    catch (err) {

        console.error(
            "Subject save error:",
            err
        );


        setSubjectError(
            err.message ||
            "Unable to save subject."
        );

    }

    finally {

        setSavingSubject(false);

    }

};


// ======================================
// DELETE SUBJECT
// ======================================

const deleteSubject = async (subjectId) => {

    const confirmed =
        window.confirm(
            "Are you sure you want to delete this subject?"
        );


    if (!confirmed) {

        return;

    }


    try {

        setSubjectMessage("");

        setSubjectError("");


        const response =
            await fetch(

                `http://localhost:5000/api/admin/subjects/${subjectId}`,

                {
                    method: "DELETE"
                }

            );


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Failed to delete subject."
            );

        }


        setSubjects(
            previous =>
                previous.filter(
                    subject =>
                        subject.id !== subjectId
                )
        );


        setSubjectMessage(
            "Subject deleted successfully."
        );

    }

    catch (err) {

        console.error(
            "Delete subject error:",
            err
        );


        setSubjectError(
            err.message ||
            "Unable to delete subject."
        );

    }

};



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
                        Loading Admin Dashboard...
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
    // DASHBOARD
    // ======================================

    return (

        <div className="app-shell">


            {/* SIDEBAR */}

            <aside className="sidebar">

                <div className="brand">

                    Null<span>Sync</span>

                </div>


                <div className="role-pill">

                    ADMIN

                </div>


                <nav>

                    <button
                        className={
                            activeTab === "overview"
                                ? "nav-active"
                                : ""
                        }
                        onClick={() =>
                            setActiveTab("overview")
                        }
                    >

                        Dashboard

                    </button>


                    <button
                        className={
                            activeTab === "students"
                                ? "nav-active"
                                : ""
                        }
                        onClick={() =>
                            setActiveTab("students")
                        }
                    >

                        Students

                    </button>


                    <button
                        className={
                            activeTab === "faculty"
                                ? "nav-active"
                                : ""
                        }
                        onClick={() =>
                            setActiveTab("faculty")
                        }
                    >

                        Faculty

                    </button>


                    <button
                        className={
                            activeTab === "subjects"
                                ? "nav-active"
                                : ""
                        }
                        onClick={() =>
                            setActiveTab("subjects")
                        }
                    >

                        Subjects

                    </button>

		    <button
    			className={
        		    window.location.pathname === "/admin/timetable"
            			? "nav-active"
            			: ""
    			}
    			onClick={() =>
        		    navigate("/admin/timetable")
    			}
		    >
    			Timetable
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
                            Admin Dashboard
                        </h1>

                        <p>
                            Manage and monitor
                            NullSync.
                        </p>

                    </div>


                    <div className="user-mini">

                        {user
                            ? user.name
                            : "Admin"
                        }

                        <small>
                            Administrator
                        </small>

                    </div>

                </header>


                {/* ==================================
                    OVERVIEW
                ================================== */}

                {activeTab === "overview" && (

                    <>

                        <section className="stats-grid">


                            <div className="stat-card">

                                <span>
                                    Total Students
                                </span>

                                <strong>
                                    {stats.students}
                                </strong>

                            </div>


                            <div className="stat-card">

                                <span>
                                    Total Faculty
                                </span>

                                <strong>
                                    {stats.faculty}
                                </strong>

                            </div>


                            <div className="stat-card">

                                <span>
                                    Total Subjects
                                </span>

                                <strong>
                                    {stats.subjects}
                                </strong>

                            </div>


                            <div className="stat-card">

                                <span>
                                    Average Attendance
                                </span>

                                <strong>
                                    {stats.averageAttendance}%
                                </strong>

                            </div>


                        </section>


                        <section className="panel">

                            <div className="panel-head">

                                <div>

                                    <h2>
                                        System Overview
                                    </h2>

                                    <p className="muted">

                                        Current NullSync
                                        database statistics.

                                    </p>

                                </div>

                            </div>


                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(3, 1fr)",
                                    gap: "20px"
                                }}
                            >

                                <div>

                                    <strong>
                                        {stats.attendanceRecords}
                                    </strong>

                                    <p className="muted">
                                        Attendance Records
                                    </p>

                                </div>


                                <div>

                                    <strong>
                                        {students.length}
                                    </strong>

                                    <p className="muted">
                                        Registered Students
                                    </p>

                                </div>


                                <div>

                                    <strong>
                                        {faculty.length}
                                    </strong>

                                    <p className="muted">
                                        Registered Faculty
                                    </p>

                                </div>

                            </div>

                        </section>

                    </>

                )}


                {/* ==================================
                    STUDENTS
                ================================== */}

                {activeTab === "students" && (

                    <section className="panel">

                        <div className="panel-head">

                            <div>

                                <h2>
                                    Students
                                </h2>

                                <p className="muted">
                                    Registered students.
                                </p>

                            </div>

                        </div>


                        <div className="table-wrap">

                            <table>

                                <thead>

                                    <tr>

                                        <th>
                                            Roll No
                                        </th>

                                        <th>
                                            Name
                                        </th>

                                        <th>
                                            Email
                                        </th>

                                        <th>
                                            Division
                                        </th>

                                        <th>
                                            Semester
                                        </th>

                                        <th>
                                            Department
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {students.map(
                                        (student) => (

                                            <tr
                                                key={
                                                    student.id
                                                }
                                            >

                                                <td>
                                                    {
                                                        student.roll_no
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        student.name
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        student.email
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        student.division
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        student.semester
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        student.department
                                                    }
                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                )}


                {/* ==================================
                    FACULTY
                ================================== */}

                {activeTab === "faculty" && (

                    <section className="panel">

                        <div className="panel-head">

                            <div>

                                <h2>
                                    Faculty
                                </h2>

                                <p className="muted">
                                    Registered faculty.
                                </p>

                            </div>

                        </div>


                        <div className="table-wrap">

                            <table>

                                <thead>

                                    <tr>

                                        <th>
                                            Employee ID
                                        </th>

                                        <th>
                                            Name
                                        </th>

                                        <th>
                                            Email
                                        </th>

                                        <th>
                                            Department
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {faculty.map(
                                        (member) => (

                                            <tr
                                                key={
                                                    member.id
                                                }
                                            >

                                                <td>
                                                    {
                                                        member.employee_id
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        member.name
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        member.email
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        member.department
                                                    }
                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                )}

{/* ==================================
    SUBJECTS
================================== */}

{activeTab === "subjects" && (

    <>

        {/* SUBJECT HEADER */}

        <section className="panel">

            <div
                className="panel-head"
                style={{
                    alignItems: "center"
                }}
            >

                <div>

                    <h2>
                        Subject Management
                    </h2>

                    <p className="muted">
                        Add, edit, delete and assign
                        faculty to subjects.
                    </p>

                </div>


                <button
                    type="button"
                    className="primary"
                    onClick={() => {

                        setEditingSubject(null);

                        setSubjectForm({

                            subject_code: "",

                            subject_name: "",

                            faculty_id: ""

                        });

                        setSubjectMessage("");

                        setSubjectError("");

                        setShowSubjectForm(true);

                    }}
                >
                    + Add Subject
                </button>

            </div>


            {/* SUCCESS MESSAGE */}

            {subjectMessage && (

                <div
                    style={{
                        marginTop: "15px",
                        padding: "10px 14px",
                        borderRadius: "8px",
                        background: "#dcfce7",
                        color: "#166534",
                        fontWeight: "600"
                    }}
                >
                    {subjectMessage}
                </div>

            )}


            {/* ERROR MESSAGE */}

            {subjectError && (

                <div
                    style={{
                        marginTop: "15px",
                        padding: "10px 14px",
                        borderRadius: "8px",
                        background: "#fee2e2",
                        color: "#991b1b",
                        fontWeight: "600"
                    }}
                >
                    {subjectError}
                </div>

            )}


            {/* ==================================
                ADD / EDIT FORM
            ================================== */}

            {showSubjectForm && (

                <div
                    style={{
                        marginTop: "20px",
                        padding: "20px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "10px"
                    }}
                >

                    <h3>
                        {editingSubject
                            ? "Edit Subject"
                            : "Add New Subject"}
                    </h3>


                    <form
                        onSubmit={saveSubject}
                        style={{
                            display: "grid",
                            gap: "15px",
                            marginTop: "15px"
                        }}
                    >

                        {/* SUBJECT CODE */}

                        <div>

                            <label>
                                Subject Code
                            </label>

                            <input
                                type="text"
                                name="subject_code"
                                value={
                                    subjectForm.subject_code
                                }
                                onChange={
                                    handleSubjectChange
                                }
                                placeholder="e.g. CSD201"
                                required
                            />

                        </div>


                        {/* SUBJECT NAME */}

                        <div>

                            <label>
                                Subject Name
                            </label>

                            <input
                                type="text"
                                name="subject_name"
                                value={
                                    subjectForm.subject_name
                                }
                                onChange={
                                    handleSubjectChange
                                }
                                placeholder="e.g. Data Structures"
                                required
                            />

                        </div>


                        {/* FACULTY */}

                        <div>

                            <label>
                                Assign Faculty
                            </label>

                            <select
                                name="faculty_id"
                                value={
                                    subjectForm.faculty_id
                                }
                                onChange={
                                    handleSubjectChange
                                }
                            >

                                <option value="">
                                    Not Assigned
                                </option>


                                {faculty.map(
                                    (member) => (

                                        <option
                                            key={
                                                member.id
                                            }
                                            value={
                                                member.id
                                            }
                                        >

                                            {member.name}

                                            {member.employee_id
                                                ? ` (${member.employee_id})`
                                                : ""}

                                        </option>

                                    )
                                )}

                            </select>

                        </div>


                        {/* FORM BUTTONS */}

                        <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                marginTop: "5px"
                            }}
                        >

                            <button
                                type="submit"
                                className="primary"
                                disabled={
                                    savingSubject
                                }
                            >

                                {savingSubject

                                    ? "Saving..."

                                    : editingSubject
                                        ? "Update Subject"
                                        : "Add Subject"}

                            </button>


                            <button
                                type="button"
                                className="secondary"
                                onClick={
                                    resetSubjectForm
                                }
                                disabled={
                                    savingSubject
                                }
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </div>

            )}

        </section>


        {/* ==================================
            SUBJECT TABLE
        ================================== */}

        <section className="panel">

            <div className="panel-head">

                <div>

                    <h2>
                        All Subjects
                    </h2>

                    <p className="muted">
                        Manage subjects and their
                        assigned faculty.
                    </p>

                </div>

            </div>


            <div className="table-wrap">

                <table>

                    <thead>

                        <tr>

                            <th>
                                Code
                            </th>

                            <th>
                                Subject
                            </th>

                            <th>
                                Faculty
                            </th>

                            <th>
                                Actions
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {subjects.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="4"
                                    style={{
                                        textAlign:
                                            "center"
                                    }}
                                >
                                    No subjects found.
                                </td>

                            </tr>

                        ) : (

                            subjects.map(
                                (subject) => (

                                    <tr
                                        key={
                                            subject.id
                                        }
                                    >

                                        <td>

                                            <strong>
                                                {
                                                    subject.subject_code
                                                }
                                            </strong>

                                        </td>


                                        <td>
                                            {
                                                subject.subject_name
                                            }
                                        </td>


                                        <td>

                                            {subject.faculty_name
                                                ? subject.faculty_name
                                                : (

                                                    <span
                                                        className="muted"
                                                    >
                                                        Not Assigned
                                                    </span>

                                                )}

                                        </td>


                                        <td>

                                            <div
                                                style={{
                                                    display:
                                                        "flex",
                                                    gap:
                                                        "8px",
                                                    flexWrap:
                                                        "wrap"
                                                }}
                                            >

                                                <button
                                                    type="button"
                                                    className="secondary"
                                                    onClick={() =>
                                                        startEditSubject(
                                                            subject
                                                        )
                                                    }
                                                >
                                                    Edit
                                                </button>


                                                <button
                                                    type="button"
                                                    className="danger"
                                                    onClick={() =>
                                                        deleteSubject(
                                                            subject.id
                                                        )
                                                    }
                                                >
                                                    Delete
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

        </section>

    </>

)}


            </main>

        </div>

    );

}



export default AdminDashboard;