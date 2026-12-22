// Facilities an owner can tick for a property. The frontend keeps the labels
// (frontend/src/constants/amenities.js); keep both lists in step.
const AMENITIES = [
  "furnished",
  "air_conditioning",
  "wifi",
  "parking",
  "water_heater",
  "kitchen",
  "security",
  "piped_water",
];

// Multipart forms send the list as a JSON string; JSON bodies may send an array.
// Unknown values are kept so that schema validation rejects them with a clear message.
const parseAmenities = (value) => {
  if (value === undefined) return undefined;
  let list = value;
  if (typeof value === "string") {
    const text = value.trim();
    if (text === "") return [];
    try {
      list = JSON.parse(text);
    } catch {
      list = text.split(",");
    }
  }
  if (!Array.isArray(list)) list = [list];
  return [...new Set(list.map((item) => String(item).trim()).filter(Boolean))];
};

module.exports = { AMENITIES, parseAmenities };
