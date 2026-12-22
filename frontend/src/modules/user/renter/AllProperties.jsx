import { useCallback, useEffect, useState } from "react";
import { Image, Modal } from "antd";
import api, { formatPrice, getErrorMessage } from "../../../api/axios";
import { useAuth } from "../../../context/AuthContext";
import AllPropertiesCards from "../AllPropertiesCards";
import PropertyImage from "../../../components/PropertyImage";
import useToast from "../../common/Toast";
import NoTranslate from "../../../components/NoTranslate";
import { amenityLabel } from "../../../constants/amenities";

const Detail = ({ label, children }) => (
  <div>
    <dt className="text-xs tracking-wide text-zinc-400 uppercase">{label}</dt>
    <dd className="text-sm text-zinc-100">{children || "-"}</dd>
  </div>
);

// Renter: browse all properties, open the details and send a booking request.
const AllProperties = ({ onBooked }) => {
  const { user } = useAuth();
  const toast = useToast();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ fullName: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);

  const loadProperties = useCallback(async () => {
    try {
      const { data } = await api.get("/user/properties");
      setProperties(data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const openBooking = (property) => {
    setSelected(property);
    setForm({ fullName: user?.name || "", phone: "" });
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim()) return toast.error("Please enter your full name and phone number");
    if (!/^\+?[0-9][0-9\s-]{6,19}$/.test(form.phone.trim())) return toast.error("Please enter a valid phone number");

    setSubmitting(true);
    try {
      const { data } = await api.post(`/user/bookings/${selected._id}`, form);
      toast.success(data.message);
      setSelected(null);
      onBooked?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <AllPropertiesCards properties={properties} loading={loading} mode="renter" onBook={openBooking} />

      <Modal
        open={!!selected}
        onCancel={() => setSelected(null)}
        footer={null}
        width={720}
        destroyOnHidden
        title="Property Details"
      >
        {selected && (
          <div className="space-y-5">
            {selected.propertyImage?.length > 0 ? (
              <Image.PreviewGroup>
                <div className="grid grid-cols-3 gap-2">
                  {selected.propertyImage.map((img) => (
                    <Image key={img.filename} src={img.path} alt="Property photo" className="h-28! w-full! object-cover" />
                  ))}
                </div>
              </Image.PreviewGroup>
            ) : (
              <div className="overflow-hidden rounded-lg">
                <PropertyImage property={selected} className="h-40" />
              </div>
            )}

            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Detail label="Address"><NoTranslate>{selected.propertyAddress}</NoTranslate></Detail>
              </div>
              <Detail label="Type">
                {`${selected.propertyType === "commercial" ? "Commercial" : "Residential"} for ${selected.propertyAdType === "sale" ? "sale" : "rent"}`}
              </Detail>
              <Detail label="Price">
                <NoTranslate>{formatPrice(selected.propertyAmt)}</NoTranslate>
                {selected.propertyAdType === "rent" && <span> / year</span>}
              </Detail>
              <Detail label="Owner"><NoTranslate>{selected.ownerName}</NoTranslate></Detail>
              <Detail label="Owner Contact"><NoTranslate>{selected.ownerContact}</NoTranslate></Detail>
              {selected.amenities?.length > 0 && (
                <div className="sm:col-span-2">
                  <Detail label="Amenities">
                    <ul className="mt-1 flex flex-wrap gap-1.5">
                      {selected.amenities.map((key) => <li key={key} className="amenity-tag">{amenityLabel(key)}</li>)}
                    </ul>
                  </Detail>
                </div>
              )}
              <div className="sm:col-span-2">
                <Detail label="Additional Details">{selected.additionalInfo}</Detail>
              </div>
            </dl>

            <form onSubmit={handleBook} className="rounded-lg border border-fg/10 bg-zinc-900/60 p-4" noValidate>
              <h3 className="mb-3 font-semibold text-zinc-50">Send a booking request</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="fullName">Full Name</label>
                  <input id="fullName" className="input" value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="phone">Phone Number</label>
                  <input id="phone" className="input" placeholder="+62 812 6634 1907" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? "Sending..." : "Book Property"}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </>
  );
};

export default AllProperties;
