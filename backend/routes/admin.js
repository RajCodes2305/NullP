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


module.exports = router;