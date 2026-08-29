import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";


// Pages
import HomePage from "./pages/HomePage.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminTimetable from "./pages/admin/AdminTimetable.jsx";
import FacultyDashboard from "./pages/faculty/FacultyDashboard.jsx";
import FacultyTimetable from "./pages/faculty/FacultyTimetable.jsx";

import StudentDashboard from "./pages/student/StudentDashboard.jsx";
import StudentTimetable from "./pages/StudentTimetable.jsx";
import StudentToday from "./pages/StudentToday.jsx";
import StudentAttendanceStats from "./pages/student/StudentAttendanceStats.jsx";
import NoticeBoard from "./pages/NoticeBoard.jsx";


// ==========================================
// GET LOGGED-IN USER
// ==========================================

function getUser() {

    try {

        return JSON.parse(
            localStorage.getItem("nullsync_user")
        );

    }

    catch {

        return null;

    }

}


// ==========================================
// PROTECTED ROUTE
// ==========================================

function ProtectedRoute({ role, children }) {

    const user = getUser();


    // User not logged in

    if (!user) {

        return (
            <Navigate
                to="/login"
                replace
            />
        );

    }


    // Wrong role

    if (
        role &&
        user.role !== role
    ) {

        return (
            <Navigate
                to={`/${user.role}`}
                replace
            />
        );

    }


    return children;

}


// ==========================================
// APP
// ==========================================

function App() {

    return (

        <Routes>


            {/* =========================
                LOGIN
            ========================== */}

            <Route
                path="/login"
                element={<Login />}
            />


            {/* =========================
                SIGNUP
            ========================== */}

            <Route
                path="/signup"
                element={<Signup />}
            />


            {/* =========================
                ADMIN
            ========================== */}

            <Route
                path="/admin"
                element={

                    <ProtectedRoute role="admin">

                        <AdminDashboard />

                    </ProtectedRoute>

                }
            />


            <Route
                path="/admin/timetable"
                element={

                    <ProtectedRoute role="admin">

                        <AdminTimetable />

                    </ProtectedRoute>

                }
            />


            {/* =========================
                FACULTY
            ========================== */}

            <Route
                path="/faculty"
                element={

                    <ProtectedRoute role="faculty">

                        <FacultyDashboard />

                    </ProtectedRoute>

                }
            />


            <Route
                path="/faculty/timetable"
                element={

                    <ProtectedRoute role="faculty">

                        <FacultyTimetable />

                    </ProtectedRoute>

                }
            />


            {/* =========================
                STUDENT DASHBOARD
            ========================== */}

            <Route
                path="/student"
                element={

                    <ProtectedRoute role="student">

                        <StudentDashboard />

                    </ProtectedRoute>

                }
            />


            {/* =========================
                STUDENT TIMETABLE
            ========================== */}

            <Route
                path="/student/timetable"
                element={

                    <ProtectedRoute role="student">

                        <StudentTimetable />

                    </ProtectedRoute>

                }
            />


            {/* =========================
                STUDENT TODAY
            ========================== */}

            <Route
                path="/student/today"
                element={

                    <ProtectedRoute role="student">

                        <StudentToday />

                    </ProtectedRoute>

                }
            />


            {/* =========================
                STUDENT ATTENDANCE STATS
            ========================== */}

            <Route
                path="/student/stats"
                element={

                    <ProtectedRoute role="student">

                        <StudentAttendanceStats />

                    </ProtectedRoute>

                }
            />


            {/* =========================
                NOTICE BOARD (all roles)
            ========================== */}

            <Route
                path="/notices"
                element={

                    <ProtectedRoute>

                        <NoticeBoard />

                    </ProtectedRoute>

                }
            />


            {/* =========================
                HOME PAGE
            ========================== */}

            <Route
                path="/"
                element={<HomePage />}
            />


            {/* =========================
                UNKNOWN PAGE
            ========================== */}

            <Route
                path="*"
                element={
                    <Navigate
                        to="/"
                        replace
                    />
                }
            />


        </Routes>

    );

}


export default App;