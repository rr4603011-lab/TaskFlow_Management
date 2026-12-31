import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";

const router = Router();
const validStatuses = ["todo", "in-progress", "done"];
const validPriorities = ["Low", "Medium", "High"];

router.get("/", async (_req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to load tasks." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, description = "", project = "General", priority = "Medium", status = "todo", dueDate = null } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Task title is required." });
    }
    if (!validPriorities.includes(priority) || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid priority or status." });
    }

    const task = await Task.create({ title, description, project, priority, status, dueDate: dueDate || null });
    return res.status(201).json({ success: true, data: task });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || "Unable to create task." });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID." });
    }
    if (req.body.status && !validStatuses.includes(req.body.status)) {
      return res.status(400).json({ success: false, message: "Invalid task status." });
    }
    if (req.body.priority && !validPriorities.includes(req.body.priority)) {
      return res.status(400).json({ success: false, message: "Invalid task priority." });
    }

    const allowed = ["title", "description", "project", "priority", "status", "dueDate"];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    return res.json({ success: true, data: task });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || "Unable to update task." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID." });
    }
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    return res.json({ success: true, message: "Task deleted." });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to delete task." });
  }
});

export default router;
