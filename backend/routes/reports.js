const express = require("express");
const router = express.Router();
const ExcelJS = require("exceljs");

const db = require("../config/db");


// ==========================================
// FACULTY: DAILY REPORT (single date)
// ==========================================

router.get("/faculty/daily/:facultyId", async (req, res) => {

    try {

        const facultyId = req.params.facultyId;
        const date = req.query.date;

        if (!date) {
            return res.status(400).json({
                success: false,
                message: "Date query parameter is required."
            });
        }


        // Get faculty info
        const [facRows] = await db.query(
            `SELECT u.name, f.employee_id
             FROM faculty f JOIN users u ON f.user_id = u.id
             WHERE f.id = ?`,
            [facultyId]
        );

        const facultyName = facRows.length > 0 ? facRows[0].name : "Faculty";
        const employeeId = facRows.length > 0 ? facRows[0].employee_id : "";


        // Get timetable entries for this faculty on this date
        const dayOfWeek = new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" });

        const [timetableRows] = await db.query(
            `SELECT t.id, t.division, t.start_time, t.end_time, t.room,
                    s.subject_code, s.subject_name
             FROM timetable t
             JOIN subjects s ON t.subject_id = s.id
             WHERE s.faculty_id = ? AND t.day_of_week = ?
             ORDER BY t.start_time`,
            [facultyId, dayOfWeek]
        );


        // Build the workbook
        const workbook = new ExcelJS.Workbook();
        workbook.creator = "NullSync";
        workbook.created = new Date();

        const sheet = workbook.addWorksheet("Daily Report", {
            properties: { defaultColWidth: 18 }
        });


        // Title row
        sheet.mergeCells("A1:H1");
        const titleCell = sheet.getCell("A1");
        titleCell.value = "NullSync - Daily Attendance Report";
        titleCell.font = { size: 16, bold: true, color: { argb: "FF172033" } };
        titleCell.alignment = { horizontal: "center" };

        // Info rows
        sheet.mergeCells("A2:H2");
        sheet.getCell("A2").value = `Faculty: ${facultyName} (${employeeId})`;
        sheet.getCell("A2").font = { size: 11, bold: true };

        sheet.mergeCells("A3:H3");
        sheet.getCell("A3").value = `Date: ${date} (${dayOfWeek})`;
        sheet.getCell("A3").font = { size: 11, bold: true };

        sheet.mergeCells("A4:H4");
        sheet.getCell("A4").value = `Generated: ${new Date().toLocaleString()}`;
        sheet.getCell("A4").font = { size: 10, italic: true, color: { argb: "FF667085" } };

        sheet.addRow([]);


        // Header row
        const headerRow = sheet.addRow([
            "S.No", "Time", "Subject", "Division", "Room",
            "Total Students", "Present", "Absent"
        ]);

        headerRow.eachCell((cell) => {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF5663E9" } };
            cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
            cell.alignment = { horizontal: "center", vertical: "middle" };
            cell.border = {
                bottom: { style: "thin", color: { argb: "FF4451D3" } }
            };
        });

        headerRow.height = 28;


        // Data rows
        let sno = 1;
        let grandTotal = 0, grandPresent = 0, grandAbsent = 0;

        for (const entry of timetableRows) {

            // Get students in this division
            const [studentRows] = await db.query(
                `SELECT s.id FROM students s WHERE s.division = ?`,
                [entry.division]
            );

            const totalStudents = studentRows.length;

            // Get attendance for this entry on this date
            let present = 0;
            if (studentRows.length > 0) {
                const studentIds = studentRows.map(s => s.id);
                const [attRows] = await db.query(
                    `SELECT COUNT(*) AS cnt FROM attendance
                     WHERE subject_id = (SELECT subject_id FROM timetable WHERE id = ?)
                     AND attendance_date = ? AND status = 'Present'
                     AND student_id IN (?)`,
                    [entry.id, date, studentIds]
                );
                present = Number(attRows[0].cnt || 0);
            }

            const absent = totalStudents - present;
            grandTotal += totalStudents;
            grandPresent += present;
            grandAbsent += absent;

            const row = sheet.addRow([
                sno,
                `${entry.start_time.substring(0, 5)} - ${entry.end_time.substring(0, 5)}`,
                `${entry.subject_code} - ${entry.subject_name}`,
                entry.division,
                entry.room || "TBD",
                totalStudents,
                present,
                absent
            ]);

            // Alternate row colors
            const bgColor = sno % 2 === 0 ? "FFF8F9FC" : "FFFFFFFF";
            row.eachCell((cell) => {
                cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bgColor } };
                cell.border = {
                    bottom: { style: "thin", color: { argb: "FFE5E7EB" } }
                };
                cell.alignment = { vertical: "middle" };
            });

            // Highlight attendance cells
            row.getCell(7).font = { bold: true, color: { argb: "FF16A34A" } };
            row.getCell(8).font = { bold: true, color: { argb: "FFDC2626" } };

            sno++;
        }


        // Totals row
        if (timetableRows.length > 0) {
            sheet.addRow([]);
            const totalRow = sheet.addRow([
                "", "", "TOTAL", "", "",
                grandTotal, grandPresent, grandAbsent
            ]);
            totalRow.getCell(3).font = { bold: true, size: 12 };
            totalRow.getCell(6).font = { bold: true };
            totalRow.getCell(7).font = { bold: true, color: { argb: "FF16A34A" } };
            totalRow.getCell(8).font = { bold: true, color: { argb: "FFDC2626" } };
            totalRow.eachCell((cell) => {
                cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3F4F6" } };
            });
        }


        // Set column widths
        sheet.columns = [
            { width: 8 },   // S.No
            { width: 18 },  // Time
            { width: 35 },  // Subject
            { width: 14 },  // Division
            { width: 16 },  // Room
            { width: 16 },  // Total
            { width: 12 },  // Present
            { width: 12 },  // Absent
        ];


        // Send file
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", `attachment; filename=daily_report_${date}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {

        console.error("Daily report error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to generate report."
        });

    }

});


