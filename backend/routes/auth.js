const express = require("express");
const router = express.Router();

const db = require("../config/db");


// ======================================
// LOGIN
// ======================================

router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;


        // Check if email and password were provided

        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });

        }


        // Find user

        const [users] = await db.query(
            "SELECT id, name, email, password, role FROM users WHERE email = ?",
            [email]
        );


        // User doesn't exist

        if (users.length === 0) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }


        const user = users[0];


        // Check password

        if (password !== user.password) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }


        // Login successful

        res.json({

            success: true,

            message: "Login successful.",

            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });


    } catch (error) {

        console.error("Login error:", error);

        res.status(500).json({

            success: false,

            message: "Server error."

        });

    }

});

// ======================================
// GET LOGGED-IN USER PROFILE
// ======================================

router.get("/profile/:userId", async (req, res) => {

    try {

        const userId = req.params.userId;


        // Get basic user information

        const [users] = await db.query(
            `
            SELECT id, name, email, role
            FROM users
            WHERE id = ?
            `,
            [userId]
        );


        if (users.length === 0) {

            return res.status(404).json({

                success: false,

                message: "User not found."

            });

        }


        const user = users[0];


        // ==================================
        // STUDENT PROFILE
        // ==================================

        if (user.role === "student") {

            const [students] = await db.query(
                `
                SELECT
                    id,
                    roll_no,
                    division,
                    semester,
                    department
                FROM students
                WHERE user_id = ?
                `,
                [userId]
            );


            if (students.length === 0) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Student profile not found."

                });

            }


            return res.json({

                success: true,

                user: user,

                profile: students[0]

            });

        }


        // ==================================
        // FACULTY PROFILE
        // ==================================

        if (user.role === "faculty") {

            const [faculty] = await db.query(
                `
                SELECT
                    id,
                    employee_id,
                    department
                FROM faculty
                WHERE user_id = ?
                `,
                [userId]
            );


            if (faculty.length === 0) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Faculty profile not found."

                });

            }


            return res.json({

                success: true,

                user: user,

                profile: faculty[0]

            });

        }


        // ==================================
        // ADMIN PROFILE
        // ==================================

        return res.json({

            success: true,

            user: user,

            profile: null

        });


    }

    catch (error) {

        console.error(
            "Profile error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Failed to get user profile."

        });

    }

});

// ======================================
// REGISTER / SIGN UP
// ======================================

router.post("/register", async (req, res) => {

    try {

        const {
            name,
            email,
            password,
            role,
            roll_no,
            employee_id,
            division,
            semester,
            department
        } = req.body;


        // ==================================
        // VALIDATE BASIC INFORMATION
        // ==================================

        if (
            !name ||
            !email ||
            !password ||
            !role
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Name, email, password and role are required."

            });

        }


        // ==================================
        // CHECK ROLE
        // ==================================

        if (
            role !== "student" &&
            role !== "faculty" &&
            role !== "admin"
        ) {

            return res.status(400).json({

                success: false,

                message: "Invalid role."

            });

        }


        // ==================================
        // CHECK IF EMAIL ALREADY EXISTS
        // ==================================

        const [existingUsers] = await db.query(
            `
            SELECT id
            FROM users
            WHERE email = ?
            `,
            [email]
        );


        if (existingUsers.length > 0) {

            return res.status(409).json({

                success: false,

                message:
                    "An account with this email already exists. Please sign in."

            });

        }


        // ==================================
        // CREATE USER
        // ==================================

        const [userResult] = await db.query(
            `
            INSERT INTO users
            (name, email, password, role)
            VALUES (?, ?, ?, ?)
            `,
            [
                name,
                email,
                password,
                role
            ]
        );


        const userId =
            userResult.insertId;


        // ==================================
        // CREATE STUDENT PROFILE
        // ==================================

        if (role === "student") {

            await db.query(
                `
                INSERT INTO students
                (
                    user_id,
                    roll_no,
                    division,
                    semester,
                    department
                )
                VALUES (?, ?, ?, ?, ?)
                `,
                [
                    userId,
                    roll_no || null,
                    division || null,
                    semester || null,
                    department || null
                ]
            );

        }


        // ==================================
        // CREATE FACULTY PROFILE
        // ==================================

        if (role === "faculty") {

            await db.query(
                `
                INSERT INTO faculty
                (
                    user_id,
                    employee_id,
                    department
                )
                VALUES (?, ?, ?)
                `,
                [
                    userId,
                    employee_id || null,
                    department || null
                ]
            );

        }


        // ==================================
        // RESPONSE
        // ==================================

        res.status(201).json({

            success: true,

            message:
                "Account created successfully.",

            user: {

                id: userId,

                name: name,

                email: email,

                role: role

            }

        });

    }

    catch (error) {

        console.error(
            "Registration error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Failed to create account."

        });

    }

});

module.exports = router;