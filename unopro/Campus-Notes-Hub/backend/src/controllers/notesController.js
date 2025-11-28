const Note = require("../models/Note");
const Comment = require("../models/Comment");
const path = require("path"); // <- add this

// helper to escape regex
const escapeRegExp = (s = "") => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Create a new note
exports.createNote = async (req, res, next) => {
  try {
    console.log("DEBUG createNote - body:", req.body);
    console.log("DEBUG createNote - file:", req.file);

    const { title, description, subject, semester, tags, college, professor } = req.body;

    // determine fileUrl from multer-stored file
    let fileUrl = "";
    if (req.file) {
      // req.file.path e.g. backend/uploads/xxxxxxxx
      const filename = req.file.filename || path.basename(req.file.path || "");
      const base = process.env.BASE_URL || process.env.SERVER_URL || "http://localhost:5000";
      fileUrl = `${base}/uploads/${filename}`;
    }

    const note = new Note({
      title,
      description,
      subject,
      semester,
      tags: tags ? tags.split(",").map(t => t.trim()).filter(Boolean) : [],
      college: college || "",
      professor: professor || "",
      fileUrl,
      thumbnail: "",
      owner: req.user ? req.user._id : undefined
    });

    await note.save();
    res.status(201).json({ note });
  } catch (err) {
    console.error("createNote error:", err.stack || err);
    next(err);
  }
};

// List / search notes with college/professor/subject/semester filters, pagination & sort
exports.getNotes = async (req, res, next) => {
  try {
    const {
      q,
      college,
      professor,
      semester,
      subject,
      tags,
      page = 1,
      limit = 12,
      sort = "newest"
    } = req.query;

    const baseFilter = {};

    if (college) baseFilter.college = new RegExp(escapeRegExp(college), "i");
    if (professor) baseFilter.professor = new RegExp(escapeRegExp(professor), "i");
    if (semester) baseFilter.semester = semester;
    if (subject) baseFilter.subject = new RegExp(escapeRegExp(subject), "i");
    if (tags) baseFilter.tags = { $in: tags.split(",").map((t) => t.trim()).filter(Boolean) };

    let query;
    if (q) {
      query = Note.find({ $and: [baseFilter, { $text: { $search: q } }] }, { score: { $meta: "textScore" } });
    } else {
      query = Note.find(baseFilter);
    }

    if (q) query = query.sort({ score: { $meta: "textScore" } });
    else if (sort === "popular") query = query.sort({ likesCount: -1, commentsCount: -1, createdAt: -1 });
    else query = query.sort({ createdAt: -1 });

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const total = await Note.countDocuments(baseFilter);
    const notes = await query.skip(skip).limit(Number(limit)).lean().exec();

    res.json({ notes, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};

// Get note by id (populate owner)
exports.getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id).populate("owner", "name email").lean();
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ note });
  } catch (err) {
    next(err);
  }
};

// Like / unlike note (toggle)
exports.toggleLike = async (req, res, next) => {
  try {
    const noteId = req.params.id;
    const userId = req.user ? req.user._id : null;

    if (!userId) return res.status(401).json({ message: "Authentication required" });

    const note = await Note.findById(noteId);
    if (!note) return res.status(404).json({ message: "Note not found" });

    const idx = note.likedBy.findIndex((id) => id.toString() === userId.toString());
    if (idx === -1) {
      note.likedBy.push(userId);
      note.likesCount = (note.likesCount || 0) + 1;
    } else {
      note.likedBy.splice(idx, 1);
      note.likesCount = Math.max(0, (note.likesCount || 1) - 1);
    }

    await note.save();
    res.json({ note });
  } catch (err) {
    next(err);
  }
};

// Add comment
exports.addComment = async (req, res, next) => {
  try {
    const noteId = req.params.id;
    const userId = req.user ? req.user._id : null;
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: "Comment text required" });

    const comment = new Comment({
      note: noteId,
      user: userId,
      text: text.trim()
    });
    await comment.save();

    // increment note commentsCount
    await Note.findByIdAndUpdate(noteId, { $inc: { commentsCount: 1 } });

    res.status(201).json({ comment });
  } catch (err) {
    next(err);
  }
};

// Get comments for a note
exports.getComments = async (req, res, next) => {
  try {
    const noteId = req.params.id;
    const comments = await Comment.find({ note: noteId }).populate("user", "name").sort({ createdAt: -1 }).lean();
    res.json({ comments });
  } catch (err) {
    next(err);
  }
};

// Rate note (1-5), replace previous user rating if exists and update avgRating
exports.rateNote = async (req, res, next) => {
  try {
    const noteId = req.params.id;
    const userId = req.user ? req.user._id : null;
    const { value } = req.body;
    const v = Number(value);
    if (!userId) return res.status(401).json({ message: "Authentication required" });
    if (!v || v < 1 || v > 5) return res.status(400).json({ message: "Rating must be 1-5" });

    const note = await Note.findById(noteId);
    if (!note) return res.status(404).json({ message: "Note not found" });

    const existing = note.ratings.find((r) => r.user && r.user.toString() === userId.toString());
    if (existing) existing.value = v;
    else note.ratings.push({ user: userId, value: v });

    // compute avg
    const sum = note.ratings.reduce((s, r) => s + r.value, 0);
    note.avgRating = sum / note.ratings.length;

    await note.save();
    res.json({ note });
  } catch (err) {
    next(err);
  }
};

// Get user's liked notes
exports.getLikedNotes = async (req, res, next) => {
  try {
    const userId = req.user ? req.user._id : null;
    
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // Find notes that the user has liked
    const likedNotes = await Note.find({ 
      likedBy: { $in: [userId] } 
    })
    .populate("owner", "name email")
    .populate("subject", "name")
    .sort({ createdAt: -1 })
    .limit(20);

    res.json({ 
      notes: likedNotes,
      total: likedNotes.length 
    });
  } catch (err) {
    next(err);
  }
};
