const express = require("express");
const router = express.Router();

const db = require("../config/db");


// ======================================
// ADMIN DASHBOARD STATISTICS
// ======================================

router.get("/stats", async (req, res) => {

    try {

        const [studentCount] = await db.query(`
            SELECT COUNT(*) AS total
            FROM students
        `);


        const [facultyCount] = await db.query(`
            SELECT COUNT(*) AS total
            FROM faculty
        `);


        const [subjectCount] = await db.query(`
            SELECT COUNT(*) AS total
            FROM subjects
        `);


        const [attendanceCount] = await db.query(`
            SELECT COUNT(*) AS total
            FROM attendance
        `);


        const [presentCount] = await db.query(`
            SELECT COUNT(*) AS total
            FROM attendance
            WHERE status = 'Present'
        `);


        const totalAttendance =
            attendanceCount[0].total;

        const totalPresent =
            presentCount[0].total;


        const attendancePercentage =
            totalAttendance === 0
                ? 0
                : (
                    totalPresent /
                    totalAttendance
                ) * 100;


        res.json({

            success: true,

            stats: {

                students:
                    studentCount[0].total,

                faculty:
                    facultyCount[0].total,

                subjects:
                    subjectCount[0].total,

                attendanceRecords:
                    totalAttendance,

                averageAttendance:
                    Number(
                        attendancePercentage.toFixed(2)
                    )

            }

        });

    }

    catch (error) {

        console.error(
            "Admin stats error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to load admin statistics."

        });

    }

});


// ======================================
// GET ALL STUDENTS
// ======================================

router.get("/students", async (req, res) => {

    try {

        const [students] = await db.query(`
            SELECT
                students.id,
                students.roll_no,
                students.division,
                students.semester,
                students.department,
                users.name,
                users.email
            FROM students
            JOIN users
                ON students.user_id = users.id
            ORDER BY students.roll_no
        `);


        res.json({

            success: true,

            students: students

        });

    }

    catch (error) {

        console.error(
            "Admin students error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to load students."

        });

    }

});


// ======================================
// GET ALL FACULTY
// ======================================

router.get("/faculty", async (req, res) => {

    try {

        const [faculty] = await db.query(`
            SELECT
                faculty.id,
                faculty.employee_id,
                faculty.department,
                users.name,
                users.email
            FROM faculty
            JOIN users
                ON faculty.user_id = users.id
            ORDER BY users.name
        `);


        res.json({

            success: true,

            faculty: faculty

        });

    }

    catch (error) {

        console.error(
            "Admin faculty error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to load faculty."

        });

    }

});


// ======================================
// GET ALL SUBJECTS
// ======================================

router.get("/subjects", async (req, res) => {

    try {

        const [subjects] = await db.query(`
            SELECT
                subjects.id,
                subjects.subject_code,
                subjects.subject_name,
                subjects.faculty_id,
                users.name AS faculty_name

            FROM subjects

            LEFT JOIN faculty
                ON subjects.faculty_id = faculty.id

            LEFT JOIN users
                ON faculty.user_id = users.id

            ORDER BY subjects.subject_name
        `);


        res.json({

            success: true,

            subjects: subjects

        });

    }

    catch (error) {

        console.error(
            "Admin subjects error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to load subjects."

        });

    }

});


// ======================================
// ADD SUBJECT
// ======================================

router.post("/subjects", async (req, res) => {

    try {

        const {
            subject_code,
            subject_name,
            faculty_id
        } = req.body;


        if (
            !subject_code ||
            !subject_name
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Subject code and subject name are required."

            });

        }


        const [result] = await db.query(`
            INSERT INTO subjects
            (
                subject_code,
                subject_name,
                faculty_id
            )
            VALUES (?, ?, ?)
        `, [

            subject_code,
            subject_name,
            faculty_id || null

        ]);


        res.status(201).json({

            success: true,

            message:
                "Subject added successfully.",

            id:
                result.insertId

        });

    }

    catch (error) {

        console.error(
            "Add subject error:",
            error
        );


        if (error.code === "ER_DUP_ENTRY") {

            return res.status(409).json({

                success: false,

                message:
                    "A subject with this code already exists."

            });

        }


        res.status(500).json({

            success: false,

            message:
                "Failed to add subject."

        });

    }

});


