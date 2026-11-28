const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../db");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

// GET: View all users (Admin only)
router.get("/", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, role, created_at
             FROM users
             ORDER BY id ASC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Error retrieving users" });
    }
});

// POST: Create a new user (Admin only)
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { full_name, email, password, role } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                message: "Full name, email and password are required"
            });
        }

        if (password.length < 12) {
            return res.status(400).json({
                message: "Password must contain at least 12 characters"
            });
        }

        const userRole = role || "employee";

        if (!["admin", "employee"].includes(userRole)) {
            return res.status(400).json({
                message: "Invalid user role"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users (full_name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, full_name, email, role, created_at`,
            [full_name, email, hashedPassword, userRole]
        );

        res.status(201).json({
            message: "User created successfully",
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        console.error(error.message);
        res.status(500).json({ message: "Error creating user" });
    }
});
// GET: View own profile (Logged-in users)
router.get("/me", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, role, created_at
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Error retrieving profile"
        });
    }
});

// PUT: Update own profile (Logged-in users)
router.put("/me", authenticateToken, async (req, res) => {
    try {
        const { full_name, email } = req.body;

        if (!full_name || !email) {
            return res.status(400).json({
                message: "Full name and email are required"
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET full_name = $1, email = $2
             WHERE id = $3
             RETURNING id, full_name, email, role, created_at`,
            [full_name, email, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "Profile updated successfully",
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        console.error(error.message);
        res.status(500).json({
            message: "Error updating profile"
        });
    }
});
// GET: View own profile (Authenticated users)
router.get("/me", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, role, created_at
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Error retrieving profile"
        });
    }
});

// PUT: Update own profile (Authenticated users)
router.put("/me", authenticateToken, async (req, res) => {
    try {
        const { full_name, email } = req.body;

        if (!full_name || !email) {
            return res.status(400).json({
                message: "Full name and email are required"
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET full_name = $1, email = $2
             WHERE id = $3
             RETURNING id, full_name, email, role, created_at`,
            [full_name, email, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "Profile updated successfully",
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        console.error(error.message);
        res.status(500).json({
            message: "Error updating profile"
        });
    }
});

// PUT: Update a user (Admin only)
router.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, email, role } = req.body;

        if (!full_name || !email || !role) {
            return res.status(400).json({
                message: "Full name, email and role are required"
            });
        }

        if (!["admin", "employee"].includes(role)) {
            return res.status(400).json({
                message: "Invalid user role"
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET full_name = $1, email = $2, role = $3
             WHERE id = $4
             RETURNING id, full_name, email, role, created_at`,
            [full_name, email, role, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "User updated successfully",
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        console.error(error.message);
        res.status(500).json({ message: "Error updating user" });
    }
});

// DELETE: Delete a user (Admin only)
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM users
             WHERE id = $1
             RETURNING id, full_name, email, role`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "User deleted successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Error deleting user" });
    }
});

module.exports = router;
