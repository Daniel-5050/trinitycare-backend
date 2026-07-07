const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    // ================= DOCTOR =================
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ================= PATIENT =================
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // ================= DATE =================
    date: {
      type: String,
      required: true,
    },

    // ================= TIME =================
    time: {
      type: String,
      required: true,
    },

    // ================= CONSULTATION TYPE =================
    consultationType: {
      type: String,
      enum: ["hospital", "video"],
      default: "hospital",
    },

    // ================= STATUS =================
    status: {
      type: String,
      enum: [
        "booked",
        "cancelled",
        "blocked",
      ],
      default: "booked",
    },

    // ================= TYPE =================
    type: {
      type: String,
      enum: [
        "booking",
        "blocked",
      ],
      default: "booking",
    },

    // ================= PRESCRIPTION =================
    prescription: {
      type: String,
      default: "",
    },

    // ================= TRANSFER HISTORY =================
    transferHistory: [
      {
        fromDoctorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },

        toDoctorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },

        transferredAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// ================= PREVENT DOUBLE BOOKING =================
appointmentSchema.index(
  {
    doctorId: 1,
    date: 1,
    time: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model(
  "Appointment",
  appointmentSchema
);