// Labels for the amenity keys the backend accepts (backend/utils/amenities.js).
export const AMENITIES = [
  { key: "furnished", label: "Furnished" },
  { key: "air_conditioning", label: "Air conditioning" },
  { key: "wifi", label: "Wi-Fi" },
  { key: "parking", label: "Parking" },
  { key: "water_heater", label: "Water heater" },
  { key: "kitchen", label: "Kitchen" },
  { key: "security", label: "24-hour security" },
  { key: "piped_water", label: "Piped water (PDAM)" },
];

const LABELS = Object.fromEntries(AMENITIES.map((a) => [a.key, a.label]));
export const amenityLabel = (key) => LABELS[key] || key;
