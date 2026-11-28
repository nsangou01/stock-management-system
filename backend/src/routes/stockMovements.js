const express = require("express");
const pool = require("../db");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

// GET: View all stock movements (Admin only)
router.get("/", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                sm.id,
                sm.product_id,
                p.name AS product_name,
                sm.user_id,
                u.full_name AS performed_by,
                sm.movement_type,
                sm.quantity,
                sm.created_at
             FROM stock_movements sm
             JOIN products p ON sm.product_id = p.id
             JOIN users u ON sm.user_id = u.id
             ORDER BY sm.created_at DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Error retrieving stock movements"
        });
    }
});

// POST: Record a stock movement (Admin only)
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
    const { product_id, movement_type, quantity } = req.body;

    if (!Number.isInteger(Number(product_id)) ||
        Number(product_id) <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        !["in", "out"].includes(movement_type)) {

        return res.status(400).json({
            message: "Invalid product ID, movement type or quantity"
        });
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Lock the product row during the stock update
        const productResult = await client.query(
            `SELECT id, name, quantity
             FROM products
             WHERE id = $1
             FOR UPDATE`,
            [Number(product_id)]
        );

        if (productResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Product not found"
            });
        }

        const product = productResult.rows[0];

        let newQuantity;

        if (movement_type === "in") {
            newQuantity = product.quantity + quantity;
        } else {
            if (product.quantity < quantity) {
                await client.query("ROLLBACK");

                return res.status(400).json({
                    message: "Insufficient stock"
                });
            }

            newQuantity = product.quantity - quantity;
        }

        // Update product quantity
        await client.query(
            `UPDATE products
             SET quantity = $1
             WHERE id = $2`,
            [newQuantity, product.id]
        );

        // Record the movement
        const movementResult = await client.query(
            `INSERT INTO stock_movements
             (product_id, user_id, movement_type, quantity)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [product.id, req.user.id, movement_type, quantity]
        );

        await client.query("COMMIT");

        res.status(201).json({
            message: "Stock movement recorded successfully",
            movement: movementResult.rows[0],
            product: {
                id: product.id,
                name: product.name,
                previous_quantity: product.quantity,
                new_quantity: newQuantity
            }
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error(error.message);

        res.status(500).json({
            message: "Error recording stock movement"
        });

    } finally {
        client.release();
    }
});

module.exports = router;
