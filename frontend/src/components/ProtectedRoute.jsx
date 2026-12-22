import { Navigate } from "react-router-dom";
import { Spin } from "antd";
import { useAuth } from "../context/AuthContext";
import { dashboardPath } from "../api/axios";

// Shows the page only to logged-in users with one of the allowed roles.
// This is for navigation only; the real protection is enforced by the API.
const ProtectedRoute = ({ roles, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.type)) return <Navigate to={dashboardPath(user)} replace />;

  return children;
};

// For login/register pages: send logged-in users straight to their dashboard.
export const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={dashboardPath(user)} replace />;
  return children;
};

export default ProtectedRoute;
