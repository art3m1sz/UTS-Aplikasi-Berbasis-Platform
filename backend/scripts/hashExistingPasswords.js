require("dotenv").config();
const pool = require("../src/config/db");
const bcrypt = require("bcrypt");

const hashExistingPasswords = async () => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const tables = ["students", "lecturers"];

        for (const table of tables) {
            const [users] = await connection.query(
                `SELECT id, password_hash FROM ${table}`
            );

            let updated = 0;
            let skipped = 0;

            for (const user of users) {
                const password = user.password_hash;

                if (!password) {
                    skipped++;
                    continue;
                }

                // Skip passwords that are already bcrypt hashes
                if (/^\$2[aby]\$/.test(password)) {
                    skipped++;
                    continue;
                }

                const hashedPassword = await bcrypt.hash(password, 10);

                await connection.query(
                    `UPDATE ${table}
                     SET password_hash = ?
                     WHERE id = ?`,
                    [hashedPassword, user.id]
                );

                updated++;
            }

            console.log(`${table}:`);
            console.log(`- Updated: ${updated}`);
            console.log(`- Skipped: ${skipped}`);
        }

        await connection.commit();

        console.log("\nPassword migration completed successfully!");
    } catch (error) {
        await connection.rollback();

        console.error("Password migration failed:", error);
    } finally {
        connection.release();
        await pool.end();
    }
};

hashExistingPasswords();
