const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema(
  {
    // ================= USER LINK (PATIENT OR DOCTOR) =================
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // ================= PATIENT BASIC MEDICAL INFO =================
    age: {
      type: Number,
      default: null,
    },

  gender: {
  type: String,
  enum: ["male", "female", "other"],
  default: null,
},

    symptoms: {
      type: String,
      default: "",
    },

    medicalHistory: {
      type: String,
      default: "",
    },

    // ================= PRESCRIPTIONS HISTORY =================
    prescriptions: [
      {
        doctorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },

        prescription: {
          type: String,
          default: "",
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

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

    // ================= DOCTOR PROFESSIONAL PROFILE =================
    doctorProfile: {
      specialization: {
        type: String,
        default: "",
      },

      degrees: {
        type: String,
        default: "",
      },

      phone: {
        type: String,
        default: "",
      },

      isDoctorProfileCompleted: {
        type: Boolean,
        default: false,
      },
    },

    // ================= FILE UPLOADS =================
    files: [
      {
        type: String, // file path
      },
    ],

    // ================= PROFILE IMAGE =================
    image: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Profile",
  profileSchema
);