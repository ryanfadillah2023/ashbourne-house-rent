import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Spin } from "antd";
import Navbar from "./components/Navbar";
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute, { GuestRoute } from "./components/ProtectedRoute";
import Home from "./modules/common/Home";
import Login from "./modules/common/Login";
import Register from "./modules/common/Register";
import ForgotPassword from "./modules/common/ForgotPassword";
import ResetPassword from "./modules/common/ResetPassword";

// Dashboards are loaded only when a logged-in user opens them (smaller first download).
const AdminHome = lazy(() => import("./modules/admin/AdminHome"));
const OwnerHome = lazy(() => import("./modules/user/owner/OwnerHome"));
const RenterHome = lazy(() => import("./modules/user/renter/RenterHome"));

const PageLoader = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <Spin size="large" />
  </div>
);

const App = () => (
  <div className="flex min-h-dvh flex-col">
    <a
      href="#main"
      className="sr-only rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
    >
      Skip to content
    </a>
    <Navbar />
    <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
      <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/admin" element={<ProtectedRoute roles={["Admin"]}><AdminHome /></ProtectedRoute>} />
        <Route path="/owner" element={<ProtectedRoute roles={["Owner"]}><OwnerHome /></ProtectedRoute>} />
        <Route path="/renter" element={<ProtectedRoute roles={["Renter"]}><RenterHome /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      </ErrorBoundary>
    </main>
    <footer className="border-t border-fg/[0.08] py-4 text-center text-xs text-zinc-500">
      {`© ${new Date().getFullYear()} Ashbourne · House Rent Web Application`}
    </footer>
  </div>
);

export default App;
