const express = require("express");
const router = express.Router();

// ================= CONTROLLERS =================
const {
  saveProfile,
  getProfile,
  uploadFile,
  deleteFile,
} = require("../controllers/profileController");

// ================= MULTER CONFIG =================
const upload = require("../config/upload");

// ================= ROUTES =================

// 🆕 Upload (image or medical file)
router.post(
  "/upload",
  upload.single("file"),

  // ✅ Validate file before controller
  (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({
        message: "Invalid file type or no file uploaded",
      });
    }
    next();
  },

  uploadFile
);

// 🗑️ Delete file
router.post("/delete-file", deleteFile);

// ✅ Save or update profile
router.post("/save", saveProfile);

// ✅ Get profile
router.get("/:patientId", getProfile);

// ================= GLOBAL MULTER ERROR HANDLER =================
router.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({
      message: err.message || "Upload error",
    });
  }
  next();
});

module.exports = router;