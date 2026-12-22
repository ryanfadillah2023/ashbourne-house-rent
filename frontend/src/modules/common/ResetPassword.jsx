import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AuthCard from "../../components/AuthCard";
import api, { getErrorMessage } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import useToast from "./Toast";

const MIN_PASSWORD_LENGTH = 8;

// Step 2 of resetting a password: the user opens the link and chooses a new password.
const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { refresh } = useAuth();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      return toast.error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    if (form.password !== form.confirm) return toast.error("Passwords do not match");

    setSubmitting(true);
    try {
      const { data } = await api.post("/user/resetpassword", { token, password: form.password });
      toast.success(data.message);
      await refresh(); // any old session is no longer valid
      navigate("/login");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Set a New Password" subtitle="The link is valid for 15 minutes">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="password">New Password</label>
          <input id="password" type="password" autoComplete="new-password" className="input"
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="confirm">Confirm Password</label>
          <input id="confirm" type="password" autoComplete="new-password" className="input" placeholder="Repeat the password"
            value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? "Saving..." : "Change Password"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm">
        <Link to="/login" className="link">Back to Sign In</Link>
      </p>
    </AuthCard>
  );
};

export default ResetPassword;
