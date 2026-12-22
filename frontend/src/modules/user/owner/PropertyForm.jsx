import { useRef, useState } from "react";
import { CheckIcon } from "@heroicons/react/20/solid";
import useToast from "../../common/Toast";
import { AMENITIES } from "../../../constants/amenities";

const EMPTY = {
  propertyType: "residential",
  propertyAdType: "rent",
  propertyAddress: "",
  ownerContact: "",
  propertyAmt: "",
  additionalInfo: "",
  amenities: [],
  isAvailable: "Available",
};
const MAX_IMAGES = 6;
const MAX_SIZE_MB = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Form used both to add a property and to edit one (showAvailability + initialValues).
const PropertyForm = ({ initialValues, showAvailability = false, submitLabel = "Submit", onSubmit, resetOnSuccess = false }) => {
  const toast = useToast();
  const fileInput = useRef(null);
  const [form, setForm] = useState({ ...EMPTY, ...initialValues });
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const toggleAmenity = (key) =>
    setForm({
      ...form,
      amenities: form.amenities.includes(key) ? form.amenities.filter((a) => a !== key) : [...form.amenities, key],
    });

  const handleFiles = (e) => {
    const chosen = Array.from(e.target.files || []);
    if (chosen.length > MAX_IMAGES) {
      toast.error(`You can upload at most ${MAX_IMAGES} images`);
      e.target.value = "";
      return setFiles([]);
    }
    const invalid = chosen.find((f) => !ALLOWED_TYPES.includes(f.type) || f.size > MAX_SIZE_MB * 1024 * 1024);
    if (invalid) {
      toast.error(`"${invalid.name}" must be a JPG, PNG or WEBP image of at most ${MAX_SIZE_MB} MB`);
      e.target.value = "";
      return setFiles([]);
    }
    setFiles(chosen);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.propertyAddress.trim() || !form.ownerContact.trim() || form.propertyAmt === "") {
      return toast.error("Please fill in the address, contact number and amount");
    }
    if (!/^\+?[0-9][0-9\s-]{6,19}$/.test(form.ownerContact.trim())) {
      return toast.error("Please enter a valid contact number");
    }
    if (Number(form.propertyAmt) < 0) return toast.error("Amount cannot be negative");

    const data = new FormData();
    const fields = ["propertyType", "propertyAdType", "propertyAddress", "ownerContact", "propertyAmt", "additionalInfo"];
    if (showAvailability) fields.push("isAvailable");
    fields.forEach((field) => data.append(field, form[field] ?? ""));
    data.append("amenities", JSON.stringify(form.amenities));
    files.forEach((file) => data.append("propertyImages", file));

    setSubmitting(true);
    try {
      const ok = await onSubmit(data);
      if (ok && resetOnSuccess) {
        setForm({ ...EMPTY });
        setFiles([]);
        if (fileInput.current) fileInput.current.value = "";
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="label" htmlFor="propertyType">Property Type</label>
          <select id="propertyType" name="propertyType" className="input" value={form.propertyType} onChange={handleChange}>
            <option value="residential">Residential</option>
            <option value="commercial">Commercial</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="propertyAdType">Property Ad Type</label>
          <select id="propertyAdType" name="propertyAdType" className="input" value={form.propertyAdType} onChange={handleChange}>
            <option value="rent">Rent</option>
            <option value="sale">Sale</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="propertyAddress">Property Full Address</label>
          <input id="propertyAddress" name="propertyAddress" className="input" placeholder="Street, district, city, postal code"
            value={form.propertyAddress} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="propertyImages">
            Property Images {initialValues && <span className="text-xs text-zinc-500">(replaces current photos)</span>}
          </label>
          <input id="propertyImages" ref={fileInput} type="file" multiple accept="image/jpeg,image/png,image/webp"
            onChange={handleFiles}
            className="block w-full text-sm text-zinc-300 file:mr-3 file:rounded-md file:border-0 file:bg-brand-600 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-500" />
          <p className="mt-1 text-xs text-zinc-500">Up to {MAX_IMAGES} images, JPG/PNG/WEBP, max {MAX_SIZE_MB} MB each</p>
        </div>
        <div>
          <label className="label" htmlFor="ownerContact">Owner Contact No.</label>
          <input id="ownerContact" name="ownerContact" className="input" placeholder="+62 812 6634 1907"
            value={form.ownerContact} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="propertyAmt">Property Amount (Rp)</label>
          <input id="propertyAmt" name="propertyAmt" type="number" min="0" className="input" placeholder="e.g. 30000000"
            aria-describedby="propertyAmtHelp" value={form.propertyAmt} onChange={handleChange} />
          <p id="propertyAmtHelp" className="mt-1.5 text-xs text-zinc-400">For rent, enter the price per year. For sale, enter the full price.</p>
        </div>
        {showAvailability && (
          <div>
            <label className="label" htmlFor="isAvailable">Availability</label>
            <select id="isAvailable" name="isAvailable" className="input" value={form.isAvailable} onChange={handleChange}>
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </div>
        )}
      </div>
      <fieldset>
        <legend className="label">Amenities</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {AMENITIES.map(({ key, label }) => {
            const checked = form.amenities.includes(key);
            return (
              <label key={key} className={`amenity-option ${checked ? "is-checked" : ""}`}>
                <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggleAmenity(key)} />
                <span className="amenity-box" aria-hidden="true">{checked && <CheckIcon className="h-3.5 w-3.5" />}</span>
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="additionalInfo">Additional Details for the Property</label>
        <textarea id="additionalInfo" name="additionalInfo" rows={4} maxLength={1000} className="input"
          placeholder="Rooms, land and building size, nearby places..." value={form.additionalInfo} onChange={handleChange} />
      </div>
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default PropertyForm;
