const Task = require("../models/Task");
const mongoose = require("mongoose");

// Create a task
const createTask = async (req, res) => {
    try {
        const { taskName, taskSubject, priority } = req.body;

        if (!taskName ||  typeof taskName !== "string" || taskName.trim() === "") {
            return res.status(400).json({
                message: "Task name is required and must be a non-empty string"
            });
        }

        if (!["Low", "Medium", "High"].includes(priority)) {
            return res.status(400).json({
                message: "Invalid priority value"
            });
        }

        const task = await Task.create({
            taskName,
            taskSubject,
            priority,
            user: req.userId
        });

        res.status(201).json({
            message: "Task created successfully",
            task
        });
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// Get user's tasks
const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.userId
        }).sort({ createdAt: -1 });

        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// Update a task
const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        if(!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const updates = {};
        if (req.body.taskName !== undefined) updates.taskName = req.body.taskName;
        if (req.body.taskSubject !== undefined) updates.taskSubject = req.body.taskSubject;
        if (req.body.priority !== undefined) updates.priority = req.body.priority;
        if (req.body.completed !== undefined) updates.completed = req.body.completed;

        if (updates.taskName !== undefined) {
            if (typeof updates.taskName !== "string" || updates.taskName.trim() === "") {
                return res.status(400).json({
                    message: "Task name must be a non-empty string"
                });
            }
            updates.taskName = updates.taskName.trim();
        }

        if(updates.priority && !["Low", "Medium", "High"].includes(updates.priority)) {
            return res.status(400).json({
                message: "Invalid priority value"
            });
        }

        if(updates.completed !== undefined && typeof updates.completed !== "boolean") {
            return res.status(400).json({
                message: "Completed must be a boolean value"
            });
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: id,
                user: req.userId
            },
            updates,
            {
                returnDocument: "after",
                runValidators: true 
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task updated successfully",
            task
        });
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// Delete a task
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        if(!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOneAndDelete({
            _id: id,
            user:req.userId
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


module.exports = {
    createTask,
    getTasks,
    updateTask,
    deleteTask
};