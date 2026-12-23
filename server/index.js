
import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 3000;

// Enable CORS
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://10.156.247.15:5173"
  ]
}));

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Upload directory
const uploadDir = path.join(__dirname, "uploads");

// Create uploads folder if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

// Configure Multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50 MB
  }
});

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to my private file server!");
});

// List all uploaded files
app.get("/files", (req, res) => {
  const files = fs.readdirSync(uploadDir);
  res.json(files);
});

// Upload file
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: "No file received"
    });
  }

  res.json({
    message: "File uploaded successfully!",
    filename: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size
  });
});

// Download file
app.get("/files/:filename", (req, res) => {
  const filename = path.basename(req.params.filename);
  const filePath = path.join(uploadDir, filename);

  res.download(filePath, (err) => {
    if (err && !res.headersSent) {
      res.status(404).send("File not found");
    }
  });
});

// Handle upload errors
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      message: err.code === "LIMIT_FILE_SIZE"
        ? "File exceeds the 50 MB limit"
        : err.message
    });
  }

  console.error(err);
  res.status(500).json({
    message: "Something went wrong"
  });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
