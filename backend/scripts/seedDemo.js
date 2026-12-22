// Adds demo data for local testing and the demo video:
// one approved owner, one renter and four properties with photos.
// Photos: scripts/demo-images (Unsplash License, see README credits).
// Usage: npm run seed:demo   (refuses to run when NODE_ENV=production)
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const crypto = require("crypto");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const userSchema = require("../models/UserSchema");
const propertySchema = require("../models/PropertySchema");
const { UPLOAD_DIR } = require("../utils/upload");

const DEMO_IMAGE_DIR = path.join(__dirname, "demo-images");

const DEMO_OWNER = { name: "Demo Owner", email: "owner@ashbourne.test", password: "Owner@12345" };
const DEMO_RENTER = { name: "Demo Renter", email: "renter@ashbourne.test", password: "Renter@12345" };

const DEMO_PROPERTIES = [
  {
    propertyType: "residential",
    propertyAdType: "rent",
    propertyAddress: "Jl. Khatib Sulaiman No. 45, Ulak Karang Selatan, Padang Utara, Kota Padang, Sumatera Barat 25134",
    photos: ["khatib-sulaiman-house.jpg", "khatib-sulaiman-living.jpg"],
    ownerContact: "+62 812 6634 1907",
    propertyAmt: 30000000,
    amenities: ["furnished", "air_conditioning", "parking", "kitchen", "security", "piped_water"],
    additionalInfo: "2 bedrooms, semi-furnished, gated housing, carport for one car.",
  },
  {
    propertyType: "commercial",
    propertyAdType: "sale",
    propertyAddress: "Jl. Jenderal Sudirman No. 12, Padang Barat, Kota Padang, Sumatera Barat 25113",
    photos: ["sudirman-building.jpg", "sudirman-office.jpg"],
    ownerContact: "+62 811 6620 458",
    propertyAmt: 3200000000,
    amenities: ["air_conditioning", "wifi", "parking", "security"],
    additionalInfo: "Ground-floor office unit, 250 m2, strata title, parking for 6 cars.",
  },
  {
    propertyType: "residential",
    propertyAdType: "rent",
    propertyAddress: "Jl. Prof. Dr. Hamka No. 8, Air Tawar Barat, Padang Utara, Kota Padang, Sumatera Barat 25132",
    photos: ["hamka-house.jpg", "hamka-living.jpg"],
    ownerContact: "+62 852 6301 7745",
    propertyAmt: 12000000,
    amenities: ["furnished", "wifi", "water_heater", "kitchen", "piped_water"],
    additionalInfo: "1 bedroom, fully furnished, a short walk to the UNP campus.",
  },
  {
    propertyType: "commercial",
    propertyAdType: "rent",
    propertyAddress: "Jl. Permindo No. 27, Kampung Jao, Padang Barat, Kota Padang, Sumatera Barat 25112",
    photos: ["permindo-office.jpg", "permindo-office-2.jpg"],
    ownerContact: "+62 813 6345 2190",
    propertyAmt: 75000000,
    amenities: ["parking", "piped_water"],
    additionalInfo: "Two-floor shophouse near Pasar Raya, suitable for an office or a store.",
  },
];

// Copies demo photos into uploads/ under random names, the same way a real upload is stored.
const copyPhotos = (files = []) =>
  files.map((file) => {
    const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${path.extname(file)}`;
    fs.copyFileSync(path.join(DEMO_IMAGE_DIR, file), path.join(UPLOAD_DIR, filename));
    return { filename, path: `/uploads/${filename}` };
  });

const ensureUser = async ({ name, email, password }, type, extra = {}) => {
  const existing = await userSchema.findOne({ email });
  if (existing) return existing;
  return userSchema.create({ name, email, password: await bcrypt.hash(password, 10), type, ...extra });
};

const run = async () => {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Demo data must not be added to a production database");
  }
  await mongoose.connect(process.env.MONGO_URI);

  const owner = await ensureUser(DEMO_OWNER, "Owner", { granted: "granted" });
  await ensureUser(DEMO_RENTER, "Renter");

  let added = 0;
  let photographed = 0;
  for (const { photos, ...property } of DEMO_PROPERTIES) {
    const existing = await propertySchema.findOne({ ownerId: owner._id, propertyAddress: property.propertyAddress });
    if (!existing) {
      await propertySchema.create({ ...property, propertyImage: copyPhotos(photos), ownerId: owner._id, ownerName: owner.name });
      added += 1;
    } else if (existing.propertyImage.length === 0) {
      // Demo properties created by an older version of this script had no photos
      existing.propertyImage = copyPhotos(photos);
      await existing.save();
      photographed += 1;
    }
  }

  console.log(`Demo data ready (${added} new properties, ${photographed} given photos).`);
  console.log(`  Owner : ${DEMO_OWNER.email} / ${DEMO_OWNER.password}`);
  console.log(`  Renter: ${DEMO_RENTER.email} / ${DEMO_RENTER.password}`);
};

run()
  .catch((error) => {
    console.error("Seeding demo data failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
