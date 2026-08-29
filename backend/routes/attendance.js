const express = require("express");
const router = express.Router();

const db = require("../config/db");


// ======================================
// ENSURE ATTENDANCE TABLE HAS UNIQUE CONSTRAINT
// AND CLEAN UP DUPLICATES
// ======================================

(async () => {
    try {
        // Clean up ALL existing duplicates (keep only the latest record per student+subject+date)
        const [dupResult] = await db.query(`
            DELETE a1 FROM attendance a1
            INNER JOIN attendance a2
            WHERE a1.id < a2.id
            AND a1.student_id = a2.student_id
            AND a1.subject_id = a2.subject_id
            AND a1.attendance_date = a2.attendance_date
        `);
        if (dupResult.affectedRows > 0) {
            console.log(`Cleaned up ${dupResult.affectedRows} duplicate attendance records.`);
        }

        // Try to add unique constraint (ignore if already exists)
        try {
            await db.query(`
                ALTER TABLE attendance
                ADD UNIQUE INDEX unique_attendance (student_id, subject_id, attendance_date)
            `);
            console.log("Attendance unique constraint added.");
        } catch (e) {
            if (!e.message.includes("Duplicate key name")) {
                console.error("Attendance constraint warning:", e.message);
            }
        }

        console.log("Attendance table validated.");
    } catch (error) {
        console.error("Attendance migration error:", error.message);
    }
})();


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


        // Verify that the subject belongs to the faculty
        if (marked_by) {

            const [subjectCheck] = await db.query(
                `SELECT subjects.id FROM subjects
                 WHERE subjects.id = ? AND subjects.faculty_id = ?`,
                [subject_id, marked_by]
            );

            if (subjectCheck.length === 0) {

                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to mark attendance for this subject."
                });

            }

        }


        // Check if attendance already exists for this student+subject+date
        const [existing] = await db.query(
            `SELECT id FROM attendance
             WHERE student_id = ?
             AND subject_id = ?
             AND attendance_date = ?`,
            [student_id, subject_id, attendance_date]
        );        if (existing.length > 0) {

            // Update existing record instead of inserting duplicate
            await db.query(
                `UPDATE attendance
                 SET status = ?, marked_by = ?
                 WHERE student_id = ?
                 AND subject_id = ?
                 AND attendance_date = ?`,
                [status, marked_by, student_id, subject_id, attendance_date]
            );

            res.json({
                success: true,
                message: "Attendance updated successfully.",
                action: "updated"
            });

        } else {

            // Insert new record
            await db.query(
                `INSERT INTO attendance
                 (student_id, subject_id, attendance_date, status, marked_by)
                 VALUES (?, ?, ?, ?, ?)`,
                [student_id, subject_id, attendance_date, status, marked_by]
            );

            res.json({
                success: true,
                message: "Attendance saved successfully.",
                action: "created"
            });

        }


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


        // Get attendance records (deduplicated by date)

        const [records] = await db.query(`
            SELECT
                a.id,
                a.attendance_date,
                a.status,
                subjects.id AS subject_id,
                subjects.subject_code,
                subjects.subject_name
            FROM attendance a
            JOIN subjects ON a.subject_id = subjects.id
            WHERE a.student_id = ?
            AND a.id IN (
                SELECT MAX(a2.id)
                FROM attendance a2
                WHERE a2.student_id = a.student_id
                AND a2.subject_id = a.subject_id
                AND a2.attendance_date = a.attendance_date
                GROUP BY a2.student_id, a2.subject_id, a2.attendance_date
            )
            ORDER BY a.attendance_date DESC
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

// ======================================
// GET STUDENT ATTENDANCE STATS
// Returns per-subject stats with skip calculation
// ======================================

router.get("/stats/:studentId", async (req, res) => {

    try {

        const studentId = req.params.studentId;

        // Get student's division
        const [studentRows] = await db.query(
            "SELECT division FROM students WHERE id = ?",
            [studentId]
        );

        if (studentRows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        const division = studentRows[0].division;

        // Total classes held per subject = count of distinct dates attendance was marked
        // NOT from timetable, because timetable is just a schedule.
        // A class is only "held" if attendance was actually taken.
        const [totalHeldRows] = await db.query(
            `SELECT subject_id, COUNT(DISTINCT attendance_date) AS total_held
             FROM attendance
             WHERE student_id = ?
             GROUP BY subject_id`,
            [studentId]
        );

        const totalBySubject = {};
        totalHeldRows.forEach(row => {
            totalBySubject[row.subject_id] = row.total_held;
        });

        // Also get all subjects this student has in timetable (for subjects with no attendance yet)
        const [timetableRows] = await db.query(
            `SELECT DISTINCT t.subject_id
             FROM timetable t
             WHERE t.division = ?`,
            [division]
        );
        timetableRows.forEach(row => {
            if (!(row.subject_id in totalBySubject)) {
                totalBySubject[row.subject_id] = 0;
            }
        });

        // Get attendance records for this student
        // Use DISTINCT on date to avoid counting duplicates
        const [attendanceRows] = await db.query(
            `SELECT
                a.subject_id,
                a.status,
                a.attendance_date,
                subjects.subject_code,
                subjects.subject_name
             FROM attendance a
             JOIN subjects ON a.subject_id = subjects.id
             WHERE a.student_id = ?
             AND a.id IN (
                SELECT MAX(a2.id)
                FROM attendance a2
                WHERE a2.student_id = a.student_id
                AND a2.subject_id = a.subject_id
                AND a2.attendance_date = a.attendance_date
                GROUP BY a2.student_id, a2.subject_id, a2.attendance_date
             )`,
            [studentId]
        );

        // Calculate per-subject stats
        const subjectStats = {};
        attendanceRows.forEach(row => {
            const sid = row.subject_id;
            if (!subjectStats[sid]) {
                subjectStats[sid] = {
                    subject_id: sid,
                    subject_code: row.subject_code,
                    subject_name: row.subject_name,
                    attended: 0,
                    total: 0
                };
            }
            subjectStats[sid].total++;
            if (row.status === "Present") {
                subjectStats[sid].attended++;
            }
        });

        // Merge timetable totals into stats
        const result = Object.keys(totalBySubject).map(sid => {
            const stat = subjectStats[sid] || {
                subject_id: Number(sid),
                subject_code: "",
                subject_name: "",
                attended: 0,
                total: 0
            };

            const totalHeld = totalBySubject[sid];
            const totalAttended = stat.attended;

            // No classes held yet = no data to show
            const noData = totalHeld === 0;
            const percentage = noData ? null : ((totalAttended / totalHeld) * 100).toFixed(2);

            // How many more classes can they skip to stay >= 75%
            // Formula: attended / (totalHeld + futureSkips) >= 0.75
            // futureSkips <= (attended / 0.75) - totalHeld
            let canSkip = 0;
            if (!noData && totalHeld > 0) {
                canSkip = Math.max(0, Math.floor((totalAttended / 0.75) - totalHeld));
            }

            return {
                subject_id: stat.subject_id,
                subject_code: stat.subject_code,
                subject_name: stat.subject_name,
                attended: totalAttended,
                total: totalHeld,
                percentage: noData ? null : Number(percentage),
                canSkip: canSkip,
                noData: noData,
                belowThreshold: !noData && Number(percentage) < 75
            };
        });

        // Overall stats (only count subjects where classes were actually held)
        const subjectsWithData = result.filter(s => !s.noData);
        const overallAttended = subjectsWithData.reduce((sum, s) => sum + s.attended, 0);
        const overallTotal = subjectsWithData.reduce((sum, s) => sum + s.total, 0);
        const overallNoData = overallTotal === 0;
        const overallPercentage = overallNoData ? null : ((overallAttended / overallTotal) * 100).toFixed(2);
        const overallCanSkip = overallNoData ? 0 : Math.max(0, Math.floor((overallAttended / 0.75) - overallTotal));

        res.json({
            success: true,
            subjects: result,
            overall: {
                attended: overallAttended,
                total: overallTotal,
                percentage: overallNoData ? null : Number(overallPercentage),
                canSkip: overallCanSkip,
                noData: overallNoData,
                belowThreshold: !overallNoData && Number(overallPercentage) < 75
            }
        });

    } catch (error) {

        console.error("Student attendance stats error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load attendance stats."
        });

    }

});


// ======================================
// GET STUDENTS BELOW THRESHOLD FOR A FACULTY
// ======================================

router.get("/below-threshold/:facultyId", async (req, res) => {

    try {

        const facultyId = req.params.facultyId;

        // Get subjects taught by this faculty
        const [subjectRows] = await db.query(
            "SELECT id FROM subjects WHERE faculty_id = ?",
            [facultyId]
        );

        if (subjectRows.length === 0) {
            return res.json({ success: true, students: [] });
        }

        const subjectIds = subjectRows.map(s => s.id);

        // Get actual attendance records to know total classes held per subject+division
        // Only count DISTINCT dates (a class is "held" only if attendance was taken)
        const [timetableRows] = await db.query(
            `SELECT a.subject_id, t.division, COUNT(DISTINCT a.attendance_date) AS total_classes
             FROM attendance a
             JOIN students s ON a.student_id = s.id
             JOIN timetable t ON a.subject_id = t.subject_id AND t.division = s.division
             WHERE a.subject_id IN (?)
             GROUP BY a.subject_id, t.division`,
            [subjectIds]
        );

        // Build a map: subject_id -> { division, total_classes }
        const subjectDivTotals = {};
        timetableRows.forEach(row => {
            const key = row.subject_id + "_" + row.division;
            subjectDivTotals[key] = row.total_classes;
        });

        // Get all students in divisions that this faculty teaches
        const divisions = [...new Set(timetableRows.map(r => r.division))];
        if (divisions.length === 0) {
            return res.json({ success: true, students: [] });
        }

        const [studentRows] = await db.query(
            `SELECT s.id, s.roll_no, s.division, u.name
             FROM students s
             JOIN users u ON s.user_id = u.id
             WHERE s.division IN (?)
             ORDER BY s.roll_no`,
            [divisions]
        );

        // For each student, calculate attendance per subject
        const result = [];

        for (const student of studentRows) {

            // Get attendance for this student in faculty's subjects
            const [attRows] = await db.query(
                `SELECT subject_id, status
                 FROM attendance
                 WHERE student_id = ? AND subject_id IN (?)`,
                [student.id, subjectIds]
            );

            const attended = {};
            attRows.forEach(row => {
                if (!attended[row.subject_id]) {
                    attended[row.subject_id] = 0;
                }
                if (row.status === "Present") {
                    attended[row.subject_id]++;
                }
            });

            // Check each subject
            let belowSubjects = [];
            let totalAttended = 0;
            let totalHeld = 0;

            for (const subId of subjectIds) {
                const key = subId + "_" + student.division;
                const total = subjectDivTotals[key] || 0;
                const att = attended[subId] || 0;
                totalAttended += att;
                totalHeld += total;
                // Only flag if classes were actually held AND percentage is below 75%
                const pct = total === 0 ? null : ((att / total) * 100);
                if (pct !== null && pct < 75 && total > 0) {
                    belowSubjects.push({
                        subject_id: subId,
                        attended: att,
                        total: total,
                        percentage: Number(pct.toFixed(2))
                    });
                }
            }

            if (belowSubjects.length > 0) {
                const overallPct = totalHeld === 0 ? 100 : ((totalAttended / totalHeld) * 100);
                result.push({
                    student_id: student.id,
                    name: student.name,
                    roll_no: student.roll_no,
                    division: student.division,
                    overallPercentage: Number(overallPct.toFixed(2)),
                    belowSubjects: belowSubjects
                });
            }

        }

        res.json({
            success: true,
            students: result
        });

    } catch (error) {

        console.error("Below threshold error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load below-threshold students."
        });

    }

});


module.exports = router;