// ======================================
// UPDATE SUBJECT
// ======================================

router.put("/subjects/:id", async (req, res) => {

    try {

        const id =
            req.params.id;


        const {
            subject_code,
            subject_name,
            faculty_id
        } = req.body;


        if (
            !subject_code ||
            !subject_name
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Subject code and subject name are required."

            });

        }


        const [result] = await db.query(`
            UPDATE subjects
            SET
                subject_code = ?,
                subject_name = ?,
                faculty_id = ?
            WHERE id = ?
        `, [

            subject_code,
            subject_name,
            faculty_id || null,
            id

        ]);


        if (
            result.affectedRows === 0
        ) {

            return res.status(404).json({

                success: false,

                message:
                    "Subject not found."

            });

        }


        res.json({

            success: true,

            message:
                "Subject updated successfully."

        });

    }

    catch (error) {

        console.error(
            "Update subject error:",
            error
        );


        if (error.code === "ER_DUP_ENTRY") {

            return res.status(409).json({

                success: false,

                message:
                    "A subject with this code already exists."

            });

        }


        res.status(500).json({

            success: false,

            message:
                "Failed to update subject."

        });

    }

});


// ======================================
// DELETE SUBJECT
// ======================================

router.delete("/subjects/:id", async (req, res) => {

    try {

        const id =
            req.params.id;


        const [result] = await db.query(`
            DELETE FROM subjects
            WHERE id = ?
        `, [id]);


        if (
            result.affectedRows === 0
        ) {

            return res.status(404).json({

                success: false,

                message:
                    "Subject not found."

            });

        }


        res.json({

            success: true,

            message:
                "Subject deleted successfully."

        });

    }

    catch (error) {

        console.error(
            "Delete subject error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Failed to delete subject."

        });

    }

});


// ======================================
// ADD STUDENT
// ======================================

router.post("/students", async (req, res) => {

    try {

        const {
            name,
            email,
            password,
            roll_no,
            division,
            semester,
            department
        } = req.body;

        if (!name || !email || !password) {

            return res.status(400).json({
                success: false,
                message: "Name, email and password are required."
            });

        }

        // Check if email exists
        const [existing] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {

            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });

        }

        // Create user
        const [userResult] = await db.query(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            [name, email, password, "student"]
        );

        const userId = userResult.insertId;

        // Create student profile
        await db.query(
            `INSERT INTO students (user_id, roll_no, division, semester, department) VALUES (?, ?, ?, ?, ?)`,
            [userId, roll_no || null, division || null, semester || null, department || null]
        );

        res.status(201).json({
            success: true,
            message: "Student added successfully.",
            id: userId
        });

    } catch (error) {

        console.error("Add student error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to add student."
        });
    }

});


// ======================================
// UPDATE STUDENT
// ======================================

router.put("/students/:id", async (req, res) => {

    try {

        const id = req.params.id;

        const {
            name,
            email,
            password,
            roll_no,
            division,
            semester,
            department
        } = req.body;

        if (!name || !email) {

            return res.status(400).json({
                success: false,
                message: "Name and email are required."
            });

        }

        // Get student's user_id
        const [studentRows] = await db.query(
            "SELECT user_id FROM students WHERE id = ?",
            [id]
        );

        if (studentRows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        const userId = studentRows[0].user_id;

        // Update user
        if (password && password.trim() !== "") {
            await db.query(
                "UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?",
                [name, email, password, userId]
            );
        } else {
            await db.query(
                "UPDATE users SET name = ?, email = ? WHERE id = ?",
                [name, email, userId]
            );
        }

        // Update student profile
        await db.query(
            `UPDATE students SET roll_no = ?, division = ?, semester = ?, department = ? WHERE id = ?`,
            [roll_no || null, division || null, semester || null, department || null, id]
        );

        res.json({
            success: true,
            message: "Student updated successfully."
        });

    } catch (error) {

        console.error("Update student error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update student."
        });
    }

});


