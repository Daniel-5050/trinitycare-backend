const Appointment = require("../models/Appointment");
const Profile = require("../models/Profile");
const User = require("../models/User");

// ================= EMAIL UTILITY =================
const sendEmail = require("../utils/sendEmail");

// ================= BOOK APPOINTMENT =================
const bookAppointment = async (
  req,
  res
) => {
  try {
    const {
      doctorId,
      patientId,
      date,
      time,
      consultationType,
    } = req.body;

    // ================= VALIDATION =================
 if (
  !doctorId ||
  !patientId ||
  !date ||
  !time ||
  !consultationType
) {
  return res.status(400).json({
    message: "All fields are required",
  });
}

    // ================= VERIFY PATIENT =================
    const patient =
      await User.findById(
        patientId
      );

    if (!patient) {
      return res.status(404).json({
        message:
          "Patient not found",
      });
    }

    // ================= VERIFY DOCTOR =================
    const doctor =
      await User.findById(
        doctorId
      );

    if (
      !doctor ||
      doctor.role !==
        "doctor"
    ) {
      return res.status(404).json({
        message:
          "Doctor not found",
      });
    }

    // ======================================================
    // PREVENT DOUBLE BOOKING
    // ======================================================
    const existing =
      await Appointment.findOne({
        doctorId,
        date,
        time,
        status: {
          $in: [
            "booked",
            "blocked",
          ],
        },
      });

    if (existing) {
      return res.status(400).json({
        message:
          "This time slot is already booked or blocked",
      });
    }

 // ======================================================
// CREATE APPOINTMENT
// ======================================================
const appointment = await Appointment.create({
  doctorId,
  patientId,
  date,
  time,
  consultationType,
  status: "booked",
  type: "booking",
});

// ======================================================
// EMAIL SIMULATION FEATURE
// ======================================================
try {

  // Create ONCE and use everywhere
  const consultationLabel =
    consultationType === "video"
      ? "🎥 Video Consultation"
      : "🏥 Hospital Visit";

  // ================= PATIENT EMAIL =================
  await sendEmail(
    patient.email,
    "Appointment Confirmation",
    `
      <h2>Appointment Booked Successfully</h2>

      <p>Hello ${patient.name},</p>

      <p>Your appointment has been confirmed.</p>

      <p><strong>Date:</strong> ${date}</p>
      <p><strong>Time:</strong> ${time}</p>
      <p><strong>Doctor:</strong> Dr. ${doctor.name}</p>

      <p>
        <strong>Consultation Type:</strong>
        ${consultationLabel}
      </p>

      <br/>

      <p>
        Thank you for choosing TrinityCare.
      </p>
    `
  );

  // ================= DOCTOR EMAIL =================
  await sendEmail(
    doctor.email,
    "New Appointment Scheduled",
    `
      <h2>New Patient Appointment</h2>

      <p>Hello Dr. ${doctor.name},</p>

      <p>You have a new appointment scheduled.</p>

      <p><strong>Patient:</strong> ${patient.name}</p>
      <p><strong>Date:</strong> ${date}</p>
      <p><strong>Time:</strong> ${time}</p>

      <p>
        <strong>Consultation Type:</strong>
        ${consultationLabel}
      </p>

      <br/>

      <p>
        Please review your dashboard for more details.
      </p>
    `
  );

} catch (emailError) {
  console.error(
    "EMAIL ERROR:",
    emailError
  );

  // Booking succeeds even if email fails
}

    return res.status(201).json({
      message:
        "Appointment booked successfully",
      appointment,
    });

  } catch (error) {
    console.error(
      "BOOK ERROR FULL:",
      error
    );

    return res.status(500).json({
      message:
        error.message ||
        "Server error",
    });
  }
};

// ================= GET DOCTOR APPOINTMENTS =================
const getDoctorAppointments = async (
  req,
  res
) => {
  try {
    const appointments =
      await Appointment.find({
        doctorId:
          req.params.doctorId,
      })
        .populate(
          "patientId",
          "name email"
        )
        .sort({
          createdAt:
            -1,
        });

    res.status(200).json(
      appointments
    );

  } catch (error) {
    console.error(
      "GET DOCTOR APPOINTMENTS ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Server error",
    });
  }
};

// ================= GET PATIENT APPOINTMENTS =================
const getPatientAppointments = async (
  req,
  res
) => {
  try {
    const appointments =
      await Appointment.find({
        patientId:
          req.params.patientId,
      })
        .populate(
          "doctorId",
          "name email"
        )
        .sort({
          createdAt:
            -1,
        });

    res.status(200).json(
      appointments
    );

  } catch (error) {
    console.error(
      "GET PATIENT APPOINTMENTS ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Server error",
    });
  }
};

