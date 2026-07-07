require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const connectDB = require("./config/db");

const app = express();

// ======================================================
// CONNECT DATABASE
// ======================================================
connectDB();

// ======================================================
// ENSURE UPLOADS DIRECTORY EXISTS
// ======================================================
const uploadsPath =
  path.join(
    __dirname,
    "uploads"
  );

if (
  !fs.existsSync(
    uploadsPath
  )
) {
  fs.mkdirSync(
    uploadsPath,
    {
      recursive: true,
    }
  );
}

// ======================================================
// CORS CONFIGURATION
// ======================================================
app.use(
  cors({
    origin: function (
      origin,
      callback
    ) {
      if (!origin) {
        return callback(
          null,
          true
        );
      }

      if (
        origin.includes(
          "localhost"
        ) ||
        origin.includes(
          "127.0.0.1"
        )
      ) {
        return callback(
          null,
          true
        );
      }

      return callback(
        new Error(
          "Not allowed by CORS"
        )
      );
    },

    credentials: true,
  })
);

// ======================================================
// BODY PARSER
// ======================================================
app.use(
  express.json()
);

app.use(
  express.urlencoded({
    extended: true,
  })
);

// ======================================================
// STATIC FILES
// ======================================================
// ======================================================
// IMPORTANT FIX:
// Adds explicit headers for downloadable docs
// ======================================================
app.use(
  "/uploads",
  express.static(
    uploadsPath,
    {
      setHeaders: (
        res,
        filePath
      ) => {
        const ext =
          path.extname(
            filePath
          );

        if (
          ext ===
            ".pdf" ||
          ext ===
            ".doc" ||
          ext ===
            ".docx"
        ) {
          res.setHeader(
            "Content-Disposition",
            "inline"
          );
        }
      },
    }
  )
);

// ======================================================
// TEST STATIC ROUTE
// ======================================================
app.get(
  "/test-upload",
  (
    req,
    res
  ) => {
    res.json({
      uploadsPath,
      exists:
        fs.existsSync(
          uploadsPath
        ),
      files:
        fs.readdirSync(
          uploadsPath
        ),
    });
  }
);

// ======================================================
// ROUTES
// ======================================================

// ================= AUTH ROUTES =================
const authRoutes =
  require("./routes/authRoutes");

app.use(
  "/api/auth",
  authRoutes
);

// ================= APPOINTMENT ROUTES =================
const appointmentRoutes =
  require("./routes/appointmentRoutes");

app.use(
  "/api/appointments",
  appointmentRoutes
);

// ================= PROFILE ROUTES =================
const profileRoutes =
  require("./routes/profileRoutes");

app.use(
  "/api/profile",
  profileRoutes
);

// ======================================================
// HOME
// ======================================================
app.get(
  "/",
  (req, res) => {
    res.send(
      "API is running..."
    );
  }
);

// ======================================================
// 404 ROUTE
// ======================================================
app.use(
  (
    req,
    res
  ) => {
    res.status(
      404
    ).json({
      message:
        "Route not found",
      requestedUrl:
        req.originalUrl,
    });
  }
);

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================
app.use(
  (
    err,
    req,
    res,
    next
  ) => {
    console.error(
      "GLOBAL SERVER ERROR:",
      err.stack
    );

    res.status(
      err.status ||
        500
    ).json({
      message:
        err.message ||
        "Server error",
    });
  }
);

// ======================================================
// START SERVER
// ======================================================
const PORT =
  process.env.PORT ||
  5000;

app.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log(
      `🚀 Server running on port ${PORT}`
    );

    console.log(
      `📂 Uploads folder: ${uploadsPath}`
    );

    console.log(
      `🌍 Static uploads URL: http://127.0.0.1:${PORT}/uploads/`
    );
  }
);