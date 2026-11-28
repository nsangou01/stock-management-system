const express = require("express");
const router = express.Router();
const pool = require("../db");

// Get all products
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM products ORDER BY id ASC"
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Error fetching products:", error.message);
        res.status(500).json({
            message: "Failed to retrieve products"
        });
    }
});
// Add a new product
router.post("/", async (req, res) => {
    try {
        const { name, description, quantity, price } = req.body;

        if (!name || quantity == null || price == null) {
            return res.status(400).json({
                message: "Name, quantity and price are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO products (name, description, quantity, price)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [name, description || null, quantity, price]
        );

        res.status(201).json({
            message: "Product added successfully",
            product: result.rows[0]
        });

    } catch (error) {
        console.error("Error adding product:", error.message);
        res.status(500).json({
            message: "Failed to add product"
        });
    }
});
// Update an existing product
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, quantity, price } = req.body;

        if (!name || quantity == null || price == null) {
            return res.status(400).json({
                message: "Name, quantity and price are required"
            });
        }

        const result = await pool.query(
            `UPDATE products
             SET name = $1,
                 description = $2,
                 quantity = $3,
                 price = $4
             WHERE id = $5
             RETURNING *`,
            [name, description || null, quantity, price, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product updated successfully",
            product: result.rows[0]
        });

    } catch (error) {
        console.error("Error updating product:", error.message);
        res.status(500).json({
            message: "Failed to update product"
        });
    }
});

// Delete a product
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM products WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted successfully",
            product: result.rows[0]
        });

    } catch (error) {
        console.error("Error deleting product:", error.message);
        res.status(500).json({
            message: "Failed to delete product"
        });
    }
});
module.exports = router;
