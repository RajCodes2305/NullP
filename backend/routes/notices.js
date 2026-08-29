const express = require("express");
const router = express.Router();

const db = require("../config/db");


// ==========================================
// ENSURE NOTICES TABLE EXISTS
// ==========================================

(async () => {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS notices (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                priority ENUM('low', 'normal', 'high') DEFAULT 'normal',
                author_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);
        console.log("Notices table ready.");
    } catch (error) {
        console.error("Failed to create notices table:", error.message);
    }
})();


// ==========================================
// GET ALL NOTICES (sorted newest first)
// ==========================================

router.get("/", async (req, res) => {

    try {

        const [notices] = await db.query(`
            SELECT
                notices.id,
                notices.title,
                notices.message,
                notices.priority,
                notices.created_at,
                users.name AS author_name,
                users.role AS author_role
            FROM notices
            JOIN users ON notices.author_id = users.id
            ORDER BY notices.created_at DESC
        `);

        res.json({
            success: true,
            notices: notices
        });

    } catch (error) {

        console.error("Get notices error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load notices."
        });

    }

});


// ==========================================
// CREATE NOTICE
// ==========================================

router.post("/", async (req, res) => {

    try {

        const { title, message, priority, author_id } = req.body;

        if (!title || !message || !author_id) {

            return res.status(400).json({
                success: false,
                message: "Title, message and author are required."
            });

        }

        const [result] = await db.query(`
            INSERT INTO notices (title, message, priority, author_id)
            VALUES (?, ?, ?, ?)
        `, [
            title,
            message,
            priority || "normal",
            author_id
        ]);

        res.status(201).json({
            success: true,
            message: "Notice posted successfully.",
            id: result.insertId
        });

    } catch (error) {

        console.error("Create notice error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to post notice."
        });

    }

});


// ==========================================
// DELETE NOTICE
// ==========================================

router.delete("/:id", async (req, res) => {

    try {

        const id = req.params.id;

        const [result] = await db.query(
            "DELETE FROM notices WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {

            return res.status(404).json({
                success: false,
                message: "Notice not found."
            });

        }

        res.json({
            success: true,
            message: "Notice deleted successfully."
        });

    } catch (error) {

        console.error("Delete notice error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete notice."
        });

    }

});


module.exports = router;
