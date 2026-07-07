const express = require("express");
const router = express.Router();

const {
  // ================= EXISTING =================
  bookAppointment,
  getDoctorAppointments,
  getPatientAppointments,
  cancelAppointment,
  blockSlot,

  // ================= NEW ADVANCED FEATURES =================
  addPrescription,
  transferPatient,
  getPatientMedicalProfile,
  deleteAppointment,
} = require("../controllers/appointmentController");

// ================= ROUTES =================

// ✅ Book appointment
router.post(
  "/book",
  bookAppointment
);

// 🟡 Block slot
router.post(
  "/block",
  blockSlot
);

// 👨‍⚕️ Doctor: view all appointments
router.get(
  "/doctor/:doctorId",
  getDoctorAppointments
);

// 👤 Patient: view own appointments
router.get(
  "/patient/:patientId",
  getPatientAppointments
);

// ❌ Cancel appointment
router.put(
  "/cancel/:id",
  cancelAppointment
);

// ================= NEW ADVANCED ROUTES =================

// 💊 Add prescription
router.put(
  "/prescription/:id",
  addPrescription
);

// 🔄 Transfer patient to another doctor
router.put(
  "/transfer/:id",
  transferPatient
);

// 📋 Doctor views patient medical profile
router.get(
  "/patient-profile/:patientId",
  getPatientMedicalProfile
);

// 🗑️ Delete blocked slot or appointment
router.delete(
  "/delete/:id",
  deleteAppointment
);

// ================= EXPORT =================
module.exports = router;