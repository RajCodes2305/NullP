import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");


    // ======================================
    // LOGIN
    // ======================================

    const performLogin = async (loginEmail, loginPassword) => {

        setError("");
        setLoading(true);


        try {

            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: loginEmail,
                        password: loginPassword
                    })
                }
            );


            const data = await response.json();


            // Login failed

            if (!response.ok) {

                setError(
                    data.message || "Invalid email or password."
                );

                setLoading(false);

                return;
            }


            // ==================================
            // SAVE USER INFORMATION
            // ==================================

            localStorage.setItem(
                "nullsync_user",
                JSON.stringify(data.user)
            );


            // ==================================
            // REDIRECT BASED ON ROLE
            // ==================================

            if (data.user.role === "admin") {

                navigate("/admin");

            }

            else if (data.user.role === "faculty") {

                navigate("/faculty");

            }

            else if (data.user.role === "student") {

                navigate("/student");

            }

            else {

                setError("Unknown user role.");

            }


        }

        catch (error) {

            console.error("Login error:", error);

            setError(
                "Cannot connect to the server. Make sure the backend is running."
            );

        }


        setLoading(false);


    };


    const handleLogin = (e) => {

        e.preventDefault();
        performLogin(email, password);

    };


    return (

        <div className="login-page">


            {/* =====================================
                LOGIN CARD
            ===================================== */}

            <div className="login-card">


                {/* LOGO */}

                <div className="login-logo">

                    Null<span>Sync</span>

                </div>


                <h1>
                    Welcome Back
                </h1>


                <p className="login-subtitle">
                    Sign in to your NullSync account
                </p>


                {/* ERROR MESSAGE */}

                {error && (

                    <div className="error-message">

                        {error}

                    </div>

                )}


                {/* LOGIN FORM */}

                <form onSubmit={handleLogin}>


                    {/* EMAIL */}

                    <div className="form-group">

                        <label>
                            Email
                        </label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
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
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            required
                        />

                    </div>


                    {/* LOGIN BUTTON */}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >

                        {loading
                            ? "Signing in..."
                            : "Sign In"
                        }

                    </button>
<p style={{ marginTop: "20px" }}>

    Don't have an account?

    <button
        type="button"
        onClick={() => navigate("/signup")}
        style={{
            marginLeft: "5px",
            border: "none",
            background: "none",
            cursor: "pointer"
        }}
    >

        Create Account

    </button>

</p>

                </form>


                {/* DEMO ACCOUNT INFORMATION */}

                <div className="login-demo">

                    <p>
                        <strong>SIH Prototype Accounts</strong>
                    </p>

                    <p>
                        Admin: admin@nullsync.com
                    </p>

                    <p>
                        Faculty: teacher@nullsync.com
                    </p>

                    <p>
                        Student: student@nullsync.com
                    </p>

                    <p>
                        Password: password123
                    </p>

                </div>


                {/* QUICK LOGIN BUTTONS */}

                <div style={{
                    marginTop: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px"
                }}>

                    <button
                        type="button"
                        className="login-button"
                        onClick={() => performLogin("admin@nullsync.com", "password123")}
                        disabled={loading}
                        style={{
                            background: "#6c5ce7",
                            fontSize: "14px"
                        }}
                    >

                        ⚡ Quick Login as Admin

                    </button>

                    <button
                        type="button"
                        className="login-button"
                        onClick={() => performLogin("teacher@nullsync.com", "password123")}
                        disabled={loading}
                        style={{
                            background: "#00b894",
                            fontSize: "14px"
                        }}
                    >

                        ⚡ Quick Login as Teacher

                    </button>

                    <button
                        type="button"
                        className="login-button"
                        onClick={() => performLogin("student@nullsync.com", "password123")}
                        disabled={loading}
                        style={{
                            background: "#0984e3",
                            fontSize: "14px"
                        }}
                    >

                        ⚡ Quick Login as Student

                    </button>

                </div>


            </div>

        </div>

    );

}


export default Login;