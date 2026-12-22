const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/connect.js");
const { UPLOAD_DIR } = require("./utils/upload");
const { notFound, errorHandler } = require("./middlewares/errorMiddleware");

for (const key of ["MONGO_URI", "JWT_KEY"]) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in backend/.env (see .env.example)`);
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 8000;

app.disable("x-powered-by");
// Security headers. Images are allowed cross-origin so the React app can show them.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true,
  })
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use("/uploads", express.static(UPLOAD_DIR, { dotfiles: "deny", index: false }));

app.get("/api/health", (req, res) => res.send({ success: true, message: "Ashbourne API is running" }));
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/owner", require("./routes/ownerRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

app.use("/api", notFound);
app.use(errorHandler);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));
});
