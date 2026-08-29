const express = require("express");
const router = express.Router();

const db = require("../config/db");


// ==========================================
// CHECK FOR TIMETABLE CONFLICTS
// Verifies:
//  1. No teacher is double-booked at the same time
//  2. No room is double-booked at the same time
// ==========================================

async function checkConflicts(
    subject_id,
    division,
    day_of_week,
    start_time,
    end_time,
    room,
    excludeId
) {

    const conflicts = [];


    // Get the faculty for this subject

    const [subjects] = await db.query(
        `SELECT faculty_id, subject_name FROM subjects WHERE id = ?`,
        [subject_id]
    );


    const facultyId =
        subjects.length > 0 ? subjects[0].faculty_id : null;

    const subjectName =
        subjects.length > 0 ? subjects[0].subject_name : "";


    const excludeClause = excludeId ? "AND t.id != ?" : "";


    // ==========================================
    // CHECK 1: DIVISION CONFLICT
    // Same division cannot have 2 lectures at
    // the same time (students can't be in 2 places)
    // ==========================================

    if (division && division.trim() !== "") {

        const divQuery = `
            SELECT
                t.id,
                t.day_of_week,
                t.start_time,
                t.end_time,
                t.room,
                s.subject_code,
                s.subject_name,
                u.name AS faculty_name
            FROM timetable t
            JOIN subjects s ON t.subject_id = s.id
            LEFT JOIN faculty f ON s.faculty_id = f.id
            LEFT JOIN users u ON f.user_id = u.id
            WHERE t.division = ?
            AND t.day_of_week = ?
            AND t.start_time < ?
            AND t.end_time > ?
            ${excludeClause}
        `;

        const divParams = [
            division.trim(),
            day_of_week,
            end_time,
            start_time
        ];

        if (excludeId) divParams.push(excludeId);

        const [divClashes] = await db.query(divQuery, divParams);

        if (divClashes.length > 0) {
            conflicts.push({
                type: "division",
                message:
                    "Division " + division +
                    " already has " +
                    divClashes[0].subject_code +
                    " (" + divClashes[0].subject_name + ")" +
                    " scheduled at the same time.",
                details: divClashes[0]
            });
        }

    }


    // ==========================================
    // CHECK 2: TEACHER CONFLICT
    // Same faculty cannot teach 2 classes at
    // the same time
    // ==========================================

    if (facultyId) {

        const teacherQuery = `
            SELECT
                t.id,
                t.day_of_week,
                t.start_time,
                t.end_time,
                t.room,
                t.division,
                s.subject_code,
                s.subject_name,
                u.name AS faculty_name
            FROM timetable t
            JOIN subjects s ON t.subject_id = s.id
            JOIN faculty f ON s.faculty_id = f.id
            JOIN users u ON f.user_id = u.id
            WHERE s.faculty_id = ?
            AND t.day_of_week = ?
            AND t.start_time < ?
            AND t.end_time > ?
            ${excludeClause}
        `;

        const teacherParams = [
            facultyId,
            day_of_week,
            end_time,
            start_time
        ];

        if (excludeId) teacherParams.push(excludeId);

        const [teacherClashes] = await db.query(teacherQuery, teacherParams);

        if (teacherClashes.length > 0) {
            conflicts.push({
                type: "teacher",
                message:
                    "This teacher is already assigned to " +
                    teacherClashes[0].subject_code +
                    " for Division " + teacherClashes[0].division +
                    " at the same time.",
                details: teacherClashes[0]
            });
        }

    }


    // ==========================================
    // CHECK 3: ROOM CONFLICT
    // Same room cannot host 2 classes at
    // the same time
    // ==========================================

    if (room && room.trim() !== "") {

        const roomQuery = `
            SELECT
                t.id,
                t.day_of_week,
                t.start_time,
                t.end_time,
                t.room,
                t.division,
                s.subject_code,
                s.subject_name
            FROM timetable t
            JOIN subjects s ON t.subject_id = s.id
            WHERE t.room = ?
            AND t.day_of_week = ?
            AND t.start_time < ?
            AND t.end_time > ?
            ${excludeClause}
        `;

        const roomParams = [
            room.trim(),
            day_of_week,
            end_time,
            start_time
        ];

        if (excludeId) roomParams.push(excludeId);

        const [roomClashes] = await db.query(roomQuery, roomParams);

        if (roomClashes.length > 0) {
            conflicts.push({
                type: "room",
                message:
                    "Room " + room +
                    " is already occupied by " +
                    roomClashes[0].subject_code +
                    " (Division " + roomClashes[0].division + ")" +
                    " at the same time.",
                details: roomClashes[0]
            });
        }

    }


    return {
        valid: conflicts.length === 0,
        conflicts: conflicts
    };

}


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


        // Check for conflicts

        const conflictCheck =
            await checkConflicts(
                subject_id,
                division,
                day_of_week,
                start_time,
                end_time,
                room,
                null
            );


        if (!conflictCheck.valid) {

            return res.status(409).json({

                success: false,

                message:
                    conflictCheck.conflicts[0].message,

                conflicts:
                    conflictCheck.conflicts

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

            message: "Failed to create timetable entry."

        });

    }

});


// ==========================================
// UPDATE TIMETABLE ENTRY
// ==========================================

router.put("/:id", async (req, res) => {

    try {

        const id = req.params.id;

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


        // Check for conflicts (excluding current entry)

        const conflictCheck =
            await checkConflicts(
                subject_id,
                division,
                day_of_week,
                start_time,
                end_time,
                room,
                Number(id)
            );


        if (!conflictCheck.valid) {

            return res.status(409).json({

                success: false,

                message:
                    conflictCheck.conflicts[0].message,

                conflicts:
                    conflictCheck.conflicts

            });

        }


        const [result] = await db.query(`
            UPDATE timetable
            SET
                subject_id = ?,
                division = ?,
                day_of_week = ?,
                start_time = ?,
                end_time = ?,
                room = ?
            WHERE id = ?
        `, [
            subject_id,
            division,
            day_of_week,
            start_time,
            end_time,
            room || null,
            id
        ]);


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
                "Timetable entry updated successfully."

        });

    }

    catch (error) {

        console.error(
            "Update timetable error:",
            error
        );

        res.status(500).json({

            success: false,

            message: "Failed to update timetable entry."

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