// ==========================================
// FACULTY: OVERALL REPORT
// ==========================================

router.get("/faculty/overall/:facultyId", async (req, res) => {

    try {

        const facultyId = req.params.facultyId;


        // Get faculty info
        const [facRows] = await db.query(
            `SELECT u.name, f.employee_id
             FROM faculty f JOIN users u ON f.user_id = u.id
             WHERE f.id = ?`,
            [facultyId]
        );

        const facultyName = facRows.length > 0 ? facRows[0].name : "Faculty";
        const employeeId = facRows.length > 0 ? facRows[0].employee_id : "";


        // Get all timetable entries for this faculty
        const [timetableRows] = await db.query(
            `SELECT t.id, t.division, t.day_of_week, t.start_time, t.end_time, t.room,
                    s.subject_code, s.subject_name
             FROM timetable t
             JOIN subjects s ON t.subject_id = s.id
             WHERE s.faculty_id = ?
             ORDER BY FIELD(t.day_of_week,
                'Monday','Tuesday','Wednesday',
                'Thursday','Friday','Saturday'),
                t.start_time`,
            [facultyId]
        );


        // Build workbook
        const workbook = new ExcelJS.Workbook();
        workbook.creator = "NullSync";
        workbook.created = new Date();

        const sheet = workbook.addWorksheet("Overall Report", {
            properties: { defaultColWidth: 18 }
        });


        // Title
        sheet.mergeCells("A1:I1");
        sheet.getCell("A1").value = "NullSync - Overall Attendance Report";
        sheet.getCell("A1").font = { size: 16, bold: true, color: { argb: "FF172033" } };
        sheet.getCell("A1").alignment = { horizontal: "center" };

        sheet.mergeCells("A2:I2");
        sheet.getCell("A2").value = `Faculty: ${facultyName} (${employeeId})`;
        sheet.getCell("A2").font = { size: 11, bold: true };

        sheet.mergeCells("A3:I3");
        sheet.getCell("A3").value = `Generated: ${new Date().toLocaleString()}`;
        sheet.getCell("A3").font = { size: 10, italic: true, color: { argb: "FF667085" } };

        sheet.addRow([]);


        // Header
        const headerRow = sheet.addRow([
            "S.No", "Day", "Time", "Subject", "Division", "Room",
            "Total Students", "Present", "Absent"
        ]);

        headerRow.eachCell((cell) => {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF5663E9" } };
            cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
            cell.alignment = { horizontal: "center", vertical: "middle" };
            cell.border = { bottom: { style: "thin", color: { argb: "FF4451D3" } } };
        });
        headerRow.height = 28;


        let sno = 1;
        let grandTotal = 0, grandPresent = 0, grandAbsent = 0;

        for (const entry of timetableRows) {

            const [studentRows] = await db.query(
                `SELECT id FROM students WHERE division = ?`,
                [entry.division]
            );

            const totalStudents = studentRows.length;
            let present = 0;

            if (studentRows.length > 0) {
                // Count all attendance records for this subject in this division
                const studentIds = studentRows.map(s => s.id);
                const [attRows] = await db.query(
                    `SELECT
                        COUNT(*) AS total_marked,
                        SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS present_count
                     FROM attendance
                     WHERE subject_id = (SELECT subject_id FROM timetable WHERE id = ?)
                     AND student_id IN (?)`,
                    [entry.id, studentIds]
                );
                present = Number(attRows[0].present_count || 0);
            }

            const absent = totalStudents - present;
            grandTotal += totalStudents;
            grandPresent += present;
            grandAbsent += absent;

            const row = sheet.addRow([
                sno,
                entry.day_of_week,
                `${entry.start_time.substring(0, 5)} - ${entry.end_time.substring(0, 5)}`,
                `${entry.subject_code} - ${entry.subject_name}`,
                entry.division,
                entry.room || "TBD",
                totalStudents,
                present,
                absent
            ]);

            const bgColor = sno % 2 === 0 ? "FFF8F9FC" : "FFFFFFFF";
            row.eachCell((cell) => {
                cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bgColor } };
                cell.border = { bottom: { style: "thin", color: { argb: "FFE5E7EB" } } };
                cell.alignment = { vertical: "middle" };
            });

            row.getCell(8).font = { bold: true, color: { argb: "FF16A34A" } };
            row.getCell(9).font = { bold: true, color: { argb: "FFDC2626" } };

            sno++;
        }


        // Totals
        if (timetableRows.length > 0) {
            sheet.addRow([]);
            const totalRow = sheet.addRow([
                "", "", "", "TOTAL", "", "",
                grandTotal, grandPresent, grandAbsent
            ]);
            totalRow.getCell(4).font = { bold: true, size: 12 };
            totalRow.getCell(7).font = { bold: true };
            totalRow.getCell(8).font = { bold: true, color: { argb: "FF16A34A" } };
            totalRow.getCell(9).font = { bold: true, color: { argb: "FFDC2626" } };
            totalRow.eachCell((cell) => {
                cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3F4F6" } };
            });
        }


        sheet.columns = [
            { width: 8 }, { width: 14 }, { width: 18 }, { width: 35 },
            { width: 14 }, { width: 16 }, { width: 16 }, { width: 12 }, { width: 12 },
        ];


        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", `attachment; filename=overall_report.xlsx`);

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {

        console.error("Overall report error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to generate report."
        });

    }

});


