const express = require("express");
const pool = require("../db/pool");
const authenticate = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, async (req, res) => {
    try {
        const {
            title,
            description,
            location,
            event_date,
            capacity
        } = req.body;

        if (!title || !location || !event_date || !capacity) {
            return res.status(400).json({
                message: "Title, location, event date and capacity are required"
            });
        }

        if (capacity <= 0) {
            return res.status(400).json({
                message: "Capacity must be greater than 0"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO events
            (title, description, location, event_date, capacity, created_by)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                title,
                description || null,
                location,
                event_date,
                capacity,
                req.user.id
            ]
        );

        res.status(201).json({
            message: "Event created successfully",
            eventId: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create event"
        });
    }
});

router.get("/", async (req, res) => {
    try {
        const [events] = await pool.query(`
            SELECT
                events.id,
                events.title,
                events.description,
                events.location,
                events.event_date,
                events.capacity,
                events.created_by,
                events.created_at,
                users.name AS creator_name
            FROM events
            JOIN users
                ON events.created_by = users.id
            ORDER BY events.event_date ASC
        `);

        res.json({
            events
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch events"
        });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [events] = await pool.query(
            `
            SELECT
                events.id,
                events.title,
                events.description,
                events.location,
                events.event_date,
                events.capacity,
                events.created_by,
                events.created_at,
                users.name AS creator_name
            FROM events
            JOIN users
                ON events.created_by = users.id
            WHERE events.id = ?
            `,
            [id]
        );

        if (events.length === 0) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.json({
            event: events[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch event"
        });
    }
});

// Update

router.put("/:id", authenticate, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            location,
            event_date,
            capacity
        } = req.body;

        if (!title || !location || !event_date || !capacity) {
            return res.status(400).json({
                message: "Title, location, event date and capacity are required"
            });
        }

        if (capacity <= 0) {
            return res.status(400).json({
                message: "Capacity must be greater than 0"
            });
        }

        const [events] = await pool.query(
            "SELECT created_by FROM events WHERE id = ?",
            [id]
        );

        if (events.length === 0) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (events[0].created_by !== req.user.id) {
            return res.status(403).json({
                message: "You are not allowed to update this event"
            });
        }

        await pool.query(
            `UPDATE events
             SET title = ?,
                 description = ?,
                 location = ?,
                 event_date = ?,
                 capacity = ?
             WHERE id = ?`,
            [
                title,
                description || null,
                location,
                event_date,
                capacity,
                id
            ]
        );

        res.json({
            message: "Event updated successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update event"
        });
    }
});

// DELETE

router.delete("/:id", authenticate, async (req, res) => {
    try {
        const { id } = req.params;

        const [events] = await pool.query(
            "SELECT created_by FROM events WHERE id = ?",
            [id]
        );

        if (events.length === 0) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (events[0].created_by !== req.user.id) {
            return res.status(403).json({
                message: "You are not allowed to delete this event"
            });
        }

        await pool.query(
            "DELETE FROM events WHERE id = ?",
            [id]
        );

        res.json({
            message: "Event deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete event"
        });
    }
});

// RSVP 

// RSVP

router.post("/:id/rsvp", authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                message: "RSVP status is required"
            });
        }

        const allowedStatuses = [
            "going",
            "maybe",
            "declined"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid RSVP status"
            });
        }

        // Check whether event exists and get its capacity
        const [events] = await pool.query(
            `SELECT id, capacity
             FROM events
             WHERE id = ?`,
            [id]
        );

        if (events.length === 0) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        // Prevent duplicate RSVP
        const [existingRsvp] = await pool.query(
            `SELECT id
             FROM rsvps
             WHERE user_id = ?
             AND event_id = ?`,
            [req.user.id, id]
        );

        if (existingRsvp.length > 0) {
            return res.status(409).json({
                message: "You have already RSVP'd to this event"
            });
        }

        // Check capacity only for "going"
        if (status === "going") {
            const [countResult] = await pool.query(
                `SELECT COUNT(*) AS going_count
                 FROM rsvps
                 WHERE event_id = ?
                 AND status = 'going'`,
                [id]
            );

            const goingCount = countResult[0].going_count;

            if (goingCount >= events[0].capacity) {
                return res.status(409).json({
                    message: "Event is full"
                });
            }
        }

        // Create RSVP
        await pool.query(
            `INSERT INTO rsvps
             (user_id, event_id, status)
             VALUES (?, ?, ?)`,
            [
                req.user.id,
                id,
                status
            ]
        );

        res.status(201).json({
            message: "RSVP successful"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to RSVP"
        });
    }
});

// Update RSVP status

router.put("/:id/rsvp", authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                message: "RSVP status is required"
            });
        }

        const allowedStatuses = [
            "going",
            "maybe",
            "declined"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid RSVP status"
            });
        }

        const [events] = await pool.query(
            "SELECT id, capacity FROM events WHERE id = ?",
            [id]
        );

        if (events.length === 0) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        const [rsvps] = await pool.query(
            `SELECT id, status
             FROM rsvps
             WHERE user_id = ?
             AND event_id = ?`,
            [req.user.id, id]
        );

        if (rsvps.length === 0) {
            return res.status(404).json({
                message: "You have not RSVP'd to this event"
            });
        }

        const currentStatus = rsvps[0].status;

        // Check capacity when changing to "going"
        if (status === "going" && currentStatus !== "going") {
            const [countResult] = await pool.query(
                `SELECT COUNT(*) AS going_count
                 FROM rsvps
                 WHERE event_id = ?
                 AND status = 'going'`,
                [id]
            );

            const goingCount = countResult[0].going_count;

            if (goingCount >= events[0].capacity) {
                return res.status(409).json({
                    message: "Event is full"
                });
            }
        }

        await pool.query(
            `UPDATE rsvps
             SET status = ?
             WHERE id = ?`,
            [status, rsvps[0].id]
        );

        res.json({
            message: "RSVP status updated successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update RSVP"
        });
    }
});

// Cancel RSVP

router.delete("/:id/rsvp", authenticate, async (req, res) => {
    try {
        const { id } = req.params;

        const [rsvps] = await pool.query(
            `SELECT id
             FROM rsvps
             WHERE user_id = ?
             AND event_id = ?`,
            [req.user.id, id]
        );

        if (rsvps.length === 0) {
            return res.status(404).json({
                message: "You have not RSVP'd to this event"
            });
        }

        await pool.query(
            "DELETE FROM rsvps WHERE id = ?",
            [rsvps[0].id]
        );

        res.json({
            message: "RSVP cancelled successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to cancel RSVP"
        });
    }
});

// Get RSVPs for an event

router.get("/:id/rsvps", authenticate, async (req, res) => {
    try {
        const { id } = req.params;

        // Check whether event exists
        const [events] = await pool.query(
            "SELECT id FROM events WHERE id = ?",
            [id]
        );

        if (events.length === 0) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        const [rsvps] = await pool.query(
            `SELECT
                rsvps.id,
                rsvps.user_id,
                users.name,
                rsvps.status,
                rsvps.created_at
             FROM rsvps
             JOIN users
                ON rsvps.user_id = users.id
             WHERE rsvps.event_id = ?
             ORDER BY rsvps.created_at ASC`,
            [id]
        );

        res.json({
            eventId: Number(id),
            total: rsvps.length,
            rsvps
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch RSVPs"
        });
    }
});

module.exports = router;