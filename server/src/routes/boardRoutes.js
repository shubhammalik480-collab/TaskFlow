const express = require("express");
const router = express.Router();

const {
  createBoard,
  getBoards,
  getBoardById,
  addBoardMember,
  updateBoard,
  deleteBoard,
} = require("../controllers/boardController");

const passportAuth = require("../middleware/passportAuth");

// Create Board
router.post("/", passportAuth, createBoard);

// Get All Boards
router.get("/", passportAuth, getBoards);

// Add Board Member
router.post("/:boardId/members", passportAuth, addBoardMember);

// Update Board
router.put("/:boardId", passportAuth, updateBoard);

// Delete Board
router.delete("/:boardId", passportAuth, deleteBoard);

// Get Single Board
router.get("/:boardId", passportAuth, getBoardById);

module.exports = router;