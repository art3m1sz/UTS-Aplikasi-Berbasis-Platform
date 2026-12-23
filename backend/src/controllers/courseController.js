const pool = require("../config/db");

const getAllCourses = async (req, res) => {
    try {
        const [courses] = await pool.query(`
            SELECT
                c.id,
                c.code,
                c.title,
                c.description,
                c.image_url,
                l.name AS lecturer_name
            FROM courses c
            LEFT JOIN lecturers l ON c.lecturer_id = l.id
            ORDER BY c.id ASC
        `);

        res.status(200).json({
            status: "success",
            data: courses
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to retrieve courses"
        });
    }
};

const getCourseById = async (req, res) => {
    try {
        const { id } = req.params;

        const [courses] = await pool.query(
            `SELECT
                c.id,
                c.code,
                c.title,
                c.description,
                c.image_url,
                l.name AS lecturer_name
             FROM courses c
             LEFT JOIN lecturers l ON c.lecturer_id = l.id
             WHERE c.id = ?`,
            [id]
        );

        if (courses.length === 0) {
            return res.status(404).json({
                status: "error",
                message: "Course not found"
            });
        }

        res.status(200).json({
            status: "success",
            data: courses[0]
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to retrieve course"
        });
    }
};

const createCourse = async (req, res) => {
    try {
        const {
            code,
            title,
            description,
            lecturer_id,
            image_url
        } = req.body;

        if (!code || !title || !lecturer_id) {
            return res.status(400).json({
                status: "error",
                message: "Code, title, and lecturer_id are required"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO courses
            (code, title, description, lecturer_id, image_url)
            VALUES (?, ?, ?, ?, ?)`,
            [
                code,
                title,
                description || null,
                lecturer_id,
                image_url || null
            ]
        );

        res.status(201).json({
            status: "success",
            message: "Course created successfully",
            data: {
                id: result.insertId,
                code,
                title,
                description,
                lecturer_id,
                image_url
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to create course"
        });
    }
};

module.exports = {
    getAllCourses,
    getCourseById,
    createCourse
};