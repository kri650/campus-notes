const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  // User who will receive this notification
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  // User who triggered the action (if applicable)
  triggeredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  // Type of notification
  type: {
    type: String,
    enum: ["like", "comment", "follow", "upload", "mention"],
    required: true
  },
  // Related note (if applicable)
  note: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Note"
  },
  // Notification message
  message: {
    type: String,
    required: true
  },
  // Read status
  read: {
    type: Boolean,
    default: false,
    index: true
  },
  // Created timestamp
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Index for efficient queries
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, read: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
