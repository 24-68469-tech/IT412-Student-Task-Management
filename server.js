
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Task = require("./models/task");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ==============================
// DATABASE CONNECTION
// ==============================

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Atlas connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });

// ==============================
// API HEALTH CHECK
// ==============================

app.get("/api/health", (req, res) => {
    res.json({
        message: "Student Task Management API is running!",
        database: mongoose.connection.readyState === 1
            ? "Connected"
            : "Disconnected"
    });
});

// ==============================
// CREATE - ADD NEW TASK
// POST /api/tasks
// ==============================

app.post("/api/tasks", async (req, res) => {
    try {
        const { title, subject, dueDate, status } = req.body;

        const newTask = new Task({
            title,
            subject,
            dueDate,
            status
        });

        const savedTask = await newTask.save();

        res.status(201).json({
            message: "Task created successfully!",
            task: savedTask
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to create task.",
            error: error.message
        });
    }
});

// ==============================
// READ - GET ALL TASKS
// GET /api/tasks
// ==============================

app.get("/api/tasks", async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });

        res.status(200).json({
            count: tasks.length,
            tasks
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve tasks.",
            error: error.message
        });
    }
});

// ==============================
// UPDATE - EDIT EXISTING TASK
// PUT /api/tasks/:id
// ==============================

app.put("/api/tasks/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID."
            });
        }

        const allowedFields = ["title", "subject", "dueDate", "status"];
        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Please provide at least one valid field to update."
            });
        }

        const updatedTask = await Task.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        res.status(200).json({
            message: "Task updated successfully!",
            task: updatedTask
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update task.",
            error: error.message
        });
    }
});

// ==============================
// DELETE - REMOVE TASK
// DELETE /api/tasks/:id
// ==============================

app.delete("/api/tasks/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID."
            });
        }

        const deletedTask = await Task.findByIdAndDelete(id);

        if (!deletedTask) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        res.status(200).json({
            message: "Task deleted successfully!",
            task: deletedTask
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete task.",
            error: error.message
        });
    }
});
