const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

const authRoutes = require("./routes/auth");
const attendanceRoutes = require("./routes/attendance");
const adminRoutes = require("./routes/admin");
const timetableRoutes = require("./routes/timetable");
const noticeRoutes = require("./routes/notices");
const reportRoutes = require("./routes/reports");

const app = express();


// ======================================
// MIDDLEWARE
// ======================================

app.use(cors());

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/reports", reportRoutes);


// ======================================
// TEST BACKEND ROUTE
// ======================================

app.get("/", (req, res) => {

    res.json({
        message: "NullSync Backend is running!",
        status: "success"
    });

});


// ======================================
// TEST DATABASE CONNECTION
// ======================================

app.get("/api/test-db", async (req, res) => {

    try {

        const [rows] = await db.query(
            "SELECT * FROM users"
        );

        res.json({
            success: true,
            message: "MySQL connected successfully!",
            users: rows
        });

    } catch (error) {

        console.error("Database error:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });

    }

});


// ======================================
// START SERVER
// ======================================

const PORT = 5000;

app.listen(PORT, () => {

    console.log(
        `NullSync server running on http://localhost:${PORT}`
    );

});