// ======================================
// DELETE STUDENT
// ======================================

router.delete("/students/:id", async (req, res) => {

    try {

        const id = req.params.id;

        const [studentRows] = await db.query(
            "SELECT user_id FROM students WHERE id = ?",
            [id]
        );

        if (studentRows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        await db.query("DELETE FROM students WHERE id = ?", [id]);
        await db.query("DELETE FROM users WHERE id = ?", [studentRows[0].user_id]);

        res.json({
            success: true,
            message: "Student deleted successfully."
        });

    } catch (error) {

        console.error("Delete student error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete student."
        });
    }

});


// ======================================
// ADD FACULTY
// ======================================

router.post("/faculty", async (req, res) => {

    try {

        const {
            name,
            email,
            password,
            employee_id,
            department
        } = req.body;

        if (!name || !email || !password) {

            return res.status(400).json({
                success: false,
                message: "Name, email and password are required."
            });

        }

        // Check if email exists
        const [existing] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {

            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });

        }

        // Create user
        const [userResult] = await db.query(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            [name, email, password, "faculty"]
        );

        const userId = userResult.insertId;

        // Create faculty profile
        await db.query(
            `INSERT INTO faculty (user_id, employee_id, department) VALUES (?, ?, ?)`,
            [userId, employee_id || null, department || null]
        );

        res.status(201).json({
            success: true,
            message: "Faculty added successfully.",
            id: userId
        });

    } catch (error) {

        console.error("Add faculty error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to add faculty."
        });
    }

});


// ======================================
// UPDATE FACULTY
// ======================================

router.put("/faculty/:id", async (req, res) => {

    try {

        const id = req.params.id;

        const {
            name,
            email,
            password,
            employee_id,
            department
        } = req.body;

        if (!name || !email) {

            return res.status(400).json({
                success: false,
                message: "Name and email are required."
            });

        }

        // Get faculty's user_id
        const [facultyRows] = await db.query(
            "SELECT user_id FROM faculty WHERE id = ?",
            [id]
        );

        if (facultyRows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Faculty not found."
            });
        }

        const userId = facultyRows[0].user_id;

        // Update user
        if (password && password.trim() !== "") {
            await db.query(
                "UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?",
                [name, email, password, userId]
            );
        } else {
            await db.query(
                "UPDATE users SET name = ?, email = ? WHERE id = ?",
                [name, email, userId]
            );
        }

        // Update faculty profile
        await db.query(
            `UPDATE faculty SET employee_id = ?, department = ? WHERE id = ?`,
            [employee_id || null, department || null, id]
        );

        res.json({
            success: true,
            message: "Faculty updated successfully."
        });

    } catch (error) {

        console.error("Update faculty error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update faculty."
        });
    }

});


// ======================================
// DELETE FACULTY
// ======================================

router.delete("/faculty/:id", async (req, res) => {

    try {

        const id = req.params.id;

        const [facultyRows] = await db.query(
            "SELECT user_id FROM faculty WHERE id = ?",
            [id]
        );

        if (facultyRows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Faculty not found."
            });
        }

        await db.query("DELETE FROM faculty WHERE id = ?", [id]);
        await db.query("DELETE FROM users WHERE id = ?", [facultyRows[0].user_id]);

        res.json({
            success: true,
            message: "Faculty deleted successfully."
        });

    } catch (error) {

        console.error("Delete faculty error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete faculty."
        });
    }

});


module.exports = router;