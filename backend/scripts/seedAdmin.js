// Creates the admin account. Admins cannot register through the website.
// Usage: set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env, then run
//   npm run seed:admin
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const userSchema = require("../models/UserSchema");

const run = async () => {
  const { MONGO_URI, ADMIN_NAME = "Admin", ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first");
  }
  if (ADMIN_PASSWORD.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  }

  await mongoose.connect(MONGO_URI);

  const existing = await userSchema.findOne({ email: ADMIN_EMAIL.toLowerCase().trim() });
  if (existing) {
    if (existing.type !== "Admin") {
      throw new Error(`${ADMIN_EMAIL} is already registered as ${existing.type}; choose another ADMIN_EMAIL`);
    }
    console.log(`Admin ${existing.email} already exists, nothing to do.`);
    return;
  }

  await userSchema.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: await bcrypt.hash(ADMIN_PASSWORD, 10),
    type: "Admin",
  });
  console.log(`Admin account created: ${ADMIN_EMAIL}`);
};

run()
  .catch((error) => {
    console.error("Seeding admin failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
