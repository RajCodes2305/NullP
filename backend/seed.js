const db = require("./config/db");

async function seed() {
    const conn = await db.getConnection();

    try {
        await conn.beginTransaction();

        console.log("Clearing existing data...");
        await conn.query("SET FOREIGN_KEY_CHECKS = 0");
        await conn.query("TRUNCATE TABLE attendance");
        await conn.query("TRUNCATE TABLE timetable");
        await conn.query("TRUNCATE TABLE notices");
        await conn.query("TRUNCATE TABLE subjects");
        await conn.query("TRUNCATE TABLE students");
        await conn.query("TRUNCATE TABLE faculty");
        await conn.query("TRUNCATE TABLE users");
        await conn.query("SET FOREIGN_KEY_CHECKS = 1");


        // ==========================================
        // CREATE ADMIN USER
        // ==========================================
        console.log("Creating admin...");
        await conn.query(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            ["Admin User", "admin@nullsync.com", "password123", "admin"]
        );


        // ==========================================
        // CREATE FACULTY (6 users + 6 faculty profiles)
        // ==========================================
        console.log("Creating faculty...");
        const facultyData = [
            { name: "Prof. Shinde", email: "teacher@nullsync.com", empId: "FAC001", dept: "Computer Science", subject_code: "CS601", subject_name: "Data Warehouse and Mining" },
            { name: "Prof. Verma", email: "verma@nullsync.com", empId: "FAC002", dept: "Computer Science", subject_code: "CS602", subject_name: "Artificial Intelligence" },
            { name: "Prof. Mhatre", email: "mhatre@nullsync.com", empId: "FAC003", dept: "Computer Science", subject_code: "CS603", subject_name: "Computer Networking" },
            { name: "Prof. Menon", email: "menon@nullsync.com", empId: "FAC004", dept: "Computer Science", subject_code: "CS604", subject_name: "Software Engineering" },
            { name: "Prof. Sharma", email: "sharma@nullsync.com", empId: "FAC005", dept: "Computer Science", subject_code: "CS605", subject_name: "Theory of Computation" },
            { name: "Prof. Solanki", email: "solanki@nullsync.com", empId: "FAC006", dept: "Computer Science", subject_code: "CS606", subject_name: "PCE" }
        ];

        const facultyIds = [];
        for (const f of facultyData) {
            const [userRes] = await conn.query(
                `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
                [f.name, f.email, "password123", "faculty"]
            );
            const [facRes] = await conn.query(
                `INSERT INTO faculty (user_id, employee_id, department) VALUES (?, ?, ?)`,
                [userRes.insertId, f.empId, f.dept]
            );
            facultyIds.push(facRes.insertId);
        }


        // ==========================================
        // CREATE SUBJECTS
        // ==========================================
        console.log("Creating subjects...");
        const subjectIds = [];
        for (let i = 0; i < facultyData.length; i++) {
            const [res] = await conn.query(
                `INSERT INTO subjects (subject_code, subject_name, faculty_id) VALUES (?, ?, ?)`,
                [facultyData[i].subject_code, facultyData[i].subject_name, facultyIds[i]]
            );
            subjectIds.push(res.insertId);
        }


        // ==========================================
        // CREATE STUDENTS (10 per division, 3 divisions)
        // ==========================================
        console.log("Creating students...");
        const firstNames = [
            "Aarav", "Vivaan", "Aditya", "Arjun", "Sai",
            "Rohan", "Vihaan", "Krishna", "Ishaan", "Shaurya",
            "Priya", "Ananya", "Diya", "Saanvi", "Myra",
            "Aadhya", "Anvi", "Pari", "Nisha", "Riya",
            "Rahul", "Kabir", "Veer", "Dev", "Ayaan",
            "Meera", "Kiara", "Tara", "Navya", "Sara"
        ];
        const lastNames = [
            "Patil", "Joshi", "Kumar", "Singh", "Reddy",
            "Desai", "Kulkarni", "Verma", "Gupta", "Sharma",
            "Nair", "Iyer", "Mishra", "Choudhary", "Tiwari",
            "Bose", "Banerjee", "Mukherjee", "Das", "Sen",
            "Kapoor", "Malhotra", "Chopra", "Mehta", "Shah",
            "Pandey", "Saxena", "Bhatt", "Rao", "Pillai"
        ];

        const divisions = ["A", "B", "C"];
        const studentIds = { A: [], B: [], C: [] };
        const allStudentIds = [];

        let nameIdx = 0;
        for (const div of divisions) {
            for (let i = 0; i < 10; i++) {
                const firstName = firstNames[nameIdx % firstNames.length];
                const lastName = lastNames[nameIdx % lastNames.length];
                const name = `${firstName} ${lastName}`;

                // First student in division A gets student@nullsync.com
                let email;
                if (div === "A" && i === 0) {
                    email = "student@nullsync.com";
                } else {
                    email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@student.com`;
                }

                const rollNo = `roll${div}${String(i + 1).padStart(3, "0")}`;

                const [userRes] = await conn.query(
                    `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
                    [name, email, "password123", "student"]
                );

                const [studRes] = await conn.query(
                    `INSERT INTO students (user_id, roll_no, division, semester, department) VALUES (?, ?, ?, ?, ?)`,
                    [userRes.insertId, rollNo, div, "8", "Computer Science"]
                );

                studentIds[div].push(studRes.insertId);
                allStudentIds.push({ id: studRes.insertId, division: div });
                nameIdx++;
            }
        }


        // ==========================================
        // CREATE TIMETABLE (NO CLASHES)
        // ==========================================
        console.log("Creating timetable...");

        const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

        const timeSlots = [
            { start: "08:00", end: "09:00" },
            { start: "09:00", end: "10:00" },
            { start: "10:00", end: "11:00" },
            { start: "11:00", end: "12:00" },
            { start: "12:00", end: "13:00" },  // BREAK
            { start: "13:00", end: "14:00" },
            { start: "14:00", end: "15:00" },
            { start: "15:00", end: "16:00" },
            { start: "16:00", end: "17:00" }
        ];

        // Rotation patterns per division
        // Each day has 8 lecture slots + 1 break = 9 total slots
        // 6 subjects + 2 free periods per day (no subject repeats)
        // -1 = break/free period
        const rotationPatterns = [
            // Div A: subjects 0-5 + 2 free periods
            [0, 1, 2, 3, -1, 4, 5, -1, -1],
            // Div B: shifted by 2 so different teachers at same time
            [2, 3, 4, 5, -1, 0, 1, -1, -1],
            // Div C: shifted by 4
            [4, 5, 0, 1, -1, 2, 3, -1, -1]
        ];

        const rooms = ["Room 101", "Room 102", "Room 103"];
        let totalEntries = 0;
        const timetableEntries = []; // Track for attendance

        for (let dayIdx = 0; dayIdx < days.length; dayIdx++) {
            const day = days[dayIdx];

            for (let divIdx = 0; divIdx < 3; divIdx++) {
                const div = divisions[divIdx];
                const pattern = rotationPatterns[divIdx];
                const room = rooms[divIdx];

                for (let slotIdx = 0; slotIdx < 9; slotIdx++) {
                    const subjectIdx = pattern[slotIdx];
                    if (subjectIdx === -1) continue;

                    const rotatedIdx = (subjectIdx + dayIdx) % 6;
                    const slot = timeSlots[slotIdx];

                    const [insRes] = await conn.query(
                        `INSERT INTO timetable (subject_id, division, day_of_week, start_time, end_time, room)
                         VALUES (?, ?, ?, ?, ?, ?)`,
                        [subjectIds[rotatedIdx], div, day, slot.start, slot.end, room]
                    );

                    timetableEntries.push({
                        id: insRes.insertId,
                        subject_id: subjectIds[rotatedIdx],
                        faculty_id: facultyIds[rotatedIdx],
                        division: div,
                        day: day,
                        start: slot.start,
                        end: slot.end,
                        room: room
                    });

                    totalEntries++;
                }
            }
        }


        // ==========================================
        // MARK ATTENDANCE FOR WEEK OF AUG 24-29, 2026
        // ==========================================
        console.log("Marking attendance for week Aug 24-29, 2026...");

        // Date mapping: Aug 24 2026 = Monday, Aug 29 2026 = Saturday
        const dateMap = {
            "Monday": "2026-08-24",
            "Tuesday": "2026-08-25",
            "Wednesday": "2026-08-26",
            "Thursday": "2026-08-27",
            "Friday": "2026-08-28",
            "Saturday": "2026-08-29"
        };

        let attendanceCount = 0;

        for (const entry of timetableEntries) {
            const date = dateMap[entry.day];
            if (!date) continue;

            // Get all students in this division
            const divStudents = studentIds[entry.division];

            for (const studId of divStudents) {
                // Random: ~85% chance present (keeps most above 75%)
                const isPresent = Math.random() < 0.85 ? 1 : 0;

                await conn.query(
                    `INSERT INTO attendance (student_id, subject_id, attendance_date, status, marked_by)
                     VALUES (?, ?, ?, ?, ?)`,
                    [studId, entry.subject_id, date, isPresent ? "Present" : "Absent", entry.faculty_id]
                );

                attendanceCount++;
            }
        }


        await conn.commit();

        console.log("\n==========================================");
        console.log("SEED COMPLETE!");
        console.log("==========================================");
        console.log(`  Admin:       1 user (admin@nullsync.com / password123)`);
        console.log(`  Faculty:     6 users (teacher@nullsync.com is Prof. Shinde / password123)`);
        console.log(`  Students:    30 users (student@nullsync.com is Div A Roll 1 / password123)`);
        console.log(`  Subjects:    6`);
        console.log(`  Timetable:   ${totalEntries} entries (no clashes)`);
        console.log(`  Attendance:  ${attendanceCount} records (Aug 24-29, 2026)`);
        console.log(`  Divisions:   A (Room 101), B (Room 102), C (Room 103)`);
        console.log("==========================================\n");

        console.log("Faculty subjects:");
        facultyData.forEach((f, i) => {
            console.log(`  ${f.subject_code} - ${f.subject_name} -> ${f.name}`);
        });

        console.log("\nLogin credentials:");
        console.log("  Admin:    admin@nullsync.com / password123");
        console.log("  Teacher:  teacher@nullsync.com / password123");
        console.log("  Student:  student@nullsync.com / password123");
        console.log(`  Other students: <firstname>.<lastname>@student.com / password123`);

    } catch (error) {
        await conn.rollback();
        console.error("Seed failed:", error);
        throw error;
    } finally {
        conn.release();
    }
}

seed()
    .then(() => {
        console.log("Done!");
        process.exit(0);
    })
    .catch((err) => {
        console.error(err);
        process.exit(1);
    });
