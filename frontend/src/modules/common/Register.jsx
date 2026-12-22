import { InformationCircleIcon } from "@heroicons/react/20/solid";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthCard from "../../components/AuthCard";
import litHouse from "../../assets/photos/auth-lit-house.jpg";
import api, { getErrorMessage } from "../../api/axios";
import useToast from "./Toast";

const MIN_PASSWORD_LENGTH = 8;

const Register = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const initialType = ["Renter", "Owner"].includes(searchParams.get("type")) ? searchParams.get("type") : "";
  const [form, setForm] = useState({ name: "", email: "", password: "", type: initialType });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.type) {
      return toast.error("Please fill in all fields");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast.error("Please enter a valid email");
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      return toast.error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/user/register", form);
      toast.success(data.message);
      navigate("/login");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard image={litHouse} imageAlt="Modern two-storey house lit up in the evening" title="Sign Up" subtitle="Create a renter or owner account">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="name">Full Name</label>
          <input id="name" name="name" autoComplete="name" className="input" placeholder="Renter Full Name / Owner Name"
            value={form.name} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email Address</label>
          <input id="email" name="email" type="email" autoComplete="email" className="input" placeholder="you@example.com"
            value={form.email} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" className="input"
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} value={form.password} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="type">User Type</label>
          <select id="type" name="type" className="input" value={form.type} onChange={handleChange}>
            <option value="">Select User Type</option>
            <option value="Renter">Renter</option>
            <option value="Owner">Owner</option>
          </select>
          {form.type === "Owner" && (
            <p className="mt-1.5 flex gap-1.5 text-xs text-warn">
              <InformationCircleIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              Owner accounts must be approved by an admin before you can add properties.
            </p>
          )}
        </div>
        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? "Creating account..." : "Sign Up"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-zinc-400">
        Have an account? <Link to="/login" className="link">Sign In</Link>
      </p>
    </AuthCard>
  );
};

export default Register;
