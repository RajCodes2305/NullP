import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminTimetable() {

    const navigate = useNavigate();

    const [timetable, setTimetable] = useState([]);

    const [subjects, setSubjects] = useState([]);

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");


    // ======================================
    // FORM
    // ======================================

    const [form, setForm] = useState({

        subject_id: "",
        division: "",
        day_of_week: "Monday",
        start_time: "",
        end_time: "",
        room: ""

    });


    // ======================================
    // LOAD DATA
    // ======================================

    const loadData = async () => {

        try {

            setLoading(true);

            setError("");


            const [
                timetableResponse,
                subjectsResponse
            ] = await Promise.all([

                fetch(
                    "http://localhost:5000/api/timetable"
                ),

                fetch(
                    "http://localhost:5000/api/admin/subjects"
                )

            ]);


            const timetableData =
                await timetableResponse.json();

            const subjectsData =
                await subjectsResponse.json();


            if (!timetableData.success) {

                throw new Error(
                    timetableData.message ||
                    "Failed to load timetable."
                );

            }


            if (!subjectsData.success) {

                throw new Error(
                    subjectsData.message ||
                    "Failed to load subjects."
                );

            }


            setTimetable(
                timetableData.timetable
            );

            setSubjects(
                subjectsData.subjects
            );

        }

        catch (err) {

            console.error(err);

            setError(
                err.message ||
                "Unable to load timetable."
            );

        }

        finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        loadData();

    }, []);


    // ======================================
    // FORM CHANGE
    // ======================================

    const handleChange = (event) => {

        const {
            name,
            value
        } = event.target;


        setForm((previous) => ({

            ...previous,

            [name]: value

        }));

    };


    // ======================================
    // ADD TIMETABLE ENTRY
    // ======================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");

        setMessage("");


        if (
            !form.subject_id ||
            !form.division ||
            !form.day_of_week ||
            !form.start_time ||
            !form.end_time
        ) {

            setError(
                "Please fill all required fields."
            );

            return;

        }


        try {

            setSaving(true);


            const response = await fetch(
                "http://localhost:5000/api/timetable",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        subject_id:
                            Number(form.subject_id),

                        division:
                            form.division,

                        day_of_week:
                            form.day_of_week,

                        start_time:
                            form.start_time,

                        end_time:
                            form.end_time,

                        room:
                            form.room

                    })

                }
            );


            const data =
                await response.json();


            if (!data.success) {

                throw new Error(
                    data.message ||
                    "Failed to add timetable entry."
                );

            }


            setMessage(
                "Timetable entry added successfully."
            );


            setForm({

                subject_id: "",
                division: "",
                day_of_week: "Monday",
                start_time: "",
                end_time: "",
                room: ""

            });


            await loadData();

        }

        catch (err) {

            console.error(err);

            setError(
                err.message ||
                "Failed to add timetable entry."
            );

        }

        finally {

            setSaving(false);

        }

    };


    // ======================================
    // DELETE ENTRY
    // ======================================

    const handleDelete = async (id) => {

        setError("");

        setMessage("");


        const confirmed =
            window.confirm(
                "Delete this timetable entry?"
            );


        if (!confirmed) {
            return;
        }


        try {

            const response = await fetch(
                `http://localhost:5000/api/timetable/${id}`,
                {
                    method: "DELETE"
                }
            );


            const data =
                await response.json();


            if (!data.success) {

                throw new Error(
                    data.message ||
                    "Failed to delete timetable entry."
                );

            }


            setMessage(
                "Timetable entry deleted successfully."
            );


            await loadData();

        }

        catch (err) {

            console.error(err);

            setError(
                err.message ||
                "Failed to delete timetable entry."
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
                        Loading Timetable...
                    </h2>

                </main>

            </div>

        );

    }


    // ======================================
    // DASHBOARD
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

                    ADMIN

                </div>


                <nav>

                    <button
                        onClick={() =>
                            navigate("/admin")
                        }
                    >
                        Dashboard
                    </button>


                    <button
                        onClick={() =>
                            navigate("/admin")
                        }
                    >
                        Students
                    </button>


                    <button
                        onClick={() =>
                            navigate("/admin")
                        }
                    >
                        Faculty
                    </button>


                    <button
                        onClick={() =>
                            navigate("/admin")
                        }
                    >
                        Subjects
                    </button>


                    <button
                        className="nav-active"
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


            {/* ==================================
                MAIN
            ================================== */}

            <main className="main">


                {/* HEADER */}

                <header className="page-header">

                    <div>

                        <h1>
                            Timetable Management
                        </h1>

                        <p>
                            Create and manage class
                            schedules.
                        </p>

                    </div>

                </header>


                {/* ==================================
                    MESSAGES
                ================================== */}

                {error && (

                    <div
                        className="error-message"
                        style={{
                            marginBottom: "20px"
                        }}
                    >
                        {error}
                    </div>

                )}


                {message && (

                    <div
                        style={{
                            marginBottom: "20px",
                            padding: "12px 16px",
                            borderRadius: "8px",
                            background: "#dcfce7",
                            color: "#166534",
                            fontWeight: "600"
                        }}
                    >
                        {message}
                    </div>

                )}


                {/* ==================================
                    ADD CLASS
                ================================== */}

                <section className="panel">

                    <div className="panel-head">

                        <div>

                            <h2>
                                Add Timetable Class
                            </h2>

                            <p className="muted">
                                Add a class to the
                                timetable.
                            </p>

                        </div>

                    </div>


                    <form
                        onSubmit={handleSubmit}
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(2, 1fr)",
                            gap: "16px"
                        }}
                    >


                        {/* SUBJECT */}

                        <div>

                            <label>
                                Subject *
                            </label>

                            <select
                                name="subject_id"
                                value={
                                    form.subject_id
                                }
                                onChange={
                                    handleChange
                                }
                                required
                                style={{
                                    width: "100%",
                                    marginTop: "6px",
                                    padding: "10px"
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


                        {/* DIVISION */}

                        <div>

                            <label>
                                Division *
                            </label>

                            <input
                                type="text"
                                name="division"
                                value={
                                    form.division
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Example: A"
                                required
                                style={{
                                    width: "100%",
                                    marginTop: "6px",
                                    padding: "10px"
                                }}
                            />

                        </div>


                        {/* DAY */}

                        <div>

                            <label>
                                Day *
                            </label>

                            <select
                                name="day_of_week"
                                value={
                                    form.day_of_week
                                }
                                onChange={
                                    handleChange
                                }
                                required
                                style={{
                                    width: "100%",
                                    marginTop: "6px",
                                    padding: "10px"
                                }}
                            >

                                <option>
                                    Monday
                                </option>

                                <option>
                                    Tuesday
                                </option>

                                <option>
                                    Wednesday
                                </option>

                                <option>
                                    Thursday
                                </option>

                                <option>
                                    Friday
                                </option>

                                <option>
                                    Saturday
                                </option>

                            </select>

                        </div>


                        {/* ROOM */}

                        <div>

                            <label>
                                Room
                            </label>

                            <input
                                type="text"
                                name="room"
                                value={
                                    form.room
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Example: Room 301"
                                style={{
                                    width: "100%",
                                    marginTop: "6px",
                                    padding: "10px"
                                }}
                            />

                        </div>


                        {/* START TIME */}

                        <div>

                            <label>
                                Start Time *
                            </label>

                            <input
                                type="time"
                                name="start_time"
                                value={
                                    form.start_time
                                }
                                onChange={
                                    handleChange
                                }
                                required
                                style={{
                                    width: "100%",
                                    marginTop: "6px",
                                    padding: "10px"
                                }}
                            />

                        </div>


                        {/* END TIME */}

                        <div>

                            <label>
                                End Time *
                            </label>

                            <input
                                type="time"
                                name="end_time"
                                value={
                                    form.end_time
                                }
                                onChange={
                                    handleChange
                                }
                                required
                                style={{
                                    width: "100%",
                                    marginTop: "6px",
                                    padding: "10px"
                                }}
                            />

                        </div>


                        {/* SUBMIT */}

                        <div
                            style={{
                                gridColumn:
                                    "1 / -1"
                            }}
                        >

                            <button
                                type="submit"
                                className="primary"
                                disabled={saving}
                            >

                                {saving
                                    ? "Adding..."
                                    : "Add Class"
                                }

                            </button>

                        </div>

                    </form>

                </section>


                {/* ==================================
                    TIMETABLE
                ================================== */}

                <section className="panel">

                    <div className="panel-head">

                        <div>

                            <h2>
                                Current Timetable
                            </h2>

                            <p className="muted">
                                All scheduled classes.
                            </p>

                        </div>

                    </div>


                    <div className="table-wrap">

                        <table>

                            <thead>

                                <tr>

                                    <th>
                                        Day
                                    </th>

                                    <th>
                                        Time
                                    </th>

                                    <th>
                                        Subject
                                    </th>

                                    <th>
                                        Faculty
                                    </th>

                                    <th>
                                        Division
                                    </th>

                                    <th>
                                        Room
                                    </th>

                                    <th>
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {timetable.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="7"
                                            style={{
                                                textAlign:
                                                    "center"
                                            }}
                                        >

                                            No timetable
                                            entries found.

                                        </td>

                                    </tr>

                                ) : (

                                    timetable.map(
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
                                                        item.start_time?.substring(
                                                            0,
                                                            5
                                                        )
                                                    }

                                                    {" - "}

                                                    {
                                                        item.end_time?.substring(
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
                                                        item.faculty_name ||
                                                        "Not Assigned"
                                                    }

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


                                                <td>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(
                                                                item.id
                                                            )
                                                        }
                                                        style={{
                                                            padding:
                                                                "7px 12px",
                                                            borderRadius:
                                                                "6px",
                                                            border:
                                                                "none",
                                                            cursor:
                                                                "pointer",
                                                            background:
                                                                "#fee2e2",
                                                            color:
                                                                "#b91c1c",
                                                            fontWeight:
                                                                "600"
                                                        }}
                                                    >

                                                        Delete

                                                    </button>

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


export default AdminTimetable;