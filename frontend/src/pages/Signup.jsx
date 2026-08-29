import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Signup() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "student",
        roll_no: "",
        employee_id: "",
        division: "",
        semester: "",
        department: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

        setError("");
        setMessage("");
    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

        try {

            const response = await fetch(
                "http://localhost:5000/api/auth/register",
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
                "Account created successfully! Redirecting to login..."
            );

            setTimeout(() => {
                navigate("/login");
            }, 1500);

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


    return (

        <div className="signup-page">

            {/* Background decoration */}

            <div className="signup-glow signup-glow-one"></div>

            <div className="signup-glow signup-glow-two"></div>


            {/* Signup Card */}

            <div className="signup-card">

                {/* Logo */}

                <div className="signup-logo">

                    Null<span>Sync</span>

                </div>


                <div className="signup-heading">

                    <h1>
                        Create your account
                    </h1>

                    <p>
                        Get started with NullSync
                    </p>

                </div>


                <form
                    onSubmit={handleSubmit}
                    className="signup-form"
                >


                    {/* NAME */}

                    <div className="form-group">

                        <label>
                            Full Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your full name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />

                    </div>


                    {/* EMAIL */}

                    <div className="form-group">

                        <label>
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />

                    </div>


                    {/* PASSWORD */}

                    <div className="form-group">

                        <label>
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Create a password"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />

                    </div>


                    {/* ROLE */}

                    <div className="form-group">

                        <label>
                            I am a
                        </label>

                        <div className="role-options">

                            <button
                                type="button"
                                className={
                                    form.role === "student"
                                        ? "role-option active"
                                        : "role-option"
                                }
                                onClick={() =>
                                    setForm({
                                        ...form,
                                        role: "student"
                                    })
                                }
                            >

                                <span className="role-icon">
                                    🎓
                                </span>

                                <span>
                                    Student
                                </span>

                            </button>


                            <button
                                type="button"
                                className={
                                    form.role === "faculty"
                                        ? "role-option active"
                                        : "role-option"
                                }
                                onClick={() =>
                                    setForm({
                                        ...form,
                                        role: "faculty"
                                    })
                                }
                            >

                                <span className="role-icon">
                                    👨‍🏫
                                </span>

                                <span>
                                    Faculty
                                </span>

                            </button>

                        </div>

                    </div>


                    {/* STUDENT DETAILS */}

                    {form.role === "student" && (

                        <div className="additional-details">

                            <div className="section-label">

                                Student Details

                            </div>


                            <div className="form-row">

                                <div className="form-group">

                                    <label>
                                        Roll Number
                                    </label>

                                    <input
                                        type="text"
                                        name="roll_no"
                                        placeholder="e.g. 23CSE001"
                                        value={form.roll_no}
                                        onChange={handleChange}
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Division
                                    </label>

                                    <input
                                        type="text"
                                        name="division"
                                        placeholder="e.g. A"
                                        value={form.division}
                                        onChange={handleChange}
                                    />

                                </div>

                            </div>


                            <div className="form-row">

                                <div className="form-group">

                                    <label>
                                        Semester
                                    </label>

                                    <select
                                        name="semester"
                                        value={form.semester}
                                        onChange={handleChange}
                                    >

                                        <option value="">
                                            Select semester
                                        </option>

                                        <option value="1">
                                            Semester 1
                                        </option>

                                        <option value="2">
                                            Semester 2
                                        </option>

                                        <option value="3">
                                            Semester 3
                                        </option>

                                        <option value="4">
                                            Semester 4
                                        </option>

                                        <option value="5">
                                            Semester 5
                                        </option>

                                        <option value="6">
                                            Semester 6
                                        </option>

                                        <option value="7">
                                            Semester 7
                                        </option>

                                        <option value="8">
                                            Semester 8
                                        </option>

                                    </select>

                                </div>


                                <div className="form-group">

                                    <label>
                                        Department
                                    </label>

                                    <input
                                        type="text"
                                        name="department"
                                        placeholder="e.g. Computer Science"
                                        value={form.department}
                                        onChange={handleChange}
                                    />

                                </div>

                            </div>

                        </div>

                    )}


                    {/* FACULTY DETAILS */}

                    {form.role === "faculty" && (

                        <div className="additional-details">

                            <div className="section-label">

                                Faculty Details

                            </div>


                            <div className="form-row">

                                <div className="form-group">

                                    <label>
                                        Employee ID
                                    </label>

                                    <input
                                        type="text"
                                        name="employee_id"
                                        placeholder="e.g. FAC001"
                                        value={form.employee_id}
                                        onChange={handleChange}
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Department
                                    </label>

                                    <input
                                        type="text"
                                        name="department"
                                        placeholder="e.g. Computer Science"
                                        value={form.department}
                                        onChange={handleChange}
                                    />

                                </div>

                            </div>

                        </div>

                    )}


                    {/* ERROR */}

                    {error && (

                        <div className="signup-error">

                            {error}

                        </div>

                    )}


                    {/* SUCCESS */}

                    {message && (

                        <div className="signup-success">

                            {message}

                        </div>

                    )}


                    {/* SUBMIT */}

                    <button
                        type="submit"
                        className="signup-button"
                        disabled={loading}
                    >

                        {loading
                            ? "Creating Account..."
                            : "Create Account"
                        }

                    </button>

                </form>


                {/* LOGIN */}

                <div className="signup-footer">

                    <span>
                        Already have an account?
                    </span>

                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                    >

                        Sign in

                    </button>

                </div>

            </div>

        </div>

    );
}

export default Signup;