// ================= CANCEL APPOINTMENT =================
const cancelAppointment = async (
  req,
  res
) => {
  try {
    const appointment =
      await Appointment.findByIdAndUpdate(
        req.params.id,
        {
          status:
            "cancelled",
        },
        {
          new: true,
        }
      );

    if (!appointment) {
      return res.status(404).json({
        message:
          "Appointment not found",
      });
    }

    res.status(200).json({
      message:
        "Appointment cancelled successfully",
      appointment,
    });

  } catch (error) {
    console.error(
      "CANCEL ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Server error",
    });
  }
};

// ================= BLOCK SLOT =================
const blockSlot = async (
  req,
  res
) => {
  try {
    const {
      doctorId,
      date,
      time,
    } = req.body;

    const existing =
      await Appointment.findOne({
        doctorId,
        date,
        time,
      });

    if (existing) {
      return res.status(400).json({
        message:
          "Slot already exists",
      });
    }

    const blocked =
      await Appointment.create({
        doctorId,
        date,
        time,
        status:
          "blocked",
        type:
          "blocked",
      });

    res.status(201).json({
      message:
        "Slot blocked successfully",
      blocked,
    });

  } catch (error) {
    console.error(
      "BLOCK SLOT ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Server error",
    });
  }
};

// ================= ADD PRESCRIPTION =================
const addPrescription = async (
  req,
  res
) => {
  try {
    const {
      prescription,
    } = req.body;

    const appointment =
      await Appointment.findById(
        req.params.id
      );

    if (!appointment) {
      return res.status(404).json({
        message:
          "Appointment not found",
      });
    }

    const profile =
      await Profile.findOne({
        patientId:
          appointment.patientId,
      });

    if (!profile) {
      return res.status(404).json({
        message:
          "Patient profile not found",
      });
    }

    profile.prescriptions =
      profile.prescriptions ||
      [];

    profile.prescriptions.push({
      prescription,
      doctorId:
        appointment.doctorId,
      date:
        new Date(),
    });

    await profile.save();

    res.status(200).json({
      message:
        "Prescription added successfully",
    });

  } catch (error) {
    console.error(
      "PRESCRIPTION ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Server error",
    });
  }
};

// ================= TRANSFER PATIENT =================
const transferPatient = async (
  req,
  res
) => {
  try {
    const {
      newDoctorId,
      reason,
    } = req.body;

    const appointment =
      await Appointment.findById(
        req.params.id
      );

    if (!appointment) {
      return res.status(404).json({
        message:
          "Appointment not found",
      });
    }

    const profile =
      await Profile.findOne({
        patientId:
          appointment.patientId,
      });

    if (!profile) {
      return res.status(404).json({
        message:
          "Patient profile not found",
      });
    }

    profile.transferHistory =
      profile.transferHistory ||
      [];

    profile.transferHistory.push({
      fromDoctor:
        appointment.doctorId,
      toDoctor:
        newDoctorId,
      reason,
      date:
        new Date(),
    });

    appointment.doctorId =
      newDoctorId;

    await appointment.save();
    await profile.save();

    res.status(200).json({
      message:
        "Patient transferred successfully",
    });

  } catch (error) {
    console.error(
      "TRANSFER ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Server error",
    });
  }
};

// ================= GET PATIENT MEDICAL PROFILE =================
const getPatientMedicalProfile = async (
  req,
  res
) => {
  try {
    const profile =
      await Profile.findOne({
        patientId:
          req.params.patientId,
      }).populate(
        "patientId",
        "name email role"
      );

    if (!profile) {
      return res.status(404).json({
        message:
          "Patient profile not found",
      });
    }

    res.status(200).json(
      profile
    );

  } catch (error) {
    console.error(
      "MEDICAL PROFILE ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Server error",
    });
  }
};

// ================= DELETE APPOINTMENT =================
const deleteAppointment = async (
  req,
  res
) => {
  try {
    const appointment =
      await Appointment.findByIdAndDelete(
        req.params.id
      );

    if (!appointment) {
      return res.status(404).json({
        message:
          "Appointment not found",
      });
    }

    res.status(200).json({
      message:
        "Deleted successfully",
    });

  } catch (error) {
    console.error(
      "DELETE ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Server error",
    });
  }
};

// ================= EXPORT =================
module.exports = {
  bookAppointment,
  getDoctorAppointments,
  getPatientAppointments,
  cancelAppointment,
  blockSlot,
  addPrescription,
  transferPatient,
  getPatientMedicalProfile,
  deleteAppointment,
};