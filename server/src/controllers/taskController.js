const mongoose = require("mongoose");

const Task = require("../models/Task");
const Column = require("../models/Column");
const Notification = require("../models/Notification");
const User = require("../models/User");

const { getIO } = require("../sockets/socket");

// Helper: Emit event only to the specific board room
const emitBoardEvent = (boardId, eventName, data) => {
  try {
    const io = getIO();

    io.to(`board-${boardId}`).emit(eventName, data);

    console.log(`Socket Event Emitted: ${eventName} | Board: ${boardId}`);
  } catch (error) {
    console.error("Socket Emit Error:", error.message);
  }
};
// Helper: Create and send real-time notification
const createNotification = async ({
  recipient,
  sender,
  board,
  task,
  type,
  message,
}) => {
  try {
    // Avoid notifying yourself
    if (recipient.toString() === sender.toString()) {
      return;
    }

    // Find recipient's notification preferences
    const user = await User.findById(recipient).select(
      "notificationPreferences"
    );

    if (!user) {
      return;
    }

    // Map notification type to user preference
    const preferenceMap = {
      task_assigned: "taskAssigned",
      task_updated: "taskUpdated",
      task_completed: "taskCompleted",
    };

    const preferenceKey = preferenceMap[type];

    // Stop notification if user disabled this preference
    if (
      preferenceKey &&
      user.notificationPreferences?.[preferenceKey] === false
    ) {
      console.log(`Notification disabled by user: ${type}`);
      return;
    }

    // Save notification in database
    const notification = await Notification.create({
      recipient,
      sender,
      board,
      task,
      type,
      message,
    });

    // Populate notification details
    const populatedNotification = await Notification.findById(
      notification._id
    )
      .populate("sender", "name avatar")
      .populate("board", "title")
      .populate("task", "title");

    // Send real-time notification
    const io = getIO();

    io.to(`user-${recipient}`).emit(
      "notification:new",
      populatedNotification
    );

    console.log(`Notification sent to user: ${recipient}`);
  } catch (error) {
    console.error("Notification Error:", error.message);
  }
};

// Helper: Populate task details
const populateTask = async (taskId) => {
  return await Task.findById(taskId)
    .populate("assignedTo", "name email avatar")
    .populate("createdBy", "name email")
    .populate("column", "title order");
};

