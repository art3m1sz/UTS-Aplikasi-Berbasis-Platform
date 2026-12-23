
const pool = require("../config/db");

// GET all lecturers
const getAllLecturers = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                id,
                nidn,
                name,
                email,
                department,
                avatar_url,
                created_at
            FROM lecturers
            ORDER BY id ASC
        `);

        res.status(200).json({
            message: "Lecturers retrieved successfully",
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve lecturers",
            error: error.message
        });
    }
};

// GET lecturer by ID
const getLecturerById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                message: "Invalid lecturer ID"
            });
        }

        const [rows] = await pool.query(
            `SELECT
                id, nidn, name, email,
                department, avatar_url, created_at
             FROM lecturers
             WHERE id = ?`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Lecturer not found"
            });
        }

        res.status(200).json({
            message: "Lecturer retrieved successfully",
            data: rows[0]
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve lecturer",
            error: error.message
        });
    }
};

// CREATE lecturer
const createLecturer = async (req, res) => {
    try {
        const {
            nidn,
            name,
            email,
            password_hash,
            department,
            avatar_url
        } = req.body;

        if (!nidn || !name || !email || !password_hash) {
            return res.status(400).json({
                message: "NIDN, name, email, and password are required"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO lecturers
            (nidn, name, email, password_hash, department, avatar_url)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                nidn,
                name,
                email,
                password_hash,
                department || null,
                avatar_url || null
            ]
        );

        const [rows] = await pool.query(
            `SELECT
                id, nidn, name, email,
                department, avatar_url, created_at
             FROM lecturers
             WHERE id = ?`,
            [result.insertId]
        );

        res.status(201).json({
            message: "Lecturer created successfully",
            data: rows[0]
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "NIDN or email already exists"
            });
        }

        res.status(500).json({
            message: "Failed to create lecturer",
            error: error.message
        });
    }
};

// UPDATE lecturer
const updateLecturer = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nidn,
            name,
            email,
            department,
            avatar_url
        } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                message: "Invalid lecturer ID"
            });
        }

        if (!nidn || !name || !email) {
            return res.status(400).json({
                message: "NIDN, name, and email are required"
            });
        }

        const [existing] = await pool.query(
            "SELECT id FROM lecturers WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                message: "Lecturer not found"
            });
        }

        await pool.query(
            `UPDATE lecturers
             SET nidn = ?,
                 name = ?,
                 email = ?,
                 department = ?,
                 avatar_url = ?
             WHERE id = ?`,
            [
                nidn,
                name,
                email,
                department || null,
                avatar_url || null,
                id
            ]
        );

        const [rows] = await pool.query(
            `SELECT
                id, nidn, name, email,
                department, avatar_url, created_at
             FROM lecturers
             WHERE id = ?`,
            [id]
        );

        res.status(200).json({
            message: "Lecturer updated successfully",
            data: rows[0]
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "NIDN or email already exists"
            });
        }

        res.status(500).json({
            message: "Failed to update lecturer",
            error: error.message
        });
    }
};

// DELETE lecturer
const deleteLecturer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                message: "Invalid lecturer ID"
            });
        }

        const [result] = await pool.query(
            "DELETE FROM lecturers WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Lecturer not found"
            });
        }

        res.status(200).json({
            message: "Lecturer deleted successfully"
        });
    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                message: "Cannot delete lecturer because they are assigned to existing courses"
            });
        }

        res.status(500).json({
            message: "Failed to delete lecturer",
            error: error.message
        });
    }
};

module.exports = {
    getAllLecturers,
    getLecturerById,
    createLecturer,
    updateLecturer,
    deleteLecturer
};
