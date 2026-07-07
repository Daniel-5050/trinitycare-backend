const express = require("express");
const router = express.Router();

// ✅ Import ALL controllers ONCE
const {
  registerUser,
  loginUser,
  getDoctors,
} = require("../controllers/authController");

// ================= ROUTES =================

// 📝 Register
router.post("/register", registerUser);

// 🔐 Login
router.post("/login", loginUser);

// 👨‍⚕️ Get all doctors
router.get("/doctors", getDoctors);

// ================= EXPORT =================
module.exports = router;