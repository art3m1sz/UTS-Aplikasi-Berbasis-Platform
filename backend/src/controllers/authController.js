
const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const login = async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({
                message: "Identifier and password are required"
            });
        }

        let user = null;
        let role = null;

        const [students] = await pool.query(
            `SELECT id, nim, name, email, password_hash,
                    program_studi, angkatan, avatar_url
             FROM students
             WHERE nim = ?`,
            [identifier]
        );

        if (students.length > 0) {
            user = students[0];
            role = "student";
        } else {
            const [lecturers] = await pool.query(
                `SELECT id, nidn, name, email, password_hash,
                        department, avatar_url
                 FROM lecturers
                 WHERE nidn = ?`,
                [identifier]
            );

            if (lecturers.length > 0) {
                user = lecturers[0];
                role = "lecturer";
            }
        }

        if (!user) {
            return res.status(401).json({
                message: "Invalid identifier or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid identifier or password"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        delete user.password_hash;

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                ...user,
                role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};

const getMe = async (req, res) => {
    try {
        const { id, role } = req.user;

        let rows;

        if (role === "student") {
            [rows] = await pool.query(
                `SELECT
                    id, nim, name, email,
                    program_studi, angkatan, avatar_url, created_at
                 FROM students
                 WHERE id = ?`,
                [id]
            );
        } else if (role === "lecturer") {
            [rows] = await pool.query(
                `SELECT
                    id, nidn, name, email,
                    department, avatar_url, created_at
                 FROM lecturers
                 WHERE id = ?`,
                [id]
            );
        } else {
            return res.status(401).json({
                message: "Invalid user role"
            });
        }

        if (rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User retrieved successfully",
            data: {
                ...rows[0],
                role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve user",
            error: error.message
        });
    }
};

module.exports = {
    login,
    getMe
};
