const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { createNotification } = require("./notificationController");

exports.register = async (req, res) => {
  const { name, email, password, college, department } = req.body;

  try {
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ 
      name, 
      email, 
      password: hashedPassword,
      college: college || "",
      department: department || "",
    });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET || "fallback_secret", { expiresIn: "7d" });
    
    // Return user info without password
    const userResponse = {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      avatar: newUser.avatar,
      bio: newUser.bio,
      college: newUser.college,
      department: newUser.department,
      role: newUser.role,
    };

    res.status(201).json({ 
      message: "User registered successfully", 
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ error: "Error registering user" });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "fallback_secret", { expiresIn: "7d" });
    
    // Return user info without password
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      college: user.college,
      department: user.department,
      role: user.role,
      followersCount: user.followersCount,
      followingCount: user.followingCount,
      notesCount: user.notesCount,
    };

    res.status(200).json({ token, user: userResponse });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Error logging in" });
  }
};

// Get current user profile
exports.getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    console.error("GetMe error:", error);
    res.status(500).json({ error: "Error fetching user" });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const { name, bio, college, department, semester, avatar } = req.body;
    
    const updates = {};
    if (name) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (college !== undefined) updates.college = college;
    if (department !== undefined) updates.department = department;
    if (semester !== undefined) updates.semester = semester;
    if (avatar !== undefined) updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select("-password");

    res.json({ user, message: "Profile updated successfully" });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ error: "Error updating profile" });
  }
};

// Get user by ID (public profile)
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password -email");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ user });
  } catch (error) {
    console.error("GetUserById error:", error);
    res.status(500).json({ error: "Error fetching user" });
  }
};

// Follow a user
exports.followUser = async (req, res) => {
  try {
    const userIdToFollow = req.params.id;
    const currentUserId = req.user._id;

    if (userIdToFollow === currentUserId.toString()) {
      return res.status(400).json({ error: "You cannot follow yourself" });
    }

    const userToFollow = await User.findById(userIdToFollow);
    const currentUser = await User.findById(currentUserId);

    if (!userToFollow) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if already following
    if (currentUser.following.includes(userIdToFollow)) {
      return res.status(400).json({ error: "Already following this user" });
    }

    // Add to following list
    currentUser.following.push(userIdToFollow);
    currentUser.followingCount = currentUser.following.length;
    await currentUser.save();

    // Add to followers list
    userToFollow.followers.push(currentUserId);
    userToFollow.followersCount = userToFollow.followers.length;
    await userToFollow.save();

    // Create notification
    await createNotification(
      userIdToFollow,
      currentUserId,
      "follow",
      `${currentUser.name} started following you`
    );

    res.json({ 
      message: "User followed successfully",
      followingCount: currentUser.followingCount,
      followersCount: userToFollow.followersCount
    });
  } catch (error) {
    console.error("Follow user error:", error);
    res.status(500).json({ error: "Error following user" });
  }
};

// Unfollow a user
exports.unfollowUser = async (req, res) => {
  try {
    const userIdToUnfollow = req.params.id;
    const currentUserId = req.user._id;

    if (userIdToUnfollow === currentUserId.toString()) {
      return res.status(400).json({ error: "You cannot unfollow yourself" });
    }

    const userToUnfollow = await User.findById(userIdToUnfollow);
    const currentUser = await User.findById(currentUserId);

    if (!userToUnfollow) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if not following
    if (!currentUser.following.includes(userIdToUnfollow)) {
      return res.status(400).json({ error: "Not following this user" });
    }

    // Remove from following list
    currentUser.following = currentUser.following.filter(
      id => id.toString() !== userIdToUnfollow
    );
    currentUser.followingCount = currentUser.following.length;
    await currentUser.save();

    // Remove from followers list
    userToUnfollow.followers = userToUnfollow.followers.filter(
      id => id.toString() !== currentUserId.toString()
    );
    userToUnfollow.followersCount = userToUnfollow.followers.length;
    await userToUnfollow.save();

    res.json({ 
      message: "User unfollowed successfully",
      followingCount: currentUser.followingCount,
      followersCount: userToUnfollow.followersCount
    });
  } catch (error) {
    console.error("Unfollow user error:", error);
    res.status(500).json({ error: "Error unfollowing user" });
  }
};

// Get user's followers
exports.getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('followers', 'name avatar college department')
      .select('followers');
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ followers: user.followers });
  } catch (error) {
    console.error("Get followers error:", error);
    res.status(500).json({ error: "Error fetching followers" });
  }
};

// Get user's following
exports.getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('following', 'name avatar college department')
      .select('following');
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ following: user.following });
  } catch (error) {
    console.error("Get following error:", error);
    res.status(500).json({ error: "Error fetching following" });
  }
};
