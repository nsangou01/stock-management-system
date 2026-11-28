require("dotenv").config();

const bcrypt = require("bcryptjs");
const pool = require("../db");

async function createAdmin() {
    try {
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Administrator details are required.");
        }

        if (ADMIN_PASSWORD.length < 12) {
            throw new Error("Password must contain at least 12 characters.");
        }

        // Check whether this email already exists
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [ADMIN_EMAIL]
        );

        if (existingUser.rows.length > 0) {
            throw new Error("This email is already registered.");
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

        // Create administrator
        const result = await pool.query(
            `INSERT INTO users (full_name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, full_name, email, role`,
            [ADMIN_NAME, ADMIN_EMAIL, hashedPassword, "admin"]
        );

        console.log("Administrator created successfully!");
        console.log(result.rows[0]);

    } catch (error) {
        console.error("Error:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

createAdmin();
