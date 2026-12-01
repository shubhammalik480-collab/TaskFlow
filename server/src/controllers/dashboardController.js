const Board = require("../models/Board");
const Task = require("../models/Task");
const Column = require("../models/Column");

const getDashboardStats = async (req, res) => {
  try {
    // Get all active boards accessible to the logged-in user
    const boards = await Board.find({
      members: req.user._id,
      isArchived: false,
    }).select("_id members");

    const boardIds = boards.map((board) => board._id);

    // Count unique team members across all accessible boards
    const memberIds = new Set();

    boards.forEach((board) => {
      board.members.forEach((memberId) => {
        memberIds.add(memberId.toString());
      });
    });

    // Find all columns named "Done" in these boards
    const doneColumns = await Column.find({
      board: { $in: boardIds },
      title: { $regex: /^done$/i },
    }).select("_id");

    const doneColumnIds = doneColumns.map((column) => column._id);

    // Count completed tasks
    const completedTasks = await Task.countDocuments({
      board: { $in: boardIds },
      column: { $in: doneColumnIds },
    });

    // Count all tasks
    const totalTasks = await Task.countDocuments({
      board: { $in: boardIds },
    });

    // Calculate pending tasks
    const pendingTasks = totalTasks - completedTasks;

    // Calculate progress for each board
    const boardStats = await Promise.all(
      boards.map(async (board) => {
        const boardTotalTasks = await Task.countDocuments({
          board: board._id,
        });

        const boardCompletedTasks = await Task.countDocuments({
          board: board._id,
          column: { $in: doneColumnIds },
        });

        const progress =
          boardTotalTasks === 0
            ? 0
            : Math.round((boardCompletedTasks / boardTotalTasks) * 100);

        return {
          boardId: board._id,
          totalTasks: boardTotalTasks,
          completedTasks: boardCompletedTasks,
          progress,
        };
      })
    );

    return res.status(200).json({
      success: true,
      stats: {
        totalProjects: boards.length,
        teamMembers: memberIds.size,
        completedTasks,
        pendingTasks,
      },
      boardStats,
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

const searchDashboardTasks = async (req, res) => {
  try {
    const query = req.query.q?.trim();

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    // Escape special regex characters
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(safeQuery, "i");

    // Find boards accessible to the logged-in user
    const boards = await Board.find({
      members: req.user._id,
      isArchived: false,
    }).select("_id");

    const boardIds = boards.map((board) => board._id);

    // Search tasks across all accessible boards
    const tasks = await Task.find({
      board: { $in: boardIds },
      $or: [
        { title: searchRegex },
        { description: searchRegex },
      ],
    })
      .populate("board", "title")
      .populate("column", "title")
      .populate("assignedTo", "name")
      .sort({ updatedAt: -1 })
      .limit(30);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Dashboard Search Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search tasks",
    });
  }
};
module.exports = {
  getDashboardStats,
  searchDashboardTasks,
};