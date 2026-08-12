require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");
const pool = require("./db/pool");
const authRoutes = require("./routes/authRoutes");
const authenticate = require("./middleware/auth");
const eventRoutes = require("./routes/eventRoutes");


const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Meetup backend is working!"
    });
});


app.get("/api/db-test", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT 1 AS result");

        res.json({
            message: "Database connection is working!",
            result: rows[0].result
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

app.get("/api/auth/me", authenticate, async (req, res) => {
    try {
        const [users] = await pool.query(
            "SELECT id, name, email FROM users WHERE id = ?",
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            user: users[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to get user"
        });
    }
});


app.listen(5000, () => {
    console.log("Backend running on port 5000");
});