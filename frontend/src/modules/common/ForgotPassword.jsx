import { CheckCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/20/solid";
import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../../components/AuthCard";
import api, { getErrorMessage } from "../../api/axios";
import useToast from "./Toast";

// Step 1 of resetting a password: request a one-time reset link.
const ForgotPassword = () => {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Please enter your email");

    setSubmitting(true);
    try {
      const { data } = await api.post("/user/forgotpassword", { email });
      setResult(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Forgot Password" subtitle="We'll send you a link to set a new password">
      {result ? (
        <div className="space-y-4 text-sm">
          <p className="notice border-ok/35 bg-ok/10 text-zinc-100" role="status">
            <CheckCircleIcon className="h-5 w-5 shrink-0 text-ok" aria-hidden="true" />
            <span>{result.message}</span>
          </p>
          {result.devResetLink && (
            <div className="rounded-lg border border-warn/35 bg-warn/10 p-3 text-zinc-100">
              <p className="mb-2 flex items-center gap-1.5 font-semibold text-warn">
                <ExclamationTriangleIcon className="h-4 w-4" aria-hidden="true" />
                Development mode
              </p>
              <p className="mb-2 text-xs">No email service is connected, so the reset link is shown here:</p>
              <a href={result.devResetLink} className="link break-all">Open reset link</a>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="email">Email Address</label>
            <input id="email" type="email" autoComplete="email" className="input" placeholder="you@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      )}
      <p className="mt-5 text-center text-sm">
        <Link to="/login" className="link">Back to Sign In</Link>
      </p>
    </AuthCard>
  );
};

export default ForgotPassword;
