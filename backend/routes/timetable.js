const express = require("express");
const router = express.Router();

const db = require("../config/db");


// ==========================================
// GET ALL TIMETABLE ENTRIES
// ==========================================

router.get("/", async (req, res) => {

    try {

        const [rows] = await db.query(`
            SELECT
                timetable.id,
                timetable.division,
                timetable.day_of_week,
                timetable.start_time,
                timetable.end_time,
                timetable.room,

                subjects.id AS subject_id,
                subjects.subject_code,
                subjects.subject_name,

                faculty.id AS faculty_id,
                users.name AS faculty_name

            FROM timetable

            JOIN subjects
                ON timetable.subject_id = subjects.id

            LEFT JOIN faculty
                ON subjects.faculty_id = faculty.id

            LEFT JOIN users
                ON faculty.user_id = users.id

            ORDER BY
                FIELD(
                    timetable.day_of_week,
                    'Monday',
                    'Tuesday',
                    'Wednesday',
                    'Thursday',
                    'Friday',
                    'Saturday'
                ),
                timetable.start_time
        `);


        res.json({
            success: true,
            timetable: rows
        });

    }

    catch (error) {

        console.error(
            "Get timetable error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to load timetable."
        });

    }

});


// ==========================================
// GET TIMETABLE FOR A DIVISION
// ==========================================

router.get("/division/:division", async (req, res) => {

    try {

        const division = req.params.division;


        const [rows] = await db.query(`
            SELECT
                timetable.id,
                timetable.division,
                timetable.day_of_week,
                timetable.start_time,
                timetable.end_time,
                timetable.room,

                subjects.subject_code,
                subjects.subject_name,

                users.name AS faculty_name

            FROM timetable

            JOIN subjects
                ON timetable.subject_id = subjects.id

            LEFT JOIN faculty
                ON subjects.faculty_id = faculty.id

            LEFT JOIN users
                ON faculty.user_id = users.id

            WHERE timetable.division = ?

            ORDER BY
                FIELD(
                    timetable.day_of_week,
                    'Monday',
                    'Tuesday',
                    'Wednesday',
                    'Thursday',
                    'Friday',
                    'Saturday'
                ),
                timetable.start_time
        `, [division]);


        res.json({
            success: true,
            timetable: rows
        });

    }

    catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to load timetable."
        });

    }

});


// ==========================================
// GET TIMETABLE FOR FACULTY
// ==========================================

router.get("/faculty/:facultyId", async (req, res) => {

    try {

        const facultyId = req.params.facultyId;


        const [rows] = await db.query(`
            SELECT
                timetable.id,
                timetable.division,
                timetable.day_of_week,
                timetable.start_time,
                timetable.end_time,
                timetable.room,

		subjects.id AS subject_id,
                subjects.subject_code,
                subjects.subject_name

            FROM timetable

            JOIN subjects
                ON timetable.subject_id = subjects.id

            WHERE subjects.faculty_id = ?

            ORDER BY
                FIELD(
                    timetable.day_of_week,
                    'Monday',
                    'Tuesday',
                    'Wednesday',
                    'Thursday',
                    'Friday',
                    'Saturday'
                ),
                timetable.start_time
        `, [facultyId]);


        res.json({
            success: true,
            timetable: rows
        });

    }

    catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to load faculty timetable."
        });

    }

});


// ==========================================
// ADD TIMETABLE ENTRY
// ==========================================

router.post("/", async (req, res) => {

    try {

        const {
            subject_id,
            division,
            day_of_week,
            start_time,
            end_time,
            room
        } = req.body;


        if (
            !subject_id ||
            !division ||
            !day_of_week ||
            !start_time ||
            !end_time
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Please provide all required fields."

            });

        }


        const [result] = await db.query(`
            INSERT INTO timetable
            (
                subject_id,
                division,
                day_of_week,
                start_time,
                end_time,
                room
            )

            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            subject_id,
            division,
            day_of_week,
            start_time,
            end_time,
            room || null
        ]);


        res.status(201).json({

            success: true,

            message:
                "Timetable entry created successfully.",

            id:
                result.insertId

        });

    }

    catch (error) {

        console.error(
            "Add timetable error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to create timetable entry."

        });

    }

});


// ==========================================
// DELETE TIMETABLE ENTRY
// ==========================================

router.delete("/:id", async (req, res) => {

    try {

        const id = req.params.id;


        const [result] = await db.query(`
            DELETE FROM timetable
            WHERE id = ?
        `, [id]);


        if (result.affectedRows === 0) {

            return res.status(404).json({

                success: false,

                message:
                    "Timetable entry not found."

            });

        }


        res.json({

            success: true,

            message:
                "Timetable entry deleted successfully."

        });

    }

    catch (error) {

        console.error(error);

        res.status(500).json({

            success: false,

            message:
                "Failed to delete timetable entry."

        });

    }

});


module.exports = router;