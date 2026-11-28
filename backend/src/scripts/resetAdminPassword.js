const bcrypt = require("bcryptjs");
const pool = require("../db");

async function resetPassword() {
    try {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password || password.length < 12) {
            throw new Error("Email and password are required. Password must have at least 12 characters.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `UPDATE users
             SET password = $1
             WHERE email = $2 AND role = 'admin'
             RETURNING id, email, role`,
            [hashedPassword, email]
        );

        if (result.rows.length === 0) {
            throw new Error("Administrator account not found.");
        }

        console.log("Administrator password reset successfully.");
        console.log(result.rows[0]);

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

resetPassword();