// ==========================================
// ADMIN: OVERALL REPORT (all classes)
// ==========================================

router.get("/admin/overall", async (req, res) => {

    try {

        // Get all timetable entries
        const [timetableRows] = await db.query(
            `SELECT t.id, t.division, t.day_of_week, t.start_time, t.end_time, t.room,
                    s.subject_code, s.subject_name,
                    u.name AS faculty_name
             FROM timetable t
             JOIN subjects s ON t.subject_id = s.id
             LEFT JOIN faculty f ON s.faculty_id = f.id
             LEFT JOIN users u ON f.user_id = u.id
             ORDER BY FIELD(t.day_of_week,
                'Monday','Tuesday','Wednesday',
                'Thursday','Friday','Saturday'),
                t.start_time`
        );


        const workbook = new ExcelJS.Workbook();
        workbook.creator = "NullSync";
        workbook.created = new Date();

        const sheet = workbook.addWorksheet("Admin Overall Report", {
            properties: { defaultColWidth: 18 }
        });


        // Title
        sheet.mergeCells("A1:J1");
        sheet.getCell("A1").value = "NullSync - Complete Timetable Attendance Report";
        sheet.getCell("A1").font = { size: 16, bold: true, color: { argb: "FF172033" } };
        sheet.getCell("A1").alignment = { horizontal: "center" };

        sheet.mergeCells("A2:J2");
        sheet.getCell("A2").value = `Generated: ${new Date().toLocaleString()}`;
        sheet.getCell("A2").font = { size: 10, italic: true, color: { argb: "FF667085" } };

        sheet.addRow([]);


        // Header
        const headerRow = sheet.addRow([
            "S.No", "Day", "Time", "Subject", "Faculty", "Division", "Room",
            "Total Students", "Present", "Absent"
        ]);

        headerRow.eachCell((cell) => {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF5663E9" } };
            cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
            cell.alignment = { horizontal: "center", vertical: "middle" };
            cell.border = { bottom: { style: "thin", color: { argb: "FF4451D3" } } };
        });
        headerRow.height = 28;


        let sno = 1;
        let grandTotal = 0, grandPresent = 0, grandAbsent = 0;

        for (const entry of timetableRows) {

            const [studentRows] = await db.query(
                `SELECT id FROM students WHERE division = ?`,
                [entry.division]
            );

            const totalStudents = studentRows.length;
            let present = 0;

            if (studentRows.length > 0) {
                const studentIds = studentRows.map(s => s.id);
                const [attRows] = await db.query(
                    `SELECT
                        COUNT(*) AS total_marked,
                        SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS present_count
                     FROM attendance
                     WHERE subject_id = (SELECT subject_id FROM timetable WHERE id = ?)
                     AND student_id IN (?)`,
                    [entry.id, studentIds]
                );
                present = Number(attRows[0].present_count || 0);
            }

            const absent = totalStudents - present;
            grandTotal += totalStudents;
            grandPresent += present;
            grandAbsent += absent;

            const row = sheet.addRow([
                sno,
                entry.day_of_week,
                `${entry.start_time.substring(0, 5)} - ${entry.end_time.substring(0, 5)}`,
                `${entry.subject_code} - ${entry.subject_name}`,
                entry.faculty_name || "N/A",
                entry.division,
                entry.room || "TBD",
                totalStudents,
                present,
                absent
            ]);

            const bgColor = sno % 2 === 0 ? "FFF8F9FC" : "FFFFFFFF";
            row.eachCell((cell) => {
                cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bgColor } };
                cell.border = { bottom: { style: "thin", color: { argb: "FFE5E7EB" } } };
                cell.alignment = { vertical: "middle" };
            });

            row.getCell(9).font = { bold: true, color: { argb: "FF16A34A" } };
            row.getCell(10).font = { bold: true, color: { argb: "FFDC2626" } };

            sno++;
        }


        // Totals
        if (timetableRows.length > 0) {
            sheet.addRow([]);
            const totalRow = sheet.addRow([
                "", "", "", "TOTAL", "", "", "",
                grandTotal, grandPresent, grandAbsent
            ]);
            totalRow.getCell(4).font = { bold: true, size: 12 };
            totalRow.getCell(8).font = { bold: true };
            totalRow.getCell(9).font = { bold: true, color: { argb: "FF16A34A" } };
            totalRow.getCell(10).font = { bold: true, color: { argb: "FFDC2626" } };
            totalRow.eachCell((cell) => {
                cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3F4F6" } };
            });
        }


        sheet.columns = [
            { width: 8 }, { width: 14 }, { width: 18 }, { width: 35 },
            { width: 22 }, { width: 14 }, { width: 16 },
            { width: 16 }, { width: 12 }, { width: 12 },
        ];


        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", `attachment; filename=admin_overall_report.xlsx`);

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {

        console.error("Admin report error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to generate report."
        });

    }

});


module.exports = router;
