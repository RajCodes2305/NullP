import React, { useEffect, useState } from "react";

function AdminTimetable() {

    const [subjects, setSubjects] = useState([]);
    const [timetable, setTimetable] = useState([]);

    const [form, setForm] = useState({
        subject_id: "",
        division: "",
        day_of_week: "Monday",
        start_time: "",
        end_time: "",
        room: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    // ==========================================
    // LOAD SUBJECTS
    // ==========================================

    const loadSubjects = async () => {

        try {

            const response = await fetch(
                "http://localhost:5000/api/admin/subjects"
            );

            const data = await response.json();

            if (data.success) {
                setSubjects(data.subjects);
            }

        } catch (error) {

            console.error(
                "Subject loading error:",
                error
            );

        }

    };


    // ==========================================
    // LOAD TIMETABLE
    // ==========================================

    const loadTimetable = async () => {

        try {

            const response = await fetch(
                "http://localhost:5000/api/timetable"
            );

            const data = await response.json();

            if (data.success) {
                setTimetable(data.timetable);
            }

        } catch (error) {

            console.error(
                "Timetable loading error:",
                error
            );

        }

    };


    // ==========================================
    // INITIAL LOAD
    // ==========================================

    useEffect(() => {

        loadSubjects();
        loadTimetable();

    }, []);


    // ==========================================
    // HANDLE FORM CHANGE
    // ==========================================

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

        setMessage("");
        setError("");

    };


    // ==========================================
    // ADD TIMETABLE
    // ==========================================

    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

        try {

            const response = await fetch(
                "http://localhost:5000/api/timetable",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!data.success) {

                setError(data.message);
                return;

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

            loadTimetable();

        } catch (error) {

            console.error(error);

            setError(
                "Unable to connect to the server."
            );

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // DELETE TIMETABLE
    // ==========================================

    const deleteTimetable = async (id) => {

        if (
            !window.confirm(
                "Delete this timetable entry?"
            )
        ) {
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:5000/api/timetable/${id}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json();

            if (data.success) {
                loadTimetable();
            }

        } catch (error) {

            console.error(error);

        }

    };


    // ==========================================
    // DAYS
    // ==========================================

    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];


    // ==========================================
    // TIME SLOTS
    // ==========================================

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
    // PAGE
    // ==========================================

    return (

        <div className="admin-timetable-page">

            <div className="admin-timetable-container">


                {/* ==================================
                    HEADER
                ================================== */}

                <div className="timetable-header">
		
		<button
    className="back-dashboard-button"
    onClick={() => window.location.href = "/admin"}
>
    ← Dashboard
</button>
                    <div>

                        <h1>
                            Timetable Management
                        </h1>

                        <p>
                            Create and manage the college timetable
                        </p>

                    </div>

                </div>


                {/* ==================================
                    ADD TIMETABLE
                ================================== */}

                <div className="timetable-card">

                    <h2>
                        Add Timetable Entry
                    </h2>

                    <p className="card-description">
                        Schedule a subject for a division.
                    </p>


                    <form
                        onSubmit={handleSubmit}
                        className="timetable-form"
                    >


                        {/* SUBJECT */}

                        <div className="timetable-form-group">

                            <label>
                                Subject
                            </label>

                            <select
                                name="subject_id"
                                value={form.subject_id}
                                onChange={handleChange}
                                required
                            >

                                <option value="">
                                    Select subject
                                </option>

                                {subjects.map((subject) => (

                                    <option
                                        key={subject.id}
                                        value={subject.id}
                                    >

                                        {subject.subject_code}
                                        {" - "}
                                        {subject.subject_name}

                                    </option>

                                ))}

                            </select>

                        </div>


                        {/* DIVISION */}

                        <div className="timetable-form-group">

                            <label>
                                Division
                            </label>

                            <input
                                type="text"
                                name="division"
                                placeholder="e.g. A"
                                value={form.division}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        {/* DAY */}

                        <div className="timetable-form-group">

                            <label>
                                Day
                            </label>

                            <select
                                name="day_of_week"
                                value={form.day_of_week}
                                onChange={handleChange}
                                required
                            >

                                {days.map((day) => (

                                    <option
                                        key={day}
                                        value={day}
                                    >
                                        {day}
                                    </option>

                                ))}

                            </select>

                        </div>


                        {/* START TIME */}

                        <div className="timetable-form-group">

                            <label>
                                Start Time
                            </label>

                            <input
                                type="time"
                                name="start_time"
                                value={form.start_time}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        {/* END TIME */}

                        <div className="timetable-form-group">

                            <label>
                                End Time
                            </label>

                            <input
                                type="time"
                                name="end_time"
                                value={form.end_time}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        {/* ROOM */}

                        <div className="timetable-form-group">

                            <label>
                                Room / Lab
                            </label>

                            <input
                                type="text"
                                name="room"
                                placeholder="e.g. Room 301"
                                value={form.room}
                                onChange={handleChange}
                            />

                        </div>


                        {/* MESSAGES */}

                        {error && (

                            <div className="timetable-error">
                                {error}
                            </div>

                        )}

                        {message && (

                            <div className="timetable-success">
                                {message}
                            </div>

                        )}


                        {/* SUBMIT */}

                        <button
                            type="submit"
                            className="timetable-add-button"
                            disabled={loading}
                        >

                            {loading
                                ? "Adding..."
                                : "+ Add Timetable Entry"
                            }

                        </button>

                    </form>

                </div>


                {/* ==================================
                    WEEKLY TIMETABLE
                ================================== */}

                <div className="timetable-card">

                    <div className="timetable-list-header">

                        <div>

                            <h2>
                                Weekly Timetable
                            </h2>

                            <p className="card-description">
                                Complete schedule for all divisions
                            </p>

                        </div>

                        <span className="timetable-count">

                            {timetable.length} classes

                        </span>

                    </div>


                    {timetable.length === 0 ? (

                        <div className="empty-timetable">

                            <div className="empty-icon">
                                📅
                            </div>

                            <h3>
                                No timetable entries
                            </h3>

                            <p>
                                Add your first class above.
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

                                    <React.Fragment key={time}>


                                        {/* TIME */}

                                        <div className="grid-time">

                                            {time}

                                        </div>


                                        {/* DAY CELLS */}

                                        {days.map((day) => {

                                            const classItem =
                                                getClass(day, time);


                                            return (

                                                <div
                                                    key={`${day}-${time}`}
                                                    className="grid-cell"
                                                >

                                                    {classItem && (

                                                        <div className="class-block">


                                                            <div className="class-code">

                                                                {classItem.subject_code}

                                                            </div>


                                                            <div className="class-name">

                                                                {classItem.subject_name}

                                                            </div>


                                                            <div className="class-faculty">

                                                                {classItem.faculty_name ||
                                                                    "Faculty not assigned"}

                                                            </div>


                                                            <div className="class-details">

                                                                <span>
                                                                    Div {classItem.division}
                                                                </span>

                                                                <span>
                                                                    {classItem.room ||
                                                                        "Room TBD"}
                                                                </span>

                                                            </div>


                                                            <button
                                                                className="class-delete"
                                                                onClick={() =>
                                                                    deleteTimetable(
                                                                        classItem.id
                                                                    )
                                                                }
                                                            >

                                                                Delete

                                                            </button>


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

                </div>


            </div>

        </div>

    );

}


export default AdminTimetable;