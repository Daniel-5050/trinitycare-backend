const Profile = require("../models/Profile");
const User = require("../models/User");
const mongoose = require("mongoose");
const fs = require("fs");

// ================= CREATE / UPDATE PROFILE =================
const saveProfile = async (
  req,
  res
) => {
  try {
    const {
      patientId,
      age,
      gender,
      symptoms,
      medicalHistory,

      // ================= DOCTOR FIELDS =================
      specialization,
      degrees,
      phone,
    } = req.body;

    if (!patientId) {
      return res.status(400).json({
        message:
          "Patient ID is required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(
        patientId
      )
    ) {
      return res.status(400).json({
        message:
          "Invalid patientId",
      });
    }

    const user =
      await User.findById(
        patientId
      );

    if (!user) {
      return res.status(404).json({
        message:
          "User not found",
      });
    }

    let profile =
      await Profile.findOne({
        patientId,
      });

    // ================= UPDATE EXISTING PROFILE =================
    if (profile) {
      profile.age =
        age ??
        profile.age;

      // ================= SAFE GENDER =================
      profile.gender =
        gender ||
        profile.gender ||
        null;

      profile.symptoms =
        symptoms ??
        profile.symptoms;

      profile.medicalHistory =
        medicalHistory ??
        profile.medicalHistory;

      // ================= DOCTOR PROFILE =================
      if (
        user.role ===
        "doctor"
      ) {
        if (
          !profile.doctorProfile
        ) {
          profile.doctorProfile =
            {};
        }

        profile.doctorProfile.specialization =
          specialization ??
          profile
            .doctorProfile
            ?.specialization ??
          "";

        profile.doctorProfile.degrees =
          degrees ??
          profile
            .doctorProfile
            ?.degrees ??
          "";

        profile.doctorProfile.phone =
          phone ??
          profile
            .doctorProfile
            ?.phone ??
          "";

        profile.doctorProfile.isDoctorProfileCompleted =
          true;
      }

      await profile.save();

      return res.status(200).json({
        message:
          "Profile updated successfully",
        profile,
      });
    }

    // ================= CREATE NEW PROFILE =================
    profile =
      await Profile.create({
        patientId,

        age:
          age ||
          null,

        // ================= SAFE GENDER =================
        gender:
          gender ||
          null,

        symptoms:
          symptoms ||
          "",

        medicalHistory:
          medicalHistory ||
          "",

        doctorProfile:
          user.role ===
          "doctor"
            ? {
                specialization:
                  specialization ||
                  "",
                degrees:
                  degrees ||
                  "",
                phone:
                  phone ||
                  "",
                isDoctorProfileCompleted:
                  true,
              }
            : {
                specialization:
                  "",
                degrees:
                  "",
                phone: "",
                isDoctorProfileCompleted:
                  false,
              },

        files: [],
        image: "",
      });

    return res.status(201).json({
      message:
        "Profile created successfully",
      profile,
    });

  } catch (error) {
    console.error(
      "PROFILE SAVE ERROR:",
      error
    );

    return res.status(500).json({
      message:
        error.message ||
        "Server error",
    });
  }
};

// ================= GET PROFILE =================
const getProfile = async (
  req,
  res
) => {
  try {
    const { patientId } =
      req.params;

    if (!patientId) {
      return res.status(400).json({
        message:
          "User ID required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(
        patientId
      )
    ) {
      return res.status(400).json({
        message:
          "Invalid patientId",
      });
    }

    let profile =
      await Profile.findOne({
        patientId,
      }).populate(
        "patientId",
        "name email role"
      );

    // ================= AUTO CREATE =================
    if (!profile) {
      const user =
        await User.findById(
          patientId
        );

      if (!user) {
        return res.status(404).json({
          message:
            "User not found",
        });
      }

      profile =
        await Profile.create({
          patientId,
          age: null,
          gender: null,
          symptoms: "",
          medicalHistory: "",

          doctorProfile: {
            specialization:
              "",
            degrees:
              "",
            phone: "",
            isDoctorProfileCompleted:
              false,
          },

          files: [],
          image: "",
        });

      profile =
        await Profile.findById(
          profile._id
        ).populate(
          "patientId",
          "name email role"
        );
    }

    // ================= FORCE doctorProfile =================
    if (
      !profile.doctorProfile
    ) {
      profile.doctorProfile =
        {
          specialization:
            "",
          degrees:
            "",
          phone: "",
          isDoctorProfileCompleted:
            false,
        };

      await profile.save();
    }

    return res
      .status(200)
      .json(profile);

  } catch (error) {
    console.error(
      "GET PROFILE ERROR:",
      error
    );

    return res.status(500).json({
      message:
        error.message ||
        "Server error",
    });
  }
};

// ================= UPLOAD FILE / IMAGE =================
const uploadFile = async (
  req,
  res
) => {
  try {
    const {
      patientId,
      type,
    } = req.body;

    if (!patientId) {
      return res.status(400).json({
        message:
          "Patient ID is required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(
        patientId
      )
    ) {
      return res.status(400).json({
        message:
          "Invalid patientId",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message:
          "No file uploaded",
      });
    }

    // ======================================================
    // URL FIXED HERE
    // Always saves:
    // /uploads/file.ext
    // NEVER //uploads/file.ext
    // ======================================================
    const filePath = `/uploads/${req.file.filename}`;

    const uploadType =
      type ||
      "file";

    let profile =
      await Profile.findOne({
        patientId,
      });

    // ================= AUTO CREATE =================
    if (!profile) {
      profile =
        await Profile.create({
          patientId,
          age: null,
          gender: null,
          symptoms: "",
          medicalHistory: "",

          doctorProfile: {
            specialization:
              "",
            degrees:
              "",
            phone: "",
            isDoctorProfileCompleted:
              false,
          },

          files:
            uploadType ===
            "file"
              ? [
                  filePath,
                ]
              : [],

          image:
            uploadType ===
            "image"
              ? filePath
              : "",
        });
    }

    // ================= UPDATE EXISTING =================
    else {
      if (
        uploadType ===
        "image"
      ) {
        if (
          profile.image
        ) {
          const oldPath = `.${profile.image}`;

          if (
            fs.existsSync(
              oldPath
            )
          ) {
            fs.unlinkSync(
              oldPath
            );
          }
        }

        profile.image =
          filePath;

      } else {
        if (
          !profile.files
        ) {
          profile.files =
            [];
        }

        profile.files.push(
          filePath
        );
      }

      await profile.save();
    }

    return res.status(200).json({
      message:
        uploadType ===
        "image"
          ? "Image uploaded successfully"
          : "File uploaded successfully",

      file: filePath,
    });

  } catch (error) {
    console.error(
      "UPLOAD ERROR:",
      error
    );

    return res.status(500).json({
      message:
        error.message ||
        "Server error",
    });
  }
};

// ================= DELETE FILE =================
const deleteFile = async (
  req,
  res
) => {
  try {
    const {
      patientId,
      file,
    } = req.body;

    if (
      !patientId ||
      !file
    ) {
      return res.status(400).json({
        message:
          "Patient ID and file are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(
        patientId
      )
    ) {
      return res.status(400).json({
        message:
          "Invalid patientId",
      });
    }

    let profile =
      await Profile.findOne({
        patientId,
      });

    if (!profile) {
      return res.status(404).json({
        message:
          "Profile not found",
        });
    }

    if (
      !profile.files
    ) {
      profile.files =
        [];
    }

    // ================= REMOVE FROM DATABASE =================
    profile.files =
      profile.files.filter(
        (f) =>
          f !==
          file
      );

    await profile.save();

    // ================= REMOVE PHYSICAL FILE =================
    const filePath = `.${file}`;

    if (
      fs.existsSync(
        filePath
      )
    ) {
      fs.unlinkSync(
        filePath
      );
    }

    return res.status(200).json({
      message:
        "File deleted successfully",
    });

  } catch (error) {
    console.error(
      "DELETE FILE ERROR:",
      error
    );

    return res.status(500).json({
      message:
        error.message ||
        "Server error",
    });
  }
};

// ================= EXPORT =================
module.exports = {
  saveProfile,
  getProfile,
  uploadFile,
  deleteFile,
};