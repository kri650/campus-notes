require("dotenv").config({ path: __dirname + "/../.env" });
const mongoose = require("mongoose");
const Note = require("../src/models/Note");

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("MONGO_URI missing in .env");
  process.exit(1);
}

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log("Connected to Mongo, seeding notes...");

    const samples = [
      { title: "Calculus Notes - Prof. Rao", subject: "Mathematics", semester: "2", college: "Riverdale College", professor: "Prof. Rao", tags: ["calculus","integration"], fileUrl: "" },
      { title: "Organic Chemistry Summary", subject: "Chemistry", semester: "3", college: "Northview Institute", professor: "Dr. Ahuja", tags: ["chemistry","organic"], fileUrl: "" },
      { title: "Data Structures - Lecture Notes", subject: "CS", semester: "4", college: "Riverdale College", professor: "Dr. Patel", tags: ["ds","algorithms"], fileUrl: "" },
      { title: "Microeconomics Short Notes", subject: "Economics", semester: "1", college: "Eastwood University", professor: "Prof. Singh", tags: ["economics"], fileUrl: "" }
    ];

    await Note.deleteMany({});
    await Note.insertMany(samples);
    console.log("Seeded sample notes.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });