const pool = require("../config/db");

const getAllStudents = async (req, res) => {
    try {
        const [students] = await pool.query(`
            SELECT
                id,
                nim,
                name,
                email,
                program_studi,
                angkatan,
                avatar_url,
                created_at
            FROM students
            ORDER BY id ASC
        `);

        res.status(200).json({
            status: "success",
            data: students
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to retrieve students"
        });
    }
};

const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                status: "error",
                message: "Invalid student ID"
            });
        }

        const [students] = await pool.query(
            `SELECT
                id,
                nim,
                name,
                email,
                program_studi,
                angkatan,
                avatar_url,
                created_at
             FROM students
             WHERE id = ?`,
            [id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                status: "error",
                message: "Student not found"
            });
        }

        res.status(200).json({
            status: "success",
            data: students[0]
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to retrieve student"
        });
    }
};

const createStudent = async (req, res) => {
    try {
        const {
            nim,
            name,
            email,
            password_hash,
            program_studi,
            angkatan,
            avatar_url
        } = req.body;

        if (!nim || !name || !email || !password_hash) {
            return res.status(400).json({
                status: "error",
                message: "NIM, name, email, and password_hash are required"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO students
            (nim, name, email, password_hash, program_studi, angkatan, avatar_url)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                nim,
                name,
                email,
                password_hash,
                program_studi || null,
                angkatan || null,
                avatar_url || null
            ]
        );

        res.status(201).json({
            status: "success",
            message: "Student created successfully",
            data: {
                id: result.insertId,
                nim,
                name,
                email,
                program_studi: program_studi || null,
                angkatan: angkatan || null,
                avatar_url: avatar_url || null
            }
        });
    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                status: "error",
                message: "NIM or email already exists"
            });
        }

        res.status(500).json({
            status: "error",
            message: "Failed to create student"
        });
    }
};

const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nim,
            name,
            email,
            program_studi,
            angkatan,
            avatar_url
        } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                status: "error",
                message: "Invalid student ID"
            });
        }

        if (!nim || !name || !email) {
            return res.status(400).json({
                status: "error",
                message: "NIM, name, and email are required"
            });
        }

        const [existingStudent] = await pool.query(
            "SELECT id FROM students WHERE id = ?",
            [id]
        );

        if (existingStudent.length === 0) {
            return res.status(404).json({
                status: "error",
                message: "Student not found"
            });
        }

        await pool.query(
            `UPDATE students
             SET nim = ?,
                 name = ?,
                 email = ?,
                 program_studi = ?,
                 angkatan = ?,
                 avatar_url = ?
             WHERE id = ?`,
            [
                nim,
                name,
                email,
                program_studi || null,
                angkatan || null,
                avatar_url || null,
                id
            ]
        );

        const [updatedStudent] = await pool.query(
            `SELECT
                id,
                nim,
                name,
                email,
                program_studi,
                angkatan,
                avatar_url,
                created_at
             FROM students
             WHERE id = ?`,
            [id]
        );

        res.status(200).json({
            status: "success",
            message: "Student updated successfully",
            data: updatedStudent[0]
        });
    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                status: "error",
                message: "NIM or email already exists"
            });
        }

        res.status(500).json({
            status: "error",
            message: "Failed to update student"
        });
    }
};

const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                status: "error",
                message: "Invalid student ID"
            });
        }

        const [result] = await pool.query(
            "DELETE FROM students WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: "error",
                message: "Student not found"
            });
        }

        res.status(200).json({
            status: "success",
            message: "Student deleted successfully"
        });
    } catch (error) {
        console.error(error);

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                status: "error",
                message: "Cannot delete student because related records exist"
            });
        }

        res.status(500).json({
            status: "error",
            message: "Failed to delete student"
        });
    }
};

module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
};