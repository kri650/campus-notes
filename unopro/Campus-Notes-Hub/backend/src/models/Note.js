const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const RatingSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User" },
    value: { type: Number, min: 1, max: 5 },
  },
  { _id: false }
);

const noteSchema = new Schema({
  title: { type: String, required: true, index: true },
  description: { type: String },
  subject: { type: String, index: true },
  semester: { type: String, index: true },
  college: { type: String, index: true },
  professor: { type: String, index: true },
  tags: [{ type: String, index: true }],
  fileUrl: { type: String },
  thumbnail: { type: String },
  owner: { type: Schema.Types.ObjectId, ref: "User" },
  likesCount: { type: Number, default: 0 },
  likedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
  commentsCount: { type: Number, default: 0 },
  ratings: [RatingSchema],
  avgRating: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

// text index for search across important fields
noteSchema.index({
  title: "text",
  description: "text",
  subject: "text",
  professor: "text",
  college: "text",
  tags: "text",
});

module.exports = mongoose.model("Note", noteSchema);