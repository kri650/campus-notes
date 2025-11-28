const express = require("express");
const { 
  register, 
  login, 
  getMe, 
  updateProfile, 
  getUserById,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

// Auth routes
router.post("/register", register);
router.post("/login", login);
router.get("/me", authMiddleware, getMe);
router.put("/profile", authMiddleware, updateProfile);

// User routes
router.get("/users/:id", getUserById);

// Follow/unfollow routes (protected)
router.post("/users/:id/follow", authMiddleware, followUser);
router.post("/users/:id/unfollow", authMiddleware, unfollowUser);
router.get("/users/:id/followers", getFollowers);
router.get("/users/:id/following", getFollowing);

module.exports = router;