// 1. CREATE TASK
const createTask = async (req, res) => {
  try {
    const { boardId } = req.params;

    const {
      title,
      description,
      column,
      priority,
      assignedTo,
      labels,
      dueDate,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    if (!column || !mongoose.isValidObjectId(column)) {
      return res.status(400).json({
        success: false,
        message: "Valid column ID is required",
      });
    }

    const columnExists = await Column.findOne({
      _id: column,
      board: boardId,
    });

    if (!columnExists) {
      return res.status(404).json({
        success: false,
        message: "Column not found in this board",
      });
    }

    const lastTask = await Task.findOne({
      board: boardId,
      column,
    }).sort({ order: -1 });

    const task = await Task.create({
      title: title.trim(),
      description,
      board: boardId,
      column,
      createdBy: req.user._id,
      assignedTo: assignedTo || null,
      priority: priority || "medium",
      labels: labels || [],
      dueDate: dueDate || null,
      order: lastTask ? lastTask.order + 1 : 0,
    });

    const populatedTask = await populateTask(task._id);

    // Real-time event
    emitBoardEvent(boardId, "task:created", populatedTask);

    // Send notification when task is assigned
if (
  task.assignedTo &&
  task.assignedTo.toString() !== req.user._id.toString()
) {
  await createNotification({
    recipient: task.assignedTo,
    sender: req.user._id,
    board: boardId,
    task: task._id,
    type: "task_assigned",
    message: `${req.user.name} assigned you a task: ${task.title}`,
  });
}
    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task: populatedTask,
    });
  } catch (error) {
    console.error("Create Task Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
};

// 2. GET ALL TASKS
const getTasks = async (req, res) => {
  try {
    const { boardId } = req.params;

    const tasks = await Task.find({
      board: boardId,
    })
      .populate("assignedTo", "name email avatar")
      .populate("createdBy", "name email")
      .populate("column", "title order")
      .sort({ column: 1, order: 1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Get Tasks Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    });
  }
};

// 3. UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await Task.findOne({
      _id: taskId,
      board: req.board._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Store previous values to detect movement
    const previousColumn = task.column.toString();
    const previousOrder = task.order;

    // Store previous task details to detect actual updates
const previousTaskDetails = {
  title: task.title,
  description: task.description,
  priority: task.priority,
  labels: JSON.stringify(task.labels || []),
  dueDate: task.dueDate
    ? new Date(task.dueDate).toISOString()
    : null,
};
    // Store previous assigned user
const previousAssignedTo = task.assignedTo
  ? task.assignedTo.toString()
  : null;
    const allowedFields = [
      "title",
      "description",
      "priority",
      "assignedTo",
      "labels",
      "dueDate",
      "order",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    // Change task column
    if (req.body.column !== undefined) {
      if (!mongoose.isValidObjectId(req.body.column)) {
        return res.status(400).json({
          success: false,
          message: "Invalid column ID",
        });
      }

      const columnExists = await Column.findOne({
        _id: req.body.column,
        board: req.board._id,
      });

      if (!columnExists) {
        return res.status(404).json({
          success: false,
          message: "Column not found in this board",
        });
      }

      task.column = req.body.column;
    }

    await task.save();

const populatedTask = await populateTask(task._id);

// Notify when task is assigned to a new user
const newAssignedTo = task.assignedTo
  ? task.assignedTo.toString()
  : null;

if (
  newAssignedTo &&
  newAssignedTo !== previousAssignedTo &&
  newAssignedTo !== req.user._id.toString()
) {
  await createNotification({
    recipient: task.assignedTo,
    sender: req.user._id,
    board: req.board._id,
    task: task._id,
    type: "task_assigned",
    message: `${req.user.name} assigned you a task: ${task.title}`,
  });
}
// Notify when task details are updated
const taskDetailsChanged =
  previousTaskDetails.title !== task.title ||
  previousTaskDetails.description !== task.description ||
  previousTaskDetails.priority !== task.priority ||
  previousTaskDetails.labels !== JSON.stringify(task.labels || []) ||
  previousTaskDetails.dueDate !==
    (task.dueDate ? new Date(task.dueDate).toISOString() : null);

if (taskDetailsChanged) {
  const recipient = task.assignedTo || task.createdBy;

  await createNotification({
    recipient,
    sender: req.user._id,
    board: req.board._id,
    task: task._id,
    type: "task_updated",
    message: `${req.user.name} updated the task: ${task.title}`,
  });
}
// Notify when task is completed
const oldColumn = await Column.findById(previousColumn);
const currentColumn = await Column.findById(task.column);

const wasCompleted = oldColumn?.title.toLowerCase() === "done";
const isCompleted = currentColumn?.title.toLowerCase() === "done";

if (!wasCompleted && isCompleted) {
  const recipient = task.assignedTo || task.createdBy;

  await createNotification({
    recipient,
    sender: req.user._id,
    board: req.board._id,
    task: task._id,
    type: "task_completed",
    message: `${req.user.name} completed the task: ${task.title}`,
  });
}

    const newColumn = task.column.toString();
    const newOrder = task.order;

    // Detect task movement or reordering
    const hasMoved =
      previousColumn !== newColumn ||
      previousOrder !== newOrder;

    if (hasMoved) {
      emitBoardEvent(
        req.board._id,
        "task:moved",
        populatedTask
      );
    } else {
      emitBoardEvent(
        req.board._id,
        "task:updated",
        populatedTask
      );
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: populatedTask,
    });
  } catch (error) {
    console.error("Update Task Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update task",
    });
  }
};

// 4. DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await Task.findOneAndDelete({
      _id: taskId,
      board: req.board._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Real-time event
    emitBoardEvent(
      req.board._id,
      "task:deleted",
      {
        taskId: task._id,
      }
    );

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete Task Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
};