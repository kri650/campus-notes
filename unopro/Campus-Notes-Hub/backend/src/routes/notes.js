const express = require("express");
const multer = require("multer");
const notesController = require("../controllers/notesController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// basic disk storage for debugging (you can switch to cloudinary middleware later)
const upload = multer({ dest: "uploads/" });

// List / search (public)
router.get("/", notesController.getNotes);

// Get user's liked notes (PROTECTED)
router.get("/liked", authMiddleware, notesController.getLikedNotes);

// Get single note (public)
router.get("/:id", notesController.getNoteById);

// Create (upload) — PROTECTED — attach multer middleware so req.file is available
router.post("/", authMiddleware, upload.single("file"), notesController.createNote);

// Like/unlike (PROTECTED)
router.post("/:id/like", authMiddleware, notesController.toggleLike);

// Comments - get is public, post is PROTECTED
router.get("/:id/comments", notesController.getComments);
router.post("/:id/comments", authMiddleware, notesController.addComment);

// Rating (PROTECTED)
router.post("/:id/rate", authMiddleware, notesController.rateNote);

module.exports = router;
