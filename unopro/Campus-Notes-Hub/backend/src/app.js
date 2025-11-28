const express = require("express");
require("dotenv").config();
const cors = require("cors");
const path = require("path"); // <- add this
const authRoutes = require("./routes/auth");
const notesRoutes = require("./routes/notes");
const notificationRoutes = require("./routes/notifications");

const app = express();

// Middleware
app.use(cors({ origin: "*", methods: ["GET", "POST", "PUT", "DELETE"], credentials: true }));
app.use(express.json());

// serve uploaded files from backend/uploads
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Routes
app.get("/", (req, res) => {
  res.json({ ok: true, message: "Backend is alive ✅" });
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/notifications", notificationRoutes);

module.exports = app;
