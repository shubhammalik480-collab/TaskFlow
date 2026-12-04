const mongoose = require("mongoose");
const Board = require("../models/Board");
const Column = require("../models/Column");
const User = require("../models/User");
const Task = require("../models/Task");
// 1. Create Board
const createBoard = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Board title is required",
      });
    }

    const board = await Board.create({
      title: title.trim(),
      description: description || "",
      owner: req.user._id,
      members: [req.user._id],
    });

    await Column.insertMany([
      { title: "To Do", board: board._id, order: 0 },
      { title: "In Progress", board: board._id, order: 1 },
      { title: "Done", board: board._id, order: 2 },
    ]);

    return res.status(201).json({
      success: true,
      message: "Board created successfully",
      board,
    });
  } catch (error) {
    console.error("Create Board Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating board",
    });
  }
};

// 2. Get All Boards
const getBoards = async (req, res) => {
  try {
    const boards = await Board.find({
      members: req.user._id,
      isArchived: false,
    })
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: boards.length,
      boards,
    });
  } catch (error) {
    console.error("Get Boards Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching boards",
    });
  }
};

// 3. Get Single Board
const getBoardById = async (req, res) => {
  try {
    const { boardId } = req.params;

    if (!mongoose.isValidObjectId(boardId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid board ID",
      });
    }

    const board = await Board.findById(boardId)
      .populate("owner", "name email")
      .populate("members", "name email");

      console.log("Board Owner:", board?.owner?.toString());
console.log("Logged-in User:", req.user._id.toString());
console.log("User Role:", req.user.role);

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found",
      });
    }

    const userId = req.user._id.toString();

    const isOwner = board.owner._id.toString() === userId;

    const isMember = board.members.some(
      (member) => member._id.toString() === userId
    );

    if (!isOwner && !isMember) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this board",
      });
    }

    return res.status(200).json({
      success: true,
      board,
    });
  } catch (error) {
    console.error("Get Board Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching board",
    });
  }
};
// 5. Update Board
const updateBoard = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { title, description } = req.body;

    if (!mongoose.isValidObjectId(boardId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid board ID",
      });
    }

    if (title !== undefined && !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Board title cannot be empty",
      });
    }

    const board = await Board.findById(boardId);

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found",
      });
    }

    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the board owner can update this project",
      });
    }

    if (title !== undefined) {
      board.title = title.trim();
    }

    if (description !== undefined) {
      board.description = description.trim();
    }

    await board.save();

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      board,
    });
  } catch (error) {
    console.error("Update Board Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating project",
    });
  }
};
// 6. Delete Board
console.log("DELETE BOARD API HIT");
const deleteBoard = async (req, res) => {
  try {
    const { boardId } = req.params;

    if (!mongoose.isValidObjectId(boardId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid board ID",
      });
    }

    const board = await Board.findById(boardId);

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found",
      });
    }

    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the board owner can delete this project",
      });
    }

    await Task.deleteMany({ board: boardId });
    await Column.deleteMany({ board: boardId });
    await Board.findByIdAndDelete(boardId);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete Board Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting project",
    });
  }
};

// 4. Add Board Member
const addBoardMember = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { email } = req.body;

    if (!mongoose.isValidObjectId(boardId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid board ID",
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "User email is required",
      });
    }

    const board = await Board.findById(boardId);

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found",
      });
    }

    // Only board owner can add members
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the board owner can add members",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No registered user found with this email",
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You are already the board owner",
      });
    }

    const alreadyMember = board.members.some(
      (memberId) => memberId.toString() === user._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: "User is already a board member",
      });
    }

    board.members.push(user._id);
    await board.save();

    const updatedBoard = await Board.findById(boardId)
      .populate("owner", "name email")
      .populate("members", "name email");

    return res.status(200).json({
      success: true,
      message: `${user.name} added to board successfully`,
      board: updatedBoard,
    });
  } catch (error) {
    console.error("Add Board Member Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while adding board member",
    });
  }
};

module.exports = {
  createBoard,
  getBoards,
  getBoardById,
  addBoardMember,
  updateBoard,
  deleteBoard,
};