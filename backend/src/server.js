const express = require("express");
const cors = require("cors");
const pool = require("./db");
const productsRoutes = require("./routes/products");
const authRoutes = require("./routes/auth");
const stockMovementsRoutes = require("./routes/stockMovements");
const usersRoutes = require("./routes/users");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/products", productsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/stock-movements", stockMovementsRoutes);


// Test route
app.get("/", (req, res) => {
    res.send("Stock Management API is running!");
});

// Test database connection
app.get("/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "Database connected successfully!",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
 
