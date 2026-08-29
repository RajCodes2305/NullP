const express = require("express");
const router = express.Router();

const db = require("../config/db");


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

    } catch (error) {

        console.error("Error fetching students:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch students."
        });

    }

});


// ======================================
// GET FACULTY SUBJECTS
// ======================================

router.get("/subjects", async (req, res) => {

    try {

        const facultyId = req.query.facultyId;

        if (!facultyId) {

            return res.status(400).json({
                success: false,
                message: "Faculty ID is required."
            });

        }

        const [subjects] = await db.query(`
            SELECT
                subjects.id,
                subjects.subject_code,
                subjects.subject_name,
                faculty.id AS faculty_id,
                users.name AS faculty_name

            FROM subjects

            LEFT JOIN faculty
                ON subjects.faculty_id = faculty.id

            LEFT JOIN users
                ON faculty.user_id = users.id

            WHERE subjects.faculty_id = ?

            ORDER BY subjects.subject_name
        `, [facultyId]);

        res.json({
            success: true,
            subjects: subjects
        });

    } catch (error) {

        console.error(
            "Error fetching faculty subjects:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to fetch subjects."
        });

    }

});

// ======================================
// MARK ATTENDANCE
// ======================================

router.post("/mark", async (req, res) => {

    try {

        const {
            student_id,
            subject_id,
            attendance_date,
            status,
            marked_by
        } = req.body;


        if (
            !student_id ||
            !subject_id ||
            !attendance_date ||
            !status ||
            !marked_by
        ) {

            return res.status(400).json({
                success: false,
                message: "All attendance fields are required."
            });

        }


        if (
            status !== "Present" &&
            status !== "Absent"
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid attendance status."
            });

        }


        await db.query(
            `
            INSERT INTO attendance
            (
                student_id,
                subject_id,
                attendance_date,
                status,
                marked_by
            )
            VALUES (?, ?, ?, ?, ?)

            ON DUPLICATE KEY UPDATE
                status = VALUES(status),
                marked_by = VALUES(marked_by)
            `,
            [
                student_id,
                subject_id,
                attendance_date,
                status,
                marked_by
            ]
        );


        res.json({
            success: true,
            message: "Attendance saved successfully."
        });


    } catch (error) {

        console.error("Error marking attendance:", error);

        res.status(500).json({
            success: false,
            message: "Failed to save attendance."
        });

    }

});

// ======================================
// GET STUDENT ATTENDANCE
// ======================================

router.get("/student/:studentId", async (req, res) => {

    try {

        const studentId = req.params.studentId;


        // Get attendance records

        const [records] = await db.query(`
            SELECT
                attendance.id,
                attendance.attendance_date,
                attendance.status,

                subjects.id AS subject_id,
                subjects.subject_code,
                subjects.subject_name

            FROM attendance

            JOIN subjects
                ON attendance.subject_id = subjects.id

            WHERE attendance.student_id = ?

            ORDER BY attendance.attendance_date DESC
        `, [studentId]);


        // ==================================
        // CALCULATE OVERALL ATTENDANCE
        // ==================================

        const totalClasses = records.length;

        const presentClasses = records.filter(
            record => record.status === "Present"
        ).length;


        const percentage = totalClasses === 0
            ? 0
            : ((presentClasses / totalClasses) * 100).toFixed(2);


        // ==================================
        // SEND RESPONSE
        // ==================================

        res.json({

            success: true,

            totalClasses: totalClasses,

            presentClasses: presentClasses,

            absentClasses:
                totalClasses - presentClasses,

            percentage: Number(percentage),

            records: records

        });


    } catch (error) {

        console.error(
            "Error fetching student attendance:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Failed to fetch student attendance."

        });

    }

});

// ======================================
// CHECK ATTENDANCE FOR A SUBJECT AND DATE
// ======================================

router.get("/status/:subjectId/:date", async (req, res) => {

    try {

        const subjectId = req.params.subjectId;
        const date = req.params.date;

        const [records] = await db.query(`
            SELECT
                COUNT(*) AS total,
                SUM(
                    CASE
                        WHEN status = 'Present'
                        THEN 1
                        ELSE 0
                    END
                ) AS present
            FROM attendance
            WHERE subject_id = ?
            AND attendance_date = ?
        `, [subjectId, date]);

        const total = Number(records[0].total || 0);
        const present = Number(records[0].present || 0);

        res.json({
            success: true,
            taken: total > 0,
            total: total,
            present: present,
            absent: total - present
        });

    } catch (error) {

        console.error(
            "Error checking attendance status:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to check attendance status."
        });

    }

});

module.